# Contrato on-chain: DonationRegistry

Red de demo: EVM local (Anvil). Compilador: Solidity 0.8.26.

El contrato solo persiste el **hecho** de alta. MUST NOT recibir foto,
email, etiqueta de modelo, confianza ni kit.

## Evento

```text
event UnitRegistered(
  bytes32 indexed unitId,
  bytes32 indexed donationId,
  bytes32 indexed requestId,
  bytes32 evidenceHash,
  bytes32 actorHash,
  uint64  registeredAt
)
```

`eventType` es implícito: este evento = `unit_registered`.

## API

```text
function registerUnit(
  bytes32 unitId,
  bytes32 donationId,
  bytes32 requestId,
  bytes32 evidenceHash,
  bytes32 actorHash
) external

function getUnit(bytes32 unitId) external view returns (
  bytes32 donationId,
  bytes32 requestId,
  bytes32 evidenceHash,
  bytes32 actorHash,
  uint64  registeredAt,
  bool    exists
)
```

## Reglas

- Solo el relayer (address en constructor / `onlyRelayer`) puede
  llamar `registerUnit`. La clave del relayer vive en el entorno.
- `unitId` MUST ser único; un segundo alta del mismo id revierte.
- `evidenceHash` y `actorHash` son `bytes32` (sha256 / keccak256).
  MUST NOT ser texto en claro.
- No hay `update` ni `delete`. Una corrección futura sería otro
  evento (fuera de esta feature).
- `registeredAt = block.timestamp` en el momento del alta.

## Identificadores

Off-chain se usan UUID. On-chain se envían como
`keccak256(uuid_canonical_string)` para caber en `bytes32`.

## Verificación (FR-013, SC-004, SC-007)

1. Leer `getUnit(unitId)`.
2. Comparar `evidenceHash` con `sha256` de la evidencia retenida.
3. El registro público no incluye bytes de imagen (`publicRecordHasPhoto: false`).
