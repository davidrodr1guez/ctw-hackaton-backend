CREATE TABLE IF NOT EXISTS kit_requests (
  id UUID PRIMARY KEY,
  entity_id UUID NOT NULL REFERENCES actors(id),
  kit TEXT NOT NULL CHECK (kit IN ('alimentacion', 'aseo', 'ropa', 'bebe', 'abrigo')),
  kit_count INT NOT NULL CHECK (kit_count >= 1),
  status TEXT NOT NULL CHECK (status IN ('open', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS request_items (
  id UUID PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES kit_requests(id),
  product_type TEXT NOT NULL REFERENCES product_types(code),
  max_per_kit INT NOT NULL CHECK (max_per_kit >= 1),
  reserved_units INT NOT NULL DEFAULT 0,
  registered_units INT NOT NULL DEFAULT 0
);
