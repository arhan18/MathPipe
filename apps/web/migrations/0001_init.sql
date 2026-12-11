PRAGMA foreign_keys = ON;

-- 1. Profiles (linked to Supabase Auth UUIDs)
CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    email TEXT,
    display_name TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 2. Plans
CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY,
    conversion_pages INTEGER NOT NULL,
    verified_pages INTEGER NOT NULL,
    max_file_mb INTEGER NOT NULL,
    max_pages_per_job INTEGER NOT NULL,
    max_concurrent_jobs INTEGER NOT NULL
);

-- 3. Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    plan_id TEXT NOT NULL REFERENCES plans(id),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'past_due', 'trialing')),
    provider_customer_id TEXT,
    provider_subscription_id TEXT,
    current_period_start TEXT,
    current_period_end TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_one_active_per_user 
    ON subscriptions (user_id) 
    WHERE status = 'active';

-- 4. Usage Periods
CREATE TABLE IF NOT EXISTS usage_periods (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    plan_id TEXT NOT NULL REFERENCES plans(id),
    started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    ends_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_usage_periods_user_ends 
    ON usage_periods (user_id, ends_at DESC);

-- 5. Usage Events
CREATE TABLE IF NOT EXISTS usage_events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    period_id TEXT REFERENCES usage_periods(id),
    kind TEXT NOT NULL CHECK (kind IN ('conversion_page_consumed', 'verification_page_consumed', 'extra_credit_consumed', 'credit_granted')),
    quantity INTEGER NOT NULL DEFAULT 1,
    job_id TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_usage_events_user_created 
    ON usage_events (user_id, created_at DESC);

-- 6. Conversion Jobs
CREATE TABLE IF NOT EXISTS conversion_jobs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    source_file_id TEXT NOT NULL,
    source_artifact_key TEXT,
    mode TEXT NOT NULL DEFAULT 'standard' CHECK (mode IN ('standard', 'verified')),
    page_range TEXT,
    state TEXT NOT NULL DEFAULT 'queued' CHECK (state IN ('uploaded', 'validating', 'queued', 'analyzing', 'processing', 'reconstructing', 'verifying', 'repairing', 'finalizing', 'completed', 'completed_with_warnings', 'failed', 'cancelled', 'expired')),
    error_code TEXT,
    retryable INTEGER NOT NULL DEFAULT 0,
    warning_count INTEGER NOT NULL DEFAULT 0,
    artifact_id TEXT,
    sequence INTEGER NOT NULL DEFAULT 0,
    idempotency_key TEXT UNIQUE,
    plan_id TEXT REFERENCES plans(id),
    cost_estimate_cents INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_conversion_jobs_user_created 
    ON conversion_jobs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_conversion_jobs_state_updated 
    ON conversion_jobs (state, updated_at);

-- 7. Conversion Artifacts
CREATE TABLE IF NOT EXISTS conversion_artifacts (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL REFERENCES conversion_jobs(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('source', 'output', 'intermediate', 'verification')),
    storage_key TEXT NOT NULL,
    content_type TEXT,
    size_bytes INTEGER,
    checksum TEXT,
    expires_at TEXT,
    deleted_at TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_conversion_artifacts_expires 
    ON conversion_artifacts (expires_at) 
    WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_conversion_artifacts_job_kind 
    ON conversion_artifacts (job_id, kind);

-- 8. Conversion Pages
CREATE TABLE IF NOT EXISTS conversion_pages (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL REFERENCES conversion_jobs(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    state TEXT NOT NULL DEFAULT 'queued',
    confidence REAL,
    error_code TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    UNIQUE (job_id, page_number)
);

-- 9. Verification Runs
CREATE TABLE IF NOT EXISTS verification_runs (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL REFERENCES conversion_jobs(id) ON DELETE CASCADE,
    page_number INTEGER,
    provider TEXT,
    model TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'passed', 'repaired', 'escalated', 'failed')),
    cost_estimate_cents INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 10. Verification Issues
CREATE TABLE IF NOT EXISTS verification_issues (
    id TEXT PRIMARY KEY,
    run_id TEXT REFERENCES verification_runs(id) ON DELETE SET NULL,
    job_id TEXT NOT NULL REFERENCES conversion_jobs(id) ON DELETE CASCADE,
    page_number INTEGER,
    category TEXT,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'investigating', 'fixed', 'wont_fix', 'duplicate')),
    detail TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 11. Job Events
CREATE TABLE IF NOT EXISTS job_events (
    job_id TEXT NOT NULL REFERENCES conversion_jobs(id) ON DELETE CASCADE,
    sequence INTEGER NOT NULL,
    type TEXT NOT NULL,
    state TEXT NOT NULL,
    stage TEXT NOT NULL,
    payload TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (job_id, sequence)
);

-- 12. Billing Events
CREATE TABLE IF NOT EXISTS billing_events (
    id TEXT PRIMARY KEY,
    provider TEXT NOT NULL DEFAULT 'kelviq',
    event_id TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
    payload TEXT,
    processed_at TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 13. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT,
    read_at TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created 
    ON notifications (user_id, created_at DESC);

-- 14. Feedback
CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    job_id TEXT REFERENCES conversion_jobs(id) ON DELETE SET NULL,
    rating INTEGER,
    category TEXT,
    comment TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 15. Admin Events
CREATE TABLE IF NOT EXISTS admin_events (
    id TEXT PRIMARY KEY,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT,
    detail TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Seed Plans
INSERT OR IGNORE INTO plans (id, conversion_pages, verified_pages, max_file_mb, max_pages_per_job, max_concurrent_jobs) VALUES
('free', 10, 0, 25, 25, 1),
('pro', 1000, 0, 150, 300, 2),
('power', 3000, 0, 200, 500, 3),
('business', 10000, 0, 250, 1000, 5);
