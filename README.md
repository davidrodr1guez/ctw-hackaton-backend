# CTW · Donaciones trazables

Aplicación de hackathon: una entidad (p. ej. Cruz Roja) publica kits de
aseo o alimentación; un donante declara tipo y cantidad, fotografía cada
unidad y, tras confirmar, el hecho se ancla on-chain **sin la foto**.

## Módulos

- `web/` — Next.js 15 (UI + BFF)
- `inference/` — FastAPI + clasificador de catálogo (CLIP pin opcional)
- `contracts/` — `DonationRegistry` (Foundry / Anvil)

## Variables

Copia `web/.env.example`. Nunca subas claves. Demo:

- `cruzroja@demo.local` / `demo123` (entidad)
- `donante@demo.local` / `demo123` (donante)

## Arranque local

```bash
# 1. Cadena
cd contracts && anvil

# 2. Contrato (otra terminal)
cd contracts
forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast --private-key \
  0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

# 3. Inferencia
cd inference
python3 -m venv .venv && .venv/bin/pip install fastapi uvicorn python-multipart pillow
.venv/bin/uvicorn app:app --app-dir src --port 8091

# 4. Producto (usa clasificador stub si CTW_STUB_INFERENCE no es 0)
cd web
npm install
npm run dev
```

Abrir http://localhost:3000

Para hablar con el servicio Python: `CTW_STUB_INFERENCE=0`.

## Tests

```bash
cd web && npm test
cd inference && python3 -m pytest
cd contracts && forge test
```

Validación de producto: `specs/001-object-onchain-registry/quickstart.md` (V1–V7).
