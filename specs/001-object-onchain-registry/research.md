# Research: Reconocimiento y registro de objetos

## 1. Superficie de producto

- Decision: Aplicación web (escritorio y móvil en navegador) con tres
  módulos de código: producto (`web/`), inferencia (`inference/`) y
  contratos (`contracts/`).
- Rationale: La spec exige web, no nativo. La constitución obliga a
  fronteras claras entre UI/negocio, modelo y ledger. Tres raíces
  cumplen el gate sin un cuarto proyecto.
- Alternatives considered: App nativa (fuera de alcance). Monolito
  único (acoplaría UI a modelo o wallet). API + front + inferencia +
  contratos (cuatro proyectos; complejidad no justificada).

## 2. Lenguaje y runtime

- Decision: TypeScript 5.6 sobre Node.js 22 en `web/`. Python 3.12 en
  `inference/`. Solidity 0.8.26 en `contracts/`.
- Rationale: TypeScript cubre UI y reglas de cupo con un solo lenguaje
  de producto. Python es el entorno natural para CLIP. Solidity es el
  estándar para el evento de alta en una EVM local.
- Alternatives considered: Python fullstack (FastAPI + HTMX) — peor
  UX de cámara. Rust/Go — más lento de iterar en hackathon.

## 3. Framework de producto

- Decision: Next.js 15 (App Router) como UI y BFF. Las rutas de
  servidor son el único cliente del clasificador y del ancla. La UI
  no llama al modelo ni a la wallet.
- Rationale: Un solo proceso de producto reduce ops. El BFF satisface
  el gate de “no atajar UI → modelo / UI → wallet”.
- Alternatives considered: Vite + API Express (dos deploys). Remix
  (equivalente; menos ejemplos de cámara).

## 4. Almacenamiento operativo

- Decision: PostgreSQL 16 para solicitudes, donaciones, reservas y
  unidades. Transacción `SERIALIZABLE` o `SELECT … FOR UPDATE` sobre
  la fila de techo al declarar.
- Rationale: FR-027 exige que dos donantes no reserven por encima del
  techo. SQLite no da el aislamiento concurrente con la misma
  claridad. PostgreSQL es el default correcto.
- Alternatives considered: SQLite (demo de un usuario). Redis-only
  (pierde consulta de fichas). Ledger como única fuente (caro, lento
  y filtraría más datos).

## 5. Evidencia fotográfica

- Decision: Archivos fuera del directorio público, nombre =
  `sha256(bytes)` hex, acceso solo por endpoint autenticado. Cifrado
  en reposo con clave de entorno (AES-256-GCM). MIME permitido:
  `image/jpeg`, `image/png`, `image/webp`. Tamaño máximo: 8 MiB.
- Rationale: Constitución IV y FR-006/009. El hash de contenido es
  la huella que viaja on-chain. Servir estático rompería el control
  de acceso.
- Alternatives considered: S3/MinIO (correcto a escala; extra para
  hackathon). IPFS (la foto no debe ser pública).

## 6. Cadena y anclaje

- Decision: EVM local (Anvil / Foundry). Contrato
  `DonationRegistry` que solo emite y guarda
  `unitId`, `donationId`, `requestId`, `eventType`, `evidenceHash`,
  `actorHash`, `registeredAt`. Relayer de aplicación firma con clave
  de entorno; el actor humano se representa como `keccak256(actorId)`.
- Rationale: Hackathon no puede depender de una testnet inestable.
  El payload mínimo cumple I y IV. La clave nunca vive en el repo.
- Alternatives considered: Testnet pública (gas, flakiness).
  Hyperledger Fabric (más ops). Anclar solo un hash diario (perdería
  la unidad). Mock sin cadena (viola I).

## 7. Reconocimiento de imagen

- Decision: CLIP `openai/clip-vit-base-patch32` (versión fijada) en
  zero-shot contra un catálogo cerrado de tipos de donación, más la
  clase `invalido`. El servicio de inferencia devuelve
  `{ productType, kit, confidence, modelId, modelVersion }`. Umbral
  por defecto 0.80. Si el top label es `invalido` o la confianza
  queda bajo umbral, no hay sugerencia usable / se exige revisión.
- Rationale: No hay dataset propio. Un catálogo cerrado convierte
  “objetos de la vida real” en tipos donables y mapea cada tipo a
  kit de aseo, kit de alimentación o inválido (FR-019). La versión
  del checkpoint se registra en cada inferencia (FR-018, III).
- Alternatives considered: API cloud de visión (versión opaca, PII
  sale del perímetro). YOLO genérico (clases COCO, no “lentejas”).
  Entrenar un clasificador (fuera de tiempo).

## 8. Catálogo de tipos

- Decision: Tabla `product_types` semilla con tipos de alimentación
  (lentejas, arroz, atún, aceite, avena, leche, pasta, frijoles) y
  aseo (jabón, pasta dental, champú, toallas húmedas, papel
  higiénico, cepillo dental). Cada fila tiene `kit` y prompts CLIP
  en es/en. Tipos nuevos = migración de semilla, no prompt libre.
- Rationale: El donante declara un tipo del catálogo. El modelo solo
  puede proponer tipos del mismo catálogo o `invalido`.
- Alternatives considered: Taxonomía abierta (rompe techos y cupos).
  Un solo label por kit (pierde “2 lentejas”).

## 9. Autenticación

- Decision: Sesión por cookie httpOnly (NextAuth credentials o
  equivalente mínimo) con roles `donor` y `entity`. Usuarios semilla
  en desarrollo. Alta de cuentas fuera de alcance.
- Rationale: La spec asume autenticación existente. Dos roles cubren
  las historias. Sin actor no hay escritura (FR-016).
- Alternatives considered: Wallet-only login (excluye a donantes no
  cripto). OAuth social (alcance extra).

## 10. Pruebas

- Decision: Vitest (unidad y contrato HTTP de `web/`). Pytest
  (contrato de inferencia). Forge (contrato on-chain). Pruebas de
  integración que crucen reserva → inferencia → ancla → verificación
  de huella, con Anvil y PostgreSQL de test.
- Rationale: Gate V: tests primero en anclaje, hashes, I/O del
  modelo, umbral y evidencia vs. inferencia.
- Alternatives considered: Solo e2e manual (no auditable). Un solo
  runner (no encaja con Solidity/Python).

## 11. Rendimiento y escala

- Decision: Inferencia p95 < 8 s en CPU de demo (meta de usuario:
  resultado en < 10 s). Flujo declarar + una unidad < 2 min. Escala
  de demo: 1 entidad, ≤ 20 donantes concurrentes, catálogo ≤ 40
  tipos, fotos ≤ 8 MiB.
- Rationale: Copia los SC-001/002 sin exigir GPU. Si CLIP en CPU
  se pasa de 8 s, se cachea el modelo en memoria y se limita a un
  worker.
- Alternatives considered: GPU obligatoria (no portable). Cola async
  (complica el flujo de 10 s).
