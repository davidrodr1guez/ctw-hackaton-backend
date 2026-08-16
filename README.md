# CTW · Donaciones trazables

Aplicación de hackathon: una entidad (p. ej. Cruz Roja) publica lo que
necesita (alimentación, aseo, ropa, bebé, abrigo). El donante ve el pedido,
lo lleva al centro de acopio y, al registrar cada unidad, se descuenta el
cupo. El hecho se ancla on-chain **sin la foto**.

## Módulos

- `web/` — Next.js 15 (UI + BFF)
- `inference/` — FastAPI + clasificador de catálogo (CLIP pin opcional)
- `contracts/` — `DonationRegistry` (Foundry / Anvil)
- `demo/` — video de producto en Remotion

## Variables

Copia `web/.env.example`. Nunca subas claves. Demo:

- `cruzroja@demo.local` / `demo123` (entidad)
- `donante@demo.local` / `demo123` (donante)

## Arranque local

El reconocimiento usa **CLIP** (`Xenova/clip-vit-base-patch32`): mira los
píxeles y clasifica contra el catálogo (lentejas, jabón, camiseta, pañales…).
La primera foto descarga el modelo (~100 MB).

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

## Demo en video (Remotion)

Recorre las pantallas reales de Trazo: qué falta, foto + CLIP, cupo al registrar, lote y entrega.

```bash
cd demo
npm install
npm run studio
```

Para exportar el mp4:

```bash
cd demo
npm run render
```

El archivo queda en `demo/out/trazo-demo.mp4` (~65 s, 1920×1080).
