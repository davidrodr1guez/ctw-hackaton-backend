CREATE TABLE IF NOT EXISTS evidence (
  id UUID PRIMARY KEY,
  sha256 CHAR(64) UNIQUE NOT NULL,
  cipher_path TEXT NOT NULL,
  mime TEXT NOT NULL,
  byte_size INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inferences (
  id UUID PRIMARY KEY,
  donation_id UUID NOT NULL REFERENCES donations(id),
  evidence_id UUID NOT NULL REFERENCES evidence(id),
  model_id TEXT NOT NULL,
  model_version TEXT NOT NULL,
  threshold NUMERIC NOT NULL,
  proposed_type TEXT,
  proposed_kit TEXT NOT NULL,
  confidence NUMERIC NOT NULL,
  outcome TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS registered_units (
  id UUID PRIMARY KEY,
  donation_id UUID NOT NULL REFERENCES donations(id),
  request_id UUID NOT NULL,
  donor_id UUID NOT NULL,
  product_type TEXT NOT NULL,
  kit TEXT NOT NULL,
  evidence_id UUID NOT NULL REFERENCES evidence(id),
  inference_id UUID NOT NULL REFERENCES inferences(id),
  human_action TEXT NOT NULL,
  status TEXT NOT NULL,
  chain_tx TEXT,
  registered_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS anchor_events (
  unit_id UUID PRIMARY KEY REFERENCES registered_units(id),
  event_type TEXT NOT NULL,
  evidence_hash CHAR(64) NOT NULL,
  actor_hash CHAR(64) NOT NULL,
  registered_at TIMESTAMPTZ NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INT NOT NULL
);
