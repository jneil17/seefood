-- Lakebase schema for Not Hotdog classifications
-- Run against your Lakebase Postgres instance

CREATE TABLE IF NOT EXISTS public.classifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_hotdog       BOOLEAN NOT NULL,
    confidence      VARCHAR(10) NOT NULL CHECK (confidence IN ('high', 'medium', 'low')),
    reasoning       TEXT,
    image_hash      VARCHAR(64),
    model_used      VARCHAR(50) NOT NULL DEFAULT 'databricks-claude-sonnet-4-6',
    session_id      VARCHAR(36),
    response_time_ms INTEGER
);

CREATE INDEX IF NOT EXISTS idx_classifications_created ON public.classifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_classifications_session ON public.classifications(session_id);
