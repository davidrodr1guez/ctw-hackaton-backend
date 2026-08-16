# Data Model: Reconocimiento y registro de objetos

## Enums

- **Role**: `donor` | `entity`
- **Kit**: `alimentacion` | `aseo` | `ropa` | `bebe` | `abrigo` | `invalido`
- **SolicitudStatus**: `open` | `closed`
- **DonationStatus**: `open` | `complete` | `cancelled`
- **UnitStatus**: `pending_anchor` | `registered` | `rejected`
- **InferenceOutcome**: `suggestion` | `low_confidence` | `invalid` | `unusable`

## Entities

### Actor

Persona autenticada. No se escribe en claro on-chain.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid | PK |
| email | string | único; solo off-chain |
| role | Role | `donor` o `entity` |
| password_hash | string | semilla de demo |
| created_at | datetime | |

### ProductType

Catálogo cerrado. El donante declara uno de estos códigos.

| Field | Type | Notes |
|-------|------|-------|
| code | string | PK, p. ej. `lentejas` |
| label | string | Nombre visible |
| kit | Kit | categoría de ayuda (nunca `invalido`) |
| clip_prompts | string[] | Textos zero-shot |
| active | bool | |

### RecognitionModel

Artefacto versionado. Inmutable una vez publicado.

| Field | Type | Notes |
|-------|------|-------|
| id | string | p. ej. `clip-vit-base-patch32` |
| version | string | pin del checkpoint |
| threshold | decimal | default 0.80 |
| deployed_at | datetime | |

### KitRequest (`Solicitud de kits`)

Pedido de una entidad.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid | PK |
| entity_id | uuid | FK Actor (role=entity) |
| kit | Kit | categoría de ayuda |
| kit_count | int | ≥ 1 |
| status | SolicitudStatus | |
| created_at | datetime | |

### RequestItem (`Techo de producto`)

Máximo por tipo dentro de una solicitud.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid | PK |
| request_id | uuid | FK KitRequest |
| product_type | string | FK ProductType.code; debe mapear al kit de la solicitud |
| max_per_kit | int | ≥ 1 |
| reserved_units | int | legado; no se usa para el restante |
| registered_units | int | ancladas; 0…ceiling |

**Ceiling** (calculado, no persistido como fuente):
`ceiling = kit_count * max_per_kit`

**Remaining**:
`remaining = ceiling - registered_units`

Reglas:

- Abrir una llegada no cambia `registered_units`.
- Al anclar una unidad: `registered_units += 1` si `registered_units < ceiling`.
- Al cancelar llegada: el techo no cambia.

### Donation

Llegada al centro de acopio contra un pedido. No declara cantidad.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid | PK |
| request_id | uuid | FK KitRequest |
| donor_id | uuid | FK Actor (role=donor) |
| registered_qty | int | unidades ancladas en esta llegada |
| status | DonationStatus | |
| created_at | datetime | |
| cancelled_at | datetime? | |

Reglas:

- Abrir la llegada no reserva techo.
- Cancelar solo si `open`; no borra unidades `registered`.

### Evidence

Foto off-chain.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid | PK |
| sha256 | char(64) | huella; única global |
| cipher_path | string | archivo cifrado |
| mime | string | jpeg/png/webp |
| byte_size | int | ≤ 8 MiB |
| created_at | datetime | |

Si `sha256` ya existe ligado a una unidad `registered`, una nueva
llegada con la misma huella se rechaza (no es otra unidad).

### Inference

Sugerencia del modelo. Nunca es el hecho.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid | PK |
| donation_id | uuid | FK Donation |
| evidence_id | uuid | FK Evidence |
| model_id | string | |
| model_version | string | |
| threshold | decimal | vigente al inferir |
| proposed_type | string? | null si unusable |
| proposed_kit | Kit | |
| confidence | decimal | 0…1 |
| outcome | InferenceOutcome | |
| created_at | datetime | |

Inmutable. Un cambio de modelo no actualiza filas previas.

### RegisteredUnit (`Objeto registrado`)

Unidad confirmada. El hecho vive aquí (off-chain) y en el ancla.

| Field | Type | Notes |
|-------|------|-------|
| id | uuid | PK; también `unitId` on-chain (bytes32 derivado) |
| donation_id | uuid | FK Donation |
| request_id | uuid | denormalizado |
| donor_id | uuid | actor responsable |
| product_type | string | MUST = Donation.product_type |
| kit | Kit | del ProductType; nunca `invalido` |
| evidence_id | uuid | FK Evidence |
| inference_id | uuid | FK Inference (auditoría) |
| human_action | string | `confirm` o `correct_same_type` |
| status | UnitStatus | |
| chain_tx | string? | hash de transacción |
| registered_at | datetime? | |

### AnchorEvent (`Evento de alta`)

Proyección local del hecho on-chain (para consulta). El ledger es la
fuente de verificación.

| Field | Type | Notes |
|-------|------|-------|
| unit_id | uuid | PK/FK |
| event_type | string | siempre `unit_registered` |
| evidence_hash | char(64) | = Evidence.sha256 |
| actor_hash | char(64) | keccak256(donor_id) |
| registered_at | datetime | |
| tx_hash | string | |
| log_index | int | |

## Relationships

```text
Actor 1──* KitRequest
KitRequest 1──* RequestItem
KitRequest 1──* Donation
Actor 1──* Donation
Donation 1──* Inference
Donation 1──* RegisteredUnit
Evidence 1──0..1 RegisteredUnit
Inference 1──0..1 RegisteredUnit
RegisteredUnit 1──0..1 AnchorEvent
```

## State transitions

### Donation

```text
(open visit against request) → open
open + cancel → cancelled
complete → (terminal; no se usa en este flujo)
cancelled → (terminal; unidades registered permanecen)
```

### RegisteredUnit

```text
(human confirm, type in request, remaining > 0) → pending_anchor
pending_anchor + tx ok → registered
pending_anchor + tx fail → (sigue pending_anchor; no incrementa registered_units)
```

`registered_qty` y el paso a `registered` ocurren solo tras ancla
exitosa (FR-015).

## Validation rules

1. Foto: MIME permitido, ≤ 8 MiB, decodificable; si no, 400 sin
   inferencia.
2. Inferencia `invalid` o `unusable` o tipo no pedido: no alta, no
   cambio de techo.
3. Confianza < umbral: exige `human_action` explícita; no auto-alta.
4. La corrección humana no puede registrar un tipo fuera del pedido.
5. Llegada y ancla exigen sesión con rol adecuado.
6. `KitRequest.kit` y `ProductType.kit` MUST coincidir en cada
   `RequestItem`.
