PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS quota_reservations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    job_id TEXT NOT NULL UNIQUE,
    mode TEXT NOT NULL CHECK (mode IN ('standard', 'verified')),
    pages_reserved INTEGER NOT NULL CHECK (pages_reserved >= 0),
    status TEXT NOT NULL CHECK (status IN ('reserved', 'settled', 'refunded')),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_quota_reservations_user_status
    ON quota_reservations (user_id, status);

CREATE TABLE IF NOT EXISTS ai_credit_ledger (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    job_id TEXT,
    source TEXT NOT NULL CHECK (source IN ('plan', 'topup')),
    kind TEXT NOT NULL CHECK (kind IN ('grant', 'reserve', 'settle', 'refund', 'expire')),
    credits INTEGER NOT NULL,
    sonnet INTEGER NOT NULL DEFAULT 0,
    event_id TEXT UNIQUE,
    expires_at TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_ai_credit_ledger_user_created
    ON ai_credit_ledger (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS ai_settings (
    user_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    mode TEXT NOT NULL DEFAULT 'ask' CHECK (mode IN ('off', 'ask', 'auto')),
    max_credits_per_job INTEGER NOT NULL DEFAULT 50 CHECK (max_credits_per_job >= 0 AND max_credits_per_job <= 500),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS ip_daily_limits (
    ip_hash TEXT NOT NULL,
    day TEXT NOT NULL,
    count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (ip_hash, day)
);
