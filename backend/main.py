import os
import time
import hashlib
import json
import re
import uuid
import logging
import base64 as b64mod
from contextlib import asynccontextmanager
from pathlib import Path

import httpx
from fastapi import FastAPI, Request, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s")
logger = logging.getLogger("not-hotdog")

# ---------------------------------------------------------------------------
# Databricks Auth — works in both local dev and Databricks Apps runtime
# ---------------------------------------------------------------------------
_oauth_token: str = ""
_oauth_token_expiry: float = 0


def _databricks_host() -> str:
    host = os.environ.get("DATABRICKS_HOST", "")
    if host and not host.startswith("http"):
        return f"https://{host}"
    return host


async def _get_databricks_token() -> str:
    """Get a valid Databricks token. Uses DATABRICKS_TOKEN env var if set,
    otherwise fetches an OAuth token from the Databricks Apps service principal."""
    global _oauth_token, _oauth_token_expiry

    static_token = os.environ.get("DATABRICKS_TOKEN", "")
    if static_token:
        return static_token

    now = time.time()
    if _oauth_token and now < _oauth_token_expiry - 60:
        return _oauth_token

    client_id = os.environ.get("DATABRICKS_CLIENT_ID", "")
    client_secret = os.environ.get("DATABRICKS_CLIENT_SECRET", "")
    host = _databricks_host()

    if not client_id or not client_secret:
        token_path = "/var/run/secrets/databricks/token"
        if os.path.exists(token_path):
            with open(token_path) as f:
                return f.read().strip()
        logger.error("No DATABRICKS_TOKEN, no client credentials, and no token file found")
        return ""

    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{host}/oidc/v1/token",
            data={
                "grant_type": "client_credentials",
                "client_id": client_id,
                "client_secret": client_secret,
                "scope": "all-apis",
            },
        )
    if resp.status_code != 200:
        logger.error(f"OAuth token fetch failed: {resp.status_code} {resp.text}")
        return ""

    data = resp.json()
    _oauth_token = data["access_token"]
    _oauth_token_expiry = now + data.get("expires_in", 3600)
    logger.info("Refreshed OAuth token for service principal")
    return _oauth_token


# ---------------------------------------------------------------------------
# Databricks SQL Statement Execution API (for inference tables)
# ---------------------------------------------------------------------------
WAREHOUSE_ID = os.environ.get("WAREHOUSE_ID", "")
INFERENCE_TABLE = "main.default.`databricks-claude-sonnet-4-6_payload`"


async def _sql_query(sql: str) -> list[dict]:
    """Execute SQL via Databricks Statement Execution API and return rows as dicts."""
    host = _databricks_host()
    token = await _get_databricks_token()

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            f"{host}/api/2.0/sql/statements",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "warehouse_id": WAREHOUSE_ID,
                "statement": sql,
                "wait_timeout": "50s",
            },
        )

    if resp.status_code != 200:
        raise RuntimeError(f"SQL API {resp.status_code}: {resp.text}")

    data = resp.json()
    state = data.get("status", {}).get("state", "UNKNOWN")

    if state == "FAILED":
        error = data.get("status", {}).get("error", {})
        raise RuntimeError(f"SQL failed: {error.get('message', 'unknown error')}")

    if state != "SUCCEEDED":
        raise RuntimeError(f"SQL query did not complete in time (state={state})")

    cols = [c["name"] for c in data["manifest"]["schema"]["columns"]]
    rows = data.get("result", {}).get("data_array", [])
    return [dict(zip(cols, row)) for row in rows]


def _parse_inference_row(row: dict) -> dict | None:
    """Parse an inference table row into a classification result."""
    try:
        response = json.loads(row["response"])
        content_text = response["choices"][0]["message"]["content"]
        parsed = _parse_response(content_text)
        return {
            "id": row["request_id"],
            "created_at": row["event_time"],
            "is_hotdog": parsed["is_hotdog"],
            "confidence": parsed["confidence"],
            "reasoning": parsed["reasoning"],
            "response_time_ms": int(row["latency_ms"]) if row["latency_ms"] else 0,
        }
    except Exception as e:
        logger.error(f"Failed to parse inference row {row.get('request_id')}: {e}")
        return None


# ---------------------------------------------------------------------------
# Claude client (Model Serving via AI Gateway)
# ---------------------------------------------------------------------------
MODEL = "databricks-claude-sonnet-4-6"
AI_GATEWAY_URL = os.environ.get("AI_GATEWAY_URL", "")
TIMEOUT_S = 15
SYSTEM_PROMPT = (
    "You are the Not Hotdog classifier from Silicon Valley. Examine this image. "
    'Respond ONLY with valid JSON: {"is_hotdog": boolean, "confidence": "high"|"medium"|"low", "reasoning": "one sentence"}'
)


def _parse_response(text: str) -> dict:
    try:
        return _normalize(json.loads(text))
    except Exception:
        pass
    m = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if m:
        try:
            return _normalize(json.loads(m.group(1).strip()))
        except Exception:
            pass
    m = re.search(r"\{[\s\S]*\}", text)
    if m:
        try:
            return _normalize(json.loads(m.group(0)))
        except Exception:
            pass
    return {"is_hotdog": False, "confidence": "low", "reasoning": "Unable to classify — unexpected model response"}


def _normalize(obj: dict) -> dict:
    confidence = obj.get("confidence", "low")
    if confidence not in ("high", "medium", "low"):
        confidence = "low"
    return {
        "is_hotdog": bool(obj.get("is_hotdog")),
        "confidence": confidence,
        "reasoning": str(obj.get("reasoning", "No reasoning provided")),
    }


async def classify_image(base64_image: str) -> dict:
    start = time.time()
    token = await _get_databricks_token()
    media_type = detect_media_type(base64_image) or "image/jpeg"

    async with httpx.AsyncClient(timeout=TIMEOUT_S) as client:
        resp = await client.post(
            AI_GATEWAY_URL,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {token}",
            },
            json={
                "model": MODEL,
                "max_tokens": 256,
                "messages": [
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:{media_type};base64,{base64_image}",
                                },
                            },
                            {"type": "text", "text": SYSTEM_PROMPT},
                        ],
                    }
                ],
            },
        )

    if resp.status_code != 200:
        raise RuntimeError(f"AI Gateway {resp.status_code}: {resp.text}")

    data = resp.json()
    text = data["choices"][0]["message"]["content"]
    parsed = _parse_response(text)
    parsed["response_time_ms"] = int((time.time() - start) * 1000)
    return parsed

# ---------------------------------------------------------------------------
# Image utilities
# ---------------------------------------------------------------------------
MAX_SIZE_BYTES = 5 * 1024 * 1024


def strip_data_url(base64_str: str) -> str:
    """Strip data:image/...;base64, prefix if present."""
    if base64_str.startswith("data:"):
        idx = base64_str.find(",")
        if idx != -1:
            return base64_str[idx + 1:]
    return base64_str


def detect_media_type(base64_str: str) -> str | None:
    clean = strip_data_url(base64_str)
    try:
        buf = b64mod.b64decode(clean[:32])
    except Exception:
        return None
    if buf[:2] == b"\xff\xd8":
        return "image/jpeg"
    if buf[:2] == b"\x89\x50":
        return "image/png"
    if buf[:2] == b"\x47\x49":
        return "image/gif"
    if buf[:4] == b"RIFF" and buf[8:12] == b"WEBP":
        return "image/webp"
    return None


def validate_image(base64_str: str) -> tuple[bool, str | None]:
    clean = strip_data_url(base64_str)
    try:
        buf = b64mod.b64decode(clean)
    except Exception:
        return False, "Unable to process image — invalid format"
    if len(buf) > MAX_SIZE_BYTES:
        return False, f"Image exceeds {MAX_SIZE_BYTES // (1024 * 1024)}MB limit"
    if detect_media_type(clean) is None:
        return False, "Not a valid image file"
    return True, None


def hash_image(base64_str: str) -> str:
    return hashlib.sha256(base64_str.encode()).hexdigest()

# ---------------------------------------------------------------------------
# Rate limiting (simple in-memory)
# ---------------------------------------------------------------------------
_rate_buckets: dict[str, list[float]] = {}
RATE_LIMIT = int(os.environ.get("RATE_LIMIT_PER_MINUTE", "10"))


def _check_rate_limit(key: str) -> bool:
    now = time.time()
    bucket = _rate_buckets.setdefault(key, [])
    _rate_buckets[key] = [t for t in bucket if now - t < 60]
    if len(_rate_buckets[key]) >= RATE_LIMIT:
        return False
    _rate_buckets[key].append(now)
    return True

# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(lifespan=lifespan)

# Startup diagnostics
_env_keys = ["DATABRICKS_HOST", "DATABRICKS_TOKEN", "DATABRICKS_CLIENT_ID", "WAREHOUSE_ID"]
logger.info("Env vars present: " + ", ".join(k for k in _env_keys if os.environ.get(k)))


@app.middleware("http")
async def log_requests(request: Request, call_next):
    logger.info(f"{request.method} {request.url.path}")
    response = await call_next(request)
    return response


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/health")
async def health():
    return {"status": "ok", "db": "inference_tables"}


class ClassifyRequest(BaseModel):
    image: str
    session_id: str


@app.post("/api/classify")
async def api_classify(req: ClassifyRequest):
    if not _check_rate_limit(req.session_id):
        raise HTTPException(status_code=429, detail="Rate limit exceeded — max 10 classifications per minute")

    clean_image = strip_data_url(req.image)
    valid, err = validate_image(clean_image)
    if not valid:
        raise HTTPException(status_code=400, detail=err)

    result = await classify_image(clean_image)

    return {
        "id": str(uuid.uuid4()),
        "is_hotdog": result["is_hotdog"],
        "confidence": result["confidence"],
        "reasoning": result["reasoning"],
        "response_time_ms": result["response_time_ms"],
    }


@app.get("/api/history")
async def api_history(session_id: str = "", limit: int = 20):
    limit = max(1, min(limit, 100))
    rows = await _sql_query(
        f"""SELECT request_id, event_time, latency_ms, response, status_code
            FROM {INFERENCE_TABLE}
            WHERE status_code = 200
            ORDER BY event_time DESC
            LIMIT {limit}"""
    )

    results = []
    for row in rows:
        parsed = _parse_inference_row(row)
        if parsed:
            results.append({
                "id": parsed["id"],
                "created_at": parsed["created_at"],
                "is_hotdog": parsed["is_hotdog"],
                "confidence": parsed["confidence"],
                "reasoning": parsed["reasoning"],
            })
    return results


@app.get("/api/stats")
async def api_stats(session_id: str = ""):
    rows = await _sql_query(
        f"""SELECT request_id, event_time, latency_ms, response, status_code
            FROM {INFERENCE_TABLE}
            WHERE status_code = 200
            ORDER BY event_time DESC"""
    )

    items = []
    for row in rows:
        parsed = _parse_inference_row(row)
        if parsed:
            items.append(parsed["is_hotdog"])

    total = len(items)
    hotdogs = sum(1 for x in items if x)
    not_hotdogs = total - hotdogs
    hotdog_rate = round(hotdogs / total, 4) if total > 0 else 0

    def calc_current_streak(items):
        if not items:
            return {"type": "hotdog", "count": 0}
        t = "hotdog" if items[0] else "not_hotdog"
        count = 1
        for i in range(1, len(items)):
            if items[i] == items[0]:
                count += 1
            else:
                break
        return {"type": t, "count": count}

    def calc_best_streak(items):
        if not items:
            return {"type": "hotdog", "count": 0}
        best_type = "hotdog" if items[0] else "not_hotdog"
        best_count = 1
        current_count = 1
        for i in range(1, len(items)):
            if items[i] == items[i - 1]:
                current_count += 1
            else:
                current_count = 1
            if current_count > best_count:
                best_count = current_count
                best_type = "hotdog" if items[i] else "not_hotdog"
        return {"type": best_type, "count": best_count}

    return {
        "total": total,
        "hotdogs": hotdogs,
        "not_hotdogs": not_hotdogs,
        "hotdog_rate": hotdog_rate,
        "current_streak": calc_current_streak(items),
        "best_streak": calc_best_streak(items),
    }


# ---------------------------------------------------------------------------
# Static files — serve React build (SPA fallback)
# ---------------------------------------------------------------------------
_frontend_build = Path(__file__).parent.parent / "frontend" / "build"
_index_html = _frontend_build / "index.html"

if _frontend_build.is_dir():
    app.mount("/static", StaticFiles(directory=_frontend_build / "static"), name="static")

    @app.get("/{full_path:path}")
    async def spa_fallback(full_path: str):
        file_path = _frontend_build / full_path
        if full_path and file_path.is_file():
            return FileResponse(file_path)
        if _index_html.is_file():
            return FileResponse(_index_html)
        return JSONResponse({"message": "Not Hotdog - Frontend build not found. Deploy frontend/build/"})
