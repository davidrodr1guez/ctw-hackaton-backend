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

El reconocimiento usa **CLIP** (`Xenova/clip-vit-base-patch32`): mira los
píxeles y clasifica contra el catálogo (lentejas, jabón, … → kit de
alimentación o aseo). La primera foto descarga el modelo (~100 MB).

```bash
cd web
npm install
npm run dev
```

Abrir http://localhost:3000 y sube una foto real del producto (no basta
con el nombre del archivo).

Tests (ahí sí se usa un stub, para no bajar CLIP): `cd web && npm test`.

Para forzar el stub en local: `CTW_STUB_INFERENCE=1`.

## Tests

```bash
cd web && npm test
cd inference && python3 -m pytest
cd contracts && forge test
```

Validación de producto: `specs/001-object-onchain-registry/quickstart.md` (V1–V7).
