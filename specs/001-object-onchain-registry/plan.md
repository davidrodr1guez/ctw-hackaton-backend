# Implementation Plan: Reconocimiento y registro de objetos

**Branch**: `001-object-onchain-registry` | **Date**: 2026-08-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-object-onchain-registry/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Los donantes declaran tipo y cantidad contra una solicitud de kits
(aseo o alimentación) publicada por una entidad. El sistema reserva el
techo, reconoce cada unidad con un modelo versionado (inferencia, no
hecho) y, tras confirmación humana, ancla on-chain solo identificadores
y la huella de la foto. La foto y la inferencia quedan off-chain.

Enfoque: Next.js como producto/BFF, servicio CLIP de catálogo cerrado
en Python, contrato `DonationRegistry` en Anvil, PostgreSQL para cupos
y reservas. Ver [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript 5.6 / Node.js 22 (producto); Python 3.12
(inferencia); Solidity 0.8.26 (ancla)

**Primary Dependencies**: Next.js 15, NextAuth (sesión + roles
`donor`/`entity`), PostgreSQL 16, Foundry/Anvil, CLIP
`openai/clip-vit-base-patch32`, FastAPI (servicio de inferencia)

**Storage**: PostgreSQL (solicitudes, donaciones, reservas, unidades,
inferencias); filesystem cifrado AES-256-GCM para fotos; EVM local
para el evento de alta

**Testing**: Vitest (web), Pytest (inferencia), Forge (contratos),
pruebas de integración reserva → inferencia → ancla → huella

**Target Platform**: Navegador moderno (escritorio y móvil); servicios
locales en macOS/Linux para demo

**Project Type**: Web application (UI + BFF) con módulos hermanos de
inferencia y contratos

**Performance Goals**: Sugerencia de reconocimiento en < 10 s (p95
inferencia < 8 s); declarar + confirmar una unidad en < 2 min

**Constraints**: Foto ≤ 8 MiB, JPEG/PNG/WebP; umbral de confianza 0.80;
on-chain sin foto, PII ni inferencia-como-hecho; UI no habla con el
modelo ni con la wallet; claves solo en entorno

**Scale/Scope**: Demo: 1 entidad, ≤ 20 donantes concurrentes, catálogo
≤ 40 tipos, 4 pantallas (solicitud, donar, reconocer, ficha)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Principio | Estado pre-research | Estado post-diseño |
|------|-----------|---------------------|--------------------|
| Evento de alta con id de activo, tipo, timestamp, actor y huella | I | Pass — `DonationRegistry` | Pass — ver `contracts/donation-registry.md` |
| On-chain = hecho; modelo = inferencia; confirmación humana | II | Pass — confirm + payload mínimo | Pass — `Inference` no viaja al ledger |
| Modelo id/versión/umbral; histórico no se reescribe | III | Pass — CLIP pin + umbral 0.80 | Pass — entidad `Inference` inmutable |
| Foto y PII fuera de la cadena; evidencia cifrada | IV | Pass — hash only + AES-GCM | Pass — `Evidence` off-chain |
| Tests primero; módulos contratos / inferencia / producto | V | Pass — 3 raíces + 3 runners | Pass — estructura abajo |
| Secretos fuera del repo; actor autenticado | Seguridad | Pass — env + sesión | Pass |
| Tres clases de dato (hecho / evidencia / inferencia) | Cumplimiento | Pass | Pass — data-model |
| UI no llama modelo ni wallet | Quality gates | Pass — BFF | Pass — OpenAPI solo vía `web/` |

Sin violaciones. Complexity Tracking no aplica.

## Project Structure

### Documentation (this feature)

```text
specs/001-object-onchain-registry/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── openapi.yaml
│   ├── donation-registry.md
│   └── inference.md
└── tasks.md              # /speckit-tasks — no creado aquí
```

### Source Code (repository root)

```text
web/
├── src/
│   ├── app/                 # pantallas: auth, solicitud, donar, reconocer, ficha
│   ├── server/              # BFF: auth, cupos, ancla, evidencia
│   └── domain/              # reglas de techo, reserva, huella
└── tests/
    ├── contract/
    ├── integration/
    └── unit/

inference/
├── src/
│   ├── classify.py
│   └── catalog.py
└── tests/

contracts/
├── src/
│   └── DonationRegistry.sol
└── test/
```

**Structure Decision**: Tres módulos exigidos por la constitución.
`web/` concentra UI y reglas de negocio (un solo deploy de producto).
`inference/` y `contracts/` no se importan desde componentes de UI.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
