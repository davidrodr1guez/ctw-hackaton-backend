<!--
Sync Impact Report
- Version change: (unratified template) → 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] → I. Trazabilidad Inmutable
  - [PRINCIPLE_2_NAME] → II. Evidencia vs. Inferencia
  - [PRINCIPLE_3_NAME] → III. IA Versionada y Auditada
  - [PRINCIPLE_4_NAME] → IV. Privacidad y Minimización de Datos
  - [PRINCIPLE_5_NAME] → V. Contratos y Pruebas Primero
- Added sections:
  - Seguridad, Datos y Cumplimiento
  - Flujo de Desarrollo y Quality Gates
- Removed sections: none (template heading hierarchy preserved)
- Follow-up TODOs: none
-->

# CTW Constitution

## Core Principles

### I. Trazabilidad Inmutable (NON-NEGOTIABLE)

Todo evento de negocio que acredite origen, custodia, transformación o
transferencia de un activo MUST quedar anclado en blockchain. El registro
on-chain MUST incluir, como mínimo: identificador del activo, tipo de evento,
marca temporal, actor responsable y hash de la evidencia asociada.

Los datos operativos MAY residir off-chain, pero MUST anclarse mediante hash
criptográfico. Un registro histórico MUST NOT mutarse en silencio: toda
corrección MUST emitirse como un nuevo evento que referencie el registro
original y deje constancia del motivo.

Rationale: la promesa del producto es trazabilidad verificable. Si el historial
puede reescribirse sin rastro, blockchain no aporta garantía.

### II. Evidencia vs. Inferencia

La cadena de bloques MUST almacenar hechos y evidencias, nunca predicciones.
Los modelos de reconocimiento de fotos, análisis y recomendación MUST producir
inferencias etiquetadas como tales, con nivel de confianza y referencia al
modelo que las generó.

Una inferencia MUST NOT convertirse en hecho on-chain sin una acción humana
explícita o una regla de negocio versionada y auditable. Toda recomendación
MUST citar los datos, eventos y evidencias que la sustentan.

Rationale: mezclar lo observado con lo inferido corrompe la trazabilidad y
hace imposible auditar por qué el sistema tomó una decisión.

### III. IA Versionada y Auditada

Cada modelo de reconocimiento de fotos, análisis o recomendación MUST tener
identificador, versión, fecha de despliegue, métricas de evaluación y umbral
mínimo de calidad documentado. Las entradas (fotos, features, contexto) y
salidas (etiquetas, scores, recomendaciones) MUST ser registrables para
auditoría, sin persistir más datos de los necesarios.

Un cambio de modelo MUST NOT reescribir inferencias históricas. Las
predicciones previas MUST permanecer ligadas a la versión que las produjo.
Si la confianza de un reconocimiento está por debajo del umbral, el sistema
MUST exigir revisión humana antes de usarlo como evidencia de trazabilidad.

Rationale: sin versionado y umbrales, un modelo opaco puede alterar el
significado de la cadena de custodia sin que nadie pueda explicarlo.

### IV. Privacidad y Minimización de Datos

Fotos, datos personales e información comercial sensible MUST NOT escribirse
en claro en blockchain. On-chain MUST limitarse a identificadores no
reversibles, hashes y metadatos mínimos de trazabilidad.

Los modelos MUST recibir solo las features necesarias para la tarea. El
almacenamiento de imágenes MUST ser de acceso controlado, cifrado en
reposo y con retención definida. Un usuario o actor MUST poder saber qué
datos propios se usaron para una inferencia o un ancla de trazabilidad.

Rationale: blockchain es pública o ampliamente replicada; la IA amplifica
el riesgo de filtrar contexto. Minimizar datos es el único diseño seguro.

### V. Contratos y Pruebas Primero

Ningún contrato inteligente, endpoint de anclaje, pipeline de inferencia o
API de recomendaciones MAY fusionarse sin pruebas que fallen primero y luego
pasen. MUST existir cobertura para: reglas de eventos on-chain, anclaje de
hashes, contratos de entrada/salida de modelos, umbrales de confianza y
separación evidencia/inferencia.

Los cambios de schema compartido, ABI o contrato de modelo MUST incluir
pruebas de integración entre capa de datos, IA y blockchain. La complejidad
adicional MUST justificarse frente a una alternativa más simple.

Rationale: en un sistema que combina ledger e IA, un defecto no detectado
puede certificar un hecho falso o recomendar una acción sobre datos
incorrectos.

## Seguridad, Datos y Cumplimiento

Las claves, wallets y secretos de firma MUST vivir fuera del código y del
repositorio. Toda escritura on-chain MUST autenticar al actor y registrar
su identidad de forma no repudiable a nivel de aplicación.

El reconocimiento de fotos MUST validar tipo, tamaño y procedencia del
archivo antes de inferir. El sistema MUST rechazar imágenes que no
cumplan política de entrada. Las recomendaciones MUST ser determinísticamente
reproducibles para la misma versión de modelo, los mismos datos de entrada
y la misma semilla documentada cuando aplique.

El producto MUST distinguir tres clases de dato:

1. Hecho anclado: evento de trazabilidad verificable on-chain.
2. Evidencia off-chain: foto u objeto cuyo hash está anclado.
3. Inferencia: salida de un modelo, nunca equivalente a (1) por sí sola.

Cualquier requisito legal de retención, consentimiento o derecho de
supresión MUST resolverse sobre la evidencia off-chain y los identificadores
de aplicación. El ledger MUST permanecer íntegro; la supresión MUST
desvincular el acceso a la evidencia, no reescribir el historial.

## Flujo de Desarrollo y Quality Gates

Toda feature MUST especificarse antes de implementarse (`spec` → `plan` →
`tasks`). Un cambio que toque eventos de trazabilidad, contratos
inteligentes o contratos de modelo MUST documentar impacto en I–V.

Quality gates obligatorios antes de merge:

- Pruebas unitarias e integración de la superficie afectada en verde.
- Revisión de que ningún dato sensible se propone para escritura on-chain.
- Revisión de que ninguna inferencia se persiste como hecho sin
  verificación.
- Versionado explícito si cambia un modelo, un ABI o un schema de evento.

El código de contratos, el código de inferencia y el código de producto
MUST permanecer en módulos con fronteras claras. Un atajo que acoplé la
UI directamente a un modelo o a una wallet MUST rechazarse en review.

## Governance

Esta constitución prevalece sobre convenciones de equipo, tickets y
preferencias de implementación. Un PR, spec o plan que la contradiga MUST
rechazarse o MUST proponer una enmienda antes de continuar.

Enmiendas:

1. Documentar el principio o sección afectado y el motivo.
2. Indicar el tipo de bump: MAJOR si se elimina o redefine un principio;
   MINOR si se añade o se expande materialmente una sección; PATCH si
   solo se aclara redacción.
3. Actualizar `Last Amended` a la fecha ISO del cambio.
4. Incluir un Sync Impact Report en el propio archivo.

Cumplimiento: cada review MUST comprobar los principios I–V. Las
excepciones temporales MUST tener dueño, fecha de caducidad y plan de
cierre. La guía operativa de features vive en los artefactos Spec Kit
(`spec.md`, `plan.md`, `tasks.md`); este documento no se usa como
especificación de producto.

**Version**: 1.0.0 | **Ratified**: 2026-08-15 | **Last Amended**: 2026-08-15
