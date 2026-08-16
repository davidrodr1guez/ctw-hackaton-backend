# Quickstart: validar reconocimiento y registro

Guía de validación de la feature, no de implementación. Contratos y
modelo: [openapi.yaml](./contracts/openapi.yaml),
[donation-registry.md](./contracts/donation-registry.md),
[inference.md](./contracts/inference.md),
[data-model.md](./data-model.md).

## Prerrequisitos

- Node.js 22, Python 3.12, Foundry (`anvil`, `forge`)
- PostgreSQL 16 local (o Docker `postgres:16`)
- Variables de entorno (nunca en git):
  - `DATABASE_URL`
  - `RELAYER_PRIVATE_KEY`
  - `EVIDENCE_KEY` (32 bytes hex, AES-256-GCM)
  - `NEXTAUTH_SECRET`
  - `INFERENCE_URL=http://127.0.0.1:8091`
  - `REGISTRY_ADDRESS` (tras el deploy)

## Arranque (cuando existan los módulos)

```bash
# 1. Cadena local y contrato
anvil
forge script contracts/script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast

# 2. Base operativa
# crear DB ctw y aplicar migraciones de web/

# 3. Inferencia
# en inference/: cargar CLIP pin y servir :8091

# 4. Producto
# en web/: next dev
```

Usuarios semilla: entidad `cruzroja@demo.local`, donante
`donante@demo.local` (contraseñas solo en `.env` local).

## Escenarios de validación

### V1 — Publicar necesidad (US2)

1. Login como entidad.
2. `POST /api/solicitudes` con kit `alimentacion`, `kitCount=10`,
   item `lentejas` `maxPerKit=10`.
3. Esperado: `ceiling=100`, `remaining=100`.

### V2 — Abrir llegada no reserva (FR-024, SC-010)

1. Abrir llegada contra lentejas.
2. Otra persona abre otra llegada contra el mismo pedido.
3. Esperado: ambas `201`; `remaining` no cambia.

### V3 — Fotografiar y registrar (US1 + US3)

1. Solicitud con `remaining ≥ 2`.
2. `POST /api/donaciones` `{ requestId }`.
3. Esperado: `status=open`, `registeredQty=0`, techo intacto.
4. `POST /api/donaciones/{id}/reconocer` con foto de lentejas.
5. Esperado: inferencia en < 10 s, `isFact=false`,
   `proposedKit=alimentacion`, `outcome=suggestion` o
   `low_confidence`.
6. `POST .../unidades` `{ action: confirm }`.
7. Esperado: unidad `registered`, `txHash` presente, `remaining` -1.
8. Repetir foto + confirm de la segunda unidad.
9. Tercera confirmación con remaining 0: `409 techo_agotado`.

### V4 — Tipo distinto o inválido (FR-020, SC-012)

1. Llegada abierta contra un pedido de lentejas.
2. Foto de jabón o de un objeto ajeno.
3. Esperado: `invalid` o `tipo_no_en_solicitud`; confirm no ancla;
   techo intacto.

### V5 — Imagen no conforme (FR-002)

1. Subir `.gif`, archivo vacío o > 8 MiB.
2. Esperado: `400`, sin fila `Inference`.

### V6 — Verificar ficha (US4, SC-004, SC-005, SC-007)

1. `GET /api/unidades/{id}`: hecho, evidencia e inferencia separados.
2. `POST /api/unidades/{id}/verificar`:
   `onChain=true`, `hashMatches=true`, `publicRecordHasPhoto=false`.
3. Recalcular `sha256` de la foto original y comparar con
   `evidenceHash` del contrato (`cast call`).

### V7 — Cancelar llegada (FR-029)

1. Llegada abierta, una unidad ya `registered`.
2. Cancelar.
3. Esperado: el techo no se mueve (la unidad registrada sigue
   descontada); la unidad anclada sigue consultable; no hay delete
   on-chain.

## Criterio de listo

Los escenarios V1–V7 están cubiertos por tests automatizados
(`web`: 21, `inference`: 6, `contracts`: 3). El ancla de demo usa
cadena mock (`CTW_MOCK_CHAIN` distinto de `0`) o Anvil +
`DonationRegistry`. Ningún test escribe foto o email en el contrato.

Validado 2026-08-16: Vitest, Pytest y Forge en verde.
