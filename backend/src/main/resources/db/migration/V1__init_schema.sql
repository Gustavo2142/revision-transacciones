CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(160) NOT NULL UNIQUE,
    full_name VARCHAR(160) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(40) NOT NULL DEFAULT 'ANALISTA',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE transactions (
    id BIGSERIAL PRIMARY KEY,
    external_ref VARCHAR(40) NOT NULL UNIQUE,
    occurred_at TIMESTAMPTZ NOT NULL,
    amount_clp BIGINT NOT NULL CHECK (amount_clp > 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'CLP',
    merchant_name VARCHAR(160) NOT NULL,
    merchant_category VARCHAR(80) NOT NULL,
    customer_name VARCHAR(160) NOT NULL,
    customer_account VARCHAR(40) NOT NULL,
    channel VARCHAR(40) NOT NULL,
    description VARCHAR(300) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE alerts (
    id BIGSERIAL PRIMARY KEY,
    transaction_id BIGINT NOT NULL UNIQUE REFERENCES transactions(id) ON DELETE CASCADE,
    alert_type VARCHAR(40) NOT NULL,
    rule_codes VARCHAR(120) NOT NULL,
    explanation TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
    analyst_note TEXT,
    updated_by VARCHAR(160),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE alert_history (
    id BIGSERIAL PRIMARY KEY,
    alert_id BIGINT NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
    changed_by VARCHAR(160) NOT NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    previous_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    note TEXT
);

CREATE INDEX idx_transactions_occurred_at ON transactions(occurred_at DESC);
CREATE INDEX idx_transactions_amount_clp ON transactions(amount_clp);
CREATE INDEX idx_transactions_duplicate_lookup ON transactions(customer_account, merchant_name, amount_clp, occurred_at);
CREATE INDEX idx_alerts_status ON alerts(status);
CREATE INDEX idx_alerts_type ON alerts(alert_type);
CREATE INDEX idx_alert_history_alert_id ON alert_history(alert_id, changed_at DESC);
