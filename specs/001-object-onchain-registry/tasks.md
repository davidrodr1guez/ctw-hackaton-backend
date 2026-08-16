---
description: "Task list for reconocimiento y registro de objetos"
---

# Tasks: Reconocimiento y registro de objetos

**Input**: Design documents from `/specs/001-object-onchain-registry/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Incluidas. La constitución (V) exige pruebas primero en
anclaje, hashes, contrato de modelo, umbral y evidencia vs. inferencia.
Deben fallar antes de implementar.

**Organization**: Tareas agrupadas por historia para implementar y
probar cada una de forma independiente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Se puede paralelizar (otro archivo, sin depender de tareas incompletas)
- **[Story]**: Historia (US1–US4). Setup, Foundational y Polish no llevan label
- Cada descripción incluye ruta de archivo

## Path Conventions

Tres módulos del plan: `web/`, `inference/`, `contracts/`.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Esqueleto de los tres módulos y herramientas

- [x] T001 Crear directorios `web/src/app`, `web/src/server`, `web/src/domain`, `web/tests/{contract,integration,unit}`, `inference/src`, `inference/tests`, `contracts/src`, `contracts/test` según `specs/001-object-onchain-registry/plan.md`
- [x] T002 Inicializar Next.js 15 + TypeScript 5.6 + Vitest en `web/package.json`
- [x] T003 Inicializar Python 3.12 + FastAPI + pytest en `inference/pyproject.toml`
- [x] T004 Inicializar Foundry (Solidity 0.8.26) en `contracts/foundry.toml`
- [x] T005 [P] Configurar ESLint y Prettier en `web/.eslintrc.json` y `web/.prettierrc`
- [x] T006 [P] Configurar Ruff en `inference/ruff.toml`
- [x] T007 [P] Crear `web/.env.example` con `DATABASE_URL`, `RELAYER_PRIVATE_KEY`, `EVIDENCE_KEY`, `NEXTAUTH_SECRET`, `INFERENCE_URL`, `REGISTRY_ADDRESS`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Infra compartida que bloquea todas las historias

**⚠️ CRITICAL**: Ninguna historia empieza hasta cerrar esta fase

- [x] T008 Crear migraciones PostgreSQL de `Actor`, `ProductType`, `RecognitionModel` y tabla mínima `Donation` (para semilla de US1) en `web/src/server/db/migrations/001_foundation.sql`
- [x] T009 Sembrar catálogo (lentejas, arroz, jabón, …), modelo CLIP pin, usuarios `cruzroja@demo.local` / `donante@demo.local` y donación abierta de 2 lentejas en `web/src/server/db/seed.ts`
- [x] T010 [P] Implementar sesión NextAuth con roles `donor` y `entity` en `web/src/server/auth.ts`
- [x] T011 [P] Montar router `/api` y `GET /api/auth/me` en `web/src/app/api/auth/[...nextauth]/route.ts` y `web/src/app/api/auth/me/route.ts`
- [x] T012 [P] Cargar y validar variables de entorno en `web/src/server/env.ts`
- [x] T013 Implementar hash SHA-256 y cifrado AES-256-GCM de evidencia en `web/src/domain/evidence.ts`
- [x] T014 Configurar errores HTTP y log estructurado en `web/src/server/errors.ts`
- [x] T015 Definir tipos compartidos (`Role`, `Kit`, `Actor`) en `web/src/domain/types.ts`

**Checkpoint**: Fundación lista. Las historias pueden arrancar en paralelo.

---

## Phase 3: User Story 1 - Reconocer un producto de donación y su kit (Priority: P1) 🎯 MVP

**Goal**: Con una donación abierta (semilla), el donante sube una foto y
ve tipo, kit y confianza como inferencia, o invalidación, sin registrar
hecho ni anclar.

**Independent Test**: Login donante, foto de lentejas / jabón / objeto
ajeno / archivo inválido contra la donación semilla; sugerencia en
< 10 s o rechazo; `isFact=false`; sin fila de unidad registrada.

### Tests for User Story 1

> Escribir primero y comprobar que FALLAN

- [x] T016 [P] [US1] Contrato HTTP de `POST /api/donaciones/{id}/reconocer` en `web/tests/contract/reconocer.test.ts`
- [x] T017 [P] [US1] Contrato `POST /classify` (suggestion / invalid / unusable / 400) en `inference/tests/test_classify.py`
- [x] T018 [P] [US1] Integración de política de imagen (MIME, 8 MiB, corrupta) en `web/tests/integration/photo-policy.test.ts`

### Implementation for User Story 1

- [x] T019 [P] [US1] Implementar catálogo y zero-shot CLIP en `inference/src/catalog.py` y `inference/src/classify.py`
- [x] T020 [US1] Exponer FastAPI `POST /classify` en `inference/src/app.py`
- [x] T021 [P] [US1] Persistencia `Evidence` e `Inference` en `web/src/server/db/evidence.ts`
- [x] T022 [US1] Validar MIME, tamaño y decodificación en `web/src/domain/image-policy.ts`
- [x] T023 [US1] Cliente BFF del clasificador (la UI no lo llama) en `web/src/server/inference-client.ts`
- [x] T024 [US1] Implementar `POST /api/donaciones/[id]/reconocer` en `web/src/app/api/donaciones/[id]/reconocer/route.ts`
- [x] T025 [US1] Pantalla de captura y resultado (inferencia, no hecho) en `web/src/app/donar/[id]/reconocer/page.tsx`

**Checkpoint**: US1 usable y comprobable sin publicar solicitudes ni anclar.

---

## Phase 4: User Story 2 - Publicar la necesidad de kits (Priority: P2)

**Goal**: Una entidad publica kits + máximos por producto y queda un
techo (`kit_count × max_per_kit`) consultable.

**Independent Test**: Login entidad, crear “10 kits alimentación, máx.
10 lentejas”; `ceiling=100`, `remaining=100`. Sin fotos.

### Tests for User Story 2

- [x] T026 [P] [US2] Contrato `POST/GET /api/solicitudes` en `web/tests/contract/solicitudes.test.ts`
- [x] T027 [P] [US2] Integración de techo y `remaining` en `web/tests/integration/techo.test.ts`

### Implementation for User Story 2

- [x] T028 [P] [US2] Migración y acceso `KitRequest` / `RequestItem` en `web/src/server/db/migrations/002_requests.sql` y `web/src/server/db/requests.ts`
- [x] T029 [US2] Calcular `ceiling` y `remaining` en `web/src/domain/techo.ts`
- [x] T030 [US2] Implementar `POST/GET /api/solicitudes` y `GET /api/solicitudes/[id]` en `web/src/app/api/solicitudes/route.ts` y `web/src/app/api/solicitudes/[id]/route.ts`
- [x] T031 [US2] Pantalla de publicación y listado para entidad en `web/src/app/solicitudes/page.tsx` y `web/src/app/solicitudes/nueva/page.tsx`

**Checkpoint**: US1 y US2 independientes (reconocer usa semilla; techo no necesita fotos).

---

## Phase 5: User Story 3 - Donar, confirmar unidades y no pasar de los cupos (Priority: P2)

**Goal**: Declarar tipo+N reserva techo; cada foto confirmada ancla una
unidad; no hay tercera si N=2 ni donación si techo=0.

**Independent Test**: Solicitud con techo ≥ 2 (propia o semilla);
declarar 2 lentejas; confirmar 2 fotos; tercera `409`; declarar por
encima del techo `409` antes de fotografiar. Quickstart V2, V3, V7.

### Tests for User Story 3

- [x] T032 [P] [US3] Contrato `POST /api/donaciones`, `POST .../cancel` y `POST .../unidades` en `web/tests/contract/donaciones.test.ts`
- [x] T033 [P] [US3] Pruebas Forge de unicidad y payload mínimo en `contracts/test/DonationRegistry.t.sol`
- [x] T034 [P] [US3] Integración de reserva concurrente y cancelación en `web/tests/integration/reserva.test.ts`

### Implementation for User Story 3

- [x] T035 [P] [US3] Implementar `DonationRegistry` (solo ids, hashes, timestamp) en `contracts/src/DonationRegistry.sol` y deploy en `contracts/script/Deploy.s.sol`
- [x] T036 [US3] Migración `Donation` / `RegisteredUnit` / `AnchorEvent` y reserva pesimista en `web/src/server/db/migrations/003_donations.sql` y `web/src/domain/donation.ts`
- [x] T037 [US3] Relayer on-chain (clave de entorno) en `web/src/server/registry.ts`
- [x] T038 [US3] Rutas `POST /api/donaciones`, `POST /api/donaciones/[id]/cancel` y `POST /api/donaciones/[id]/unidades` en `web/src/app/api/donaciones/route.ts`, `web/src/app/api/donaciones/[id]/cancel/route.ts` y `web/src/app/api/donaciones/[id]/unidades/route.ts`
- [x] T039 [US3] Pantallas declarar donación y confirmar/descartar unidad en `web/src/app/donar/nueva/page.tsx` y `web/src/app/donar/[id]/confirmar/page.tsx`

**Checkpoint**: US1–US3: reconocer, pedir kits y registrar contra cupos.

---

## Phase 6: User Story 4 - Consultar y verificar un producto registrado (Priority: P3)

**Goal**: Ficha con hecho, evidencia e inferencia separados, y
verificación de ancla + huella.

**Independent Test**: Abrir una unidad ya registrada (US3 o semilla);
`GET` muestra las tres clases de dato; `POST .../verificar` →
`onChain=true`, `hashMatches=true`, `publicRecordHasPhoto=false`.

### Tests for User Story 4

- [x] T040 [P] [US4] Contrato `GET /api/unidades/{id}` y `POST .../verificar` en `web/tests/contract/unidades.test.ts`

### Implementation for User Story 4

- [x] T041 [US4] Comparar `getUnit` on-chain vs `Evidence.sha256` en `web/src/domain/verify.ts`
- [x] T042 [US4] Implementar `GET /api/unidades/[id]` y `POST /api/unidades/[id]/verificar` en `web/src/app/api/unidades/[id]/route.ts` y `web/src/app/api/unidades/[id]/verificar/route.ts`
- [x] T043 [US4] Ficha de producto (hecho / evidencia / inferencia) en `web/src/app/unidades/[id]/page.tsx`

**Checkpoint**: Las cuatro historias son funcionales por separado.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Cierre transversal

- [x] T044 [P] Documentar arranque local (Anvil, Postgres, CLIP, Next) en `README.md`
- [x] T045 Ejecutar escenarios V1–V7 de `specs/001-object-onchain-registry/quickstart.md` y anotar resultado en `specs/001-object-onchain-registry/quickstart.md`
- [x] T046 Revisar que ningún test ni ruta escriba foto, email o inferencia-como-hecho en `contracts/src/DonationRegistry.sol`
- [x] T047 Precargar CLIP en memoria y medir p95 < 8 s en `inference/src/app.py`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sin dependencias
- **Foundational (Phase 2)**: Depende de Setup — BLOQUEA historias
- **User Stories (Phase 3–6)**: Dependen de Foundational
  - En paralelo si hay equipo, o P1 → P2 → P3
- **Polish (Phase 7)**: Depende de las historias que se quieran cerrar

### User Story Dependencies

- **US1 (P1)**: Tras Phase 2. Usa donación semilla de T009. No depende de US2–US4
- **US2 (P2)**: Tras Phase 2. No necesita reconocimiento ni ancla
- **US3 (P2)**: Tras Phase 2. Puede usar solicitud de US2 o semilla. Confirmar unidad reutiliza `POST .../reconocer` de US1 si está; si no, el test de US3 puede fijar una `Inference` en DB
- **US4 (P3)**: Tras Phase 2. Necesita al menos una unidad `registered` (US3 o fixture de test)

### Within Each User Story

- Tests MUST escribirse y FALLAR antes de implementar
- Modelos/migraciones antes que dominio
- Dominio antes que rutas
- Rutas antes que UI
- Historia cerrada antes de subir de prioridad (si se va en serie)

### Parallel Opportunities

- T005, T006, T007 en paralelo
- T010, T011, T012 en paralelo (Phase 2)
- T016, T017, T018 en paralelo; luego T019+T021
- T026+T027; T032+T033+T034
- Tras Phase 2: US1, US2 y (con fixture) US3 en paralelo

---

## Parallel Example: User Story 1

```bash
# Tests US1 en paralelo:
Task: "Contrato POST /reconocer en web/tests/contract/reconocer.test.ts"
Task: "Contrato POST /classify en inference/tests/test_classify.py"
Task: "Política de imagen en web/tests/integration/photo-policy.test.ts"

# Implementación en paralelo (archivos distintos):
Task: "CLIP + catálogo en inference/src/catalog.py y classify.py"
Task: "Persistencia Evidence/Inference en web/src/server/db/evidence.ts"
```

---

## Parallel Example: User Story 3

```bash
Task: "Contrato donaciones/unidades en web/tests/contract/donaciones.test.ts"
Task: "Forge DonationRegistry en contracts/test/DonationRegistry.t.sol"
Task: "Reserva concurrente en web/tests/integration/reserva.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup
2. Phase 2: Foundational
3. Phase 3: US1 (reconocer con donación semilla)
4. **STOP**: validar fotos válidas, inválidas y no conformes
5. Demo de inferencia (aún sin ancla)

### Incremental Delivery

1. Setup + Foundational
2. US1 → demo reconocimiento
3. US2 → demo techo de Cruz Roja
4. US3 → demo donar + anclar + cupos
5. US4 → demo ficha y verificación
6. Polish → quickstart V1–V7

### Parallel Team Strategy

1. Equipo cierra Setup + Foundational
2. Dev A: US1 (inferencia + UI captura)
3. Dev B: US2 (solicitudes + techo)
4. Dev C: US3 (contrato + reservas) usando fixture de inferencia
5. US4 cuando exista una unidad `registered`

---

## Notes

- [P] = otro archivo, sin depender de tareas incompletas
- [US1]–[US4] trazan la historia
- La UI no importa `inference/` ni la wallet; solo el BFF
- Verificar que los tests fallen antes de implementar
- Commit por tarea o grupo lógico
- Parar en cualquier checkpoint y validar la historia sola
