CREATE TABLE IF NOT EXISTS links (
    code        VARCHAR(32)  PRIMARY KEY
                CONSTRAINT links_code_format CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$'),
    url         TEXT         NOT NULL
                CONSTRAINT links_url_length CHECK (char_length(url) BETWEEN 1 AND 2048),
    clicks      INTEGER      NOT NULL DEFAULT 0
                CONSTRAINT links_clicks_non_negative CHECK (clicks >= 0),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS links_created_at_idx ON links (created_at DESC);
