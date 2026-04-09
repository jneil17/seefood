# SeeFood: Not Hotdog

> *"What would you say if I told you there is an app on the market that tells you if you have a hotdog or not a hotdog?"* — Jian-Yang

A recreation of the [Not Hotdog app from HBO's Silicon Valley](https://www.youtube.com/watch?v=ACmydtFDTGs), built entirely on the Databricks platform. Snap a photo on your phone and Claude Sonnet tells you if it's a hotdog or not a hotdog.

![Not Hotdog Demo](https://img.shields.io/badge/status-live-brightgreen) ![Databricks Apps](https://img.shields.io/badge/hosted_on-Databricks_Apps-red) ![Claude Sonnet](https://img.shields.io/badge/AI-Claude_Sonnet_4.6-orange)

---

## How It Works

1. Open the app on your phone via **Databricks One Mobile** *(Private Preview — reach out to your Databricks account team to get access)*
2. Take a photo (or choose from gallery)
3. Claude Sonnet 4.6 analyzes the image via Databricks Model Serving
4. Get the verdict: **HOTDOG** or **NOT HOTDOG**

Every classification is logged. Check your history and stats to see your hotdog detection ratio.

> **Note:** Databricks One Mobile is currently in Private Preview on iOS via TestFlight. Access requires nomination through your Databricks account team and is being granted on a case-by-case basis. You can also use this app from the Databricks Apps portal in any mobile or desktop browser.

---

## Screenshots

<p align="center">
  <img src="ui_images/home.jpeg" width="200" alt="Home screen" />
  &nbsp;&nbsp;
  <img src="ui_images/evaluating.jpeg" width="200" alt="Evaluating a hotdog" />
  &nbsp;&nbsp;
  <img src="ui_images/hotdog.jpeg" width="200" alt="Hotdog verdict" />
</p>
<p align="center">
  <img src="ui_images/not-hotdog.jpeg" width="200" alt="Not hotdog verdict" />
  &nbsp;&nbsp;
  <img src="ui_images/history.jpeg" width="200" alt="Classification history" />
  &nbsp;&nbsp;
  <img src="ui_images/stats.jpeg" width="200" alt="Stats dashboard" />
</p>

---

## Architecture

![Architecture](docs/architecture.png)

- **Frontend**: React with Tailwind CSS, mobile-first dark theme
- **Backend**: FastAPI (Python) serving the API and static frontend build
- **AI Model**: Claude Sonnet 4.6 via Databricks Model Serving (vision)
- **Database**: Lakebase Postgres (autoscaling, scale-to-zero)
- **Hosting**: Databricks Apps (serverless)
- **Analytics**: Databricks SQL via inference tables

---

## Quickstart

### Prerequisites

- A [Databricks workspace](https://www.databricks.com/try-databricks) with Model Serving enabled
- Claude Sonnet 4.6 available as a Foundation Model API endpoint
- A Lakebase Postgres instance
- Databricks CLI installed and configured

### 1. Clone and configure

```bash
git clone https://github.com/jneil17/seefood.git
cd seefood
cp .env.example .env
# Fill in your Databricks workspace URL, token, warehouse ID, etc.
```

### 2. Set up the database

```bash
# Run the schema against your Lakebase Postgres instance
psql "$DATABASE_URL" -f databricks/setup/01_create_schema.sql
```

### 3. Deploy to Databricks Apps

```bash
databricks bundle deploy -t dev
```

Or deploy directly:

```bash
databricks apps deploy <app-name> --source-code-path /Workspace/Users/<you>/seefood
```

### 4. Local development

```bash
# Backend (Python)
pip install -r requirements.txt
uvicorn backend.main:app --reload --port 8000

# Frontend (React)
cd frontend
npm install
npm start
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/classify` | Classify an image as hotdog or not hotdog |
| `GET` | `/api/history` | Get recent classification history |
| `GET` | `/api/stats` | Get classification statistics and streaks |
| `GET` | `/health` | Health check |

### Classify an image

```bash
curl -X POST /api/classify \
  -H "Content-Type: application/json" \
  -d '{"image": "<base64-jpeg>", "session_id": "<uuid>"}'
```

Response:
```json
{
  "id": "...",
  "is_hotdog": true,
  "confidence": "high",
  "reasoning": "Classic frankfurter in a bun with mustard",
  "response_time_ms": 1200
}
```

---

## Project Structure

```
seefood/
├── backend/
│   └── main.py              # FastAPI app (API + static file serving)
├── frontend/
│   ├── build/               # Pre-built React app (served by backend)
│   └── src/                 # React source (for local dev)
├── databricks/
│   ├── setup/               # Lakebase schema (SQL)
│   └── notebooks/           # Demo reset notebook
├── docs/                    # Architecture diagram + source
├── app.yaml                 # Databricks App config
├── databricks.yml           # Databricks Asset Bundle config
├── requirements.txt         # Python dependencies
└── .env.example             # Environment variable template
```

---

## Environment Variables

See [`.env.example`](.env.example) for the full list. Key variables:

| Variable | Description |
|----------|-------------|
| `DATABRICKS_HOST` | Your Databricks workspace URL |
| `DATABRICKS_TOKEN` | Service principal token or PAT |
| `AI_GATEWAY_URL` | Claude Sonnet AI Gateway endpoint |
| `WAREHOUSE_ID` | SQL warehouse for inference table queries |
| `DATABASE_URL` | Lakebase Postgres connection string (local dev) |

---

## Built With

- [Databricks Apps](https://www.databricks.com/product/databricks-apps) — Serverless app hosting
- [Databricks Model Serving](https://docs.databricks.com/en/machine-learning/model-serving/index.html) — Claude Sonnet 4.6 (vision)
- [Lakebase](https://www.databricks.com/product/lakebase) — Managed Postgres
- [React](https://react.dev/) + [Tailwind CSS](https://tailwindcss.com/) — Frontend
- [FastAPI](https://fastapi.tiangolo.com/) — Backend API

---

## License

MIT
