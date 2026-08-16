# Trazo · Donaciones trazables

Aplicación de hackathon: una entidad (p. ej. Cruz Roja) publica lo que
necesita (alimentación, aseo, ropa, bebé, abrigo). El donante ve el pedido,
lo lleva al centro de acopio y, al registrar cada unidad, se descuenta el
cupo. El hecho se ancla on-chain **sin la foto**.

## 🔗 Pruébalo en producción

**[ctw-trazo.vercel.app](https://ctw-trazo.vercel.app)**

Entra con cualquiera de las tres cuentas demo (clave `demo123` para todas)
y navega el flujo real, con fotos y clasificación por IA:

| Rol | Email | Qué ver |
|---|---|---|
| Donante | `donante@demo.local` | Ve qué falta, fotografía una unidad, la IA la clasifica |
| Entidad | `cruzroja@demo.local` | Publica una solicitud y sigue cuánto se ha cubierto |
| Gestor / voluntario | `voluntario@demo.local` | Arma un lote con lo que ya tiene foto, lo sella y lo entrega |

Recorrido sugerido para jurados (~3 min): entra como **donante**, registra
una unidad con foto real (no basta el nombre del archivo); entra como
**gestor**, abre un lote con esa unidad y séllalo; abre el enlace de
trazabilidad de la unidad para ver el recorrido completo, de la foto al
sello on-chain.

Video de 60 s con el mismo recorrido: **[youtube.com/shorts/iwcLRUTBo2E](https://www.youtube.com/shorts/iwcLRUTBo2E)** (fuente en `demo/out/trazo-demo.mp4`, `cd demo && npm run render` para regenerarlo).

## Módulos

- `web/` — Next.js 15 (UI + BFF), desplegado en Vercel como `ctw-trazo`
- `inference/` — FastAPI + clasificador de catálogo (CLIP pin opcional)
- `contracts/` — `DonationRegistry` (Foundry / Anvil)
- `demo/` — video de producto en Remotion

## Variables

Copia `web/.env.example`. Nunca subas claves. Demo (clave `demo123`):

- `cruzroja@demo.local` (entidad)
- `donante@demo.local` (donante)
- `voluntario@demo.local` (gestor / voluntario)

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

Publicado en YouTube: **[youtube.com/shorts/iwcLRUTBo2E](https://www.youtube.com/shorts/iwcLRUTBo2E)**.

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

El archivo queda en `demo/out/trazo-demo.mp4` (60 s exactos, 1920×1080).
