-- Foundation schema (PostgreSQL). Applied when DATABASE_URL is set.

CREATE TABLE IF NOT EXISTS actors (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('donor', 'entity', 'volunteer')),
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_types (
  code TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  kit TEXT NOT NULL CHECK (kit IN ('alimentacion', 'aseo', 'ropa', 'bebe', 'abrigo')),
  clip_prompts TEXT[] NOT NULL DEFAULT '{}',
  active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS recognition_models (
  id TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  threshold NUMERIC NOT NULL,
  deployed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY,
  request_id UUID,
  donor_id UUID NOT NULL REFERENCES actors(id),
  registered_qty INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('open', 'complete', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  cancelled_at TIMESTAMPTZ
);
