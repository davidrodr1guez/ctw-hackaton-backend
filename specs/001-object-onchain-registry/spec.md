# Feature Specification: Reconocimiento y registro de objetos

**Feature Branch**: `001-object-onchain-registry`

**Created**: 2026-08-15

**Status**: Draft

**Input**: User description: "Bueno, la primera feature que va a tener la aplicación es el reconocimiento de objetos de la vida real mediante modelos de reconocimiento de imagen y el registro on-chain de los mismos objetos reconocidos."

## Clarifications

### Session 2026-08-15

- Q: ¿Se puede registrar dos veces el mismo tipo de producto? → A: Sí, hasta agotar el cupo previsto. Cada alta de llegada descuenta una unidad de ese tipo; si el cupo restante es 0, no se admite otra alta.
- Q: ¿Qué debe reconocer el modelo y cuándo se invalida? → A: Identificar el tipo de producto donado y clasificarlo en una categoría de ayuda (alimentación, aseo, ropa, bebé o abrigo). Si no entra en ninguna, se invalida y no se registra.

### Session 2026-08-16

- Q: ¿Quién define el cupo de cada producto? → A: La entidad solicitante publica una necesidad por categoría (kits y máximo de cada producto por kit). Eso fija el techo. No hay cupo suelto cargado a mano.
- Q: ¿La persona reserva cupo antes de llevar la donación? → A: No. Ve lo que están pidiendo, lo lleva al centro de acopio y el cupo se resta apenas se registra cada unidad. No hay reserva previa ni cantidad declarada.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Reconocer un producto de donación y su kit (Priority: P1)

Con una llegada abierta en el centro de acopio, se toma o adjunta una
foto de una unidad. El sistema valida la imagen y muestra una sugerencia:
tipo de producto, categoría (alimentación, aseo, ropa, bebé o abrigo) y
confianza. La sugerencia se presenta como inferencia, no como hecho. Si
el producto no entra en ninguna categoría, se invalida y no se registra.

**Why this priority**: Sin clasificar el producto no se puede saber si
llena un kit de ayuda. Esta historia entrega valor por sí sola: la
persona ve si la donación sirve y a qué kit pertenece.

**Independent Test**: Se puede probar enviando fotos de productos de
aseo, de alimentación y de ítems ajenos, y comprobando que aparece
tipo + kit como inferencia, o bien invalidación sin opción de registrar.

**Acceptance Scenarios**:

1. **Given** un donante con una donación abierta de paquetes de
   lentejas, **When** envía una foto válida de un paquete de lentejas,
   **Then** ve en menos de 10 segundos una sugerencia con tipo, kit
   alimentación, confianza y aviso de que es una inferencia.
2. **Given** un donante con una donación abierta, **When** envía un
   archivo que no cumple la política de imagen (tipo, tamaño o
   procedencia), **Then** el sistema rechaza el envío, no genera
   inferencia y explica qué corregir.
3. **Given** una llegada abierta, **When**
   la foto es de algo que no es alimentación, aseo, ropa, bebé ni abrigo,
   **Then** el sistema marca el producto como inválido y no llena
   una unidad.
4. **Given** una llegada abierta contra un pedido de lentejas, **When**
   la foto es de un tipo pedido en otra solicitud (p. ej. jabón), **Then**
   no se registra en ese pedido.
5. **Given** una foto válida donde el modelo no identifica un tipo
   usable, **When** termina el reconocimiento, **Then** el donante ve
   que no hay sugerencia útil y no puede confirmar esa unidad.

---

### User Story 2 - Publicar la necesidad de kits (Priority: P2)

Una entidad solicitante (p. ej. Cruz Roja) publica una solicitud: cuántos
kits necesita en una categoría (alimentación, aseo, ropa, bebé o abrigo)
y, para cada kit, el máximo de cada tipo de producto. Eso fija el techo
que las llegadas registradas no pueden superar.

**Why this priority**: Sin la solicitud no existe el límite de “ya no
dejen donar”. Es independiente del reconocimiento: se puede publicar
una necesidad y comprobar el techo antes de fotografiar nada.

**Independent Test**: Se puede probar publicando una solicitud con
cantidad de kits y máximos por producto, y verificando el techo
resultante y que una donación que lo exceda se rechaza.

**Acceptance Scenarios**:

1. **Given** una entidad autenticada, **When** publica “10 kits de
   alimentación, máximo 10 paquetes de lentejas por kit”, **Then** el
   techo de lentejas queda en 100 unidades y las donaciones pueden
   empezar a llenarlo.
2. **Given** una solicitud vigente, **When** una llegada haría registrar
   por encima del techo restante de un tipo, **Then** el sistema rechaza
   esa alta e informa que se alcanzó el límite.
3. **Given** una solicitud vigente con techo aún disponible, **When**
   se registra una unidad de un tipo pedido, **Then** el restante baja
   en 1.

---

### User Story 3 - Llevar al centro y registrar contra el techo (Priority: P2)

El donante ve lo que la entidad está pidiendo y lleva los productos al
centro de acopio. No reserva cupo ni declara una cantidad de antemano.
En el centro se abre una llegada, se fotografía cada unidad y, al
confirmar el registro, se descuenta 1 del techo de ese tipo. Si el
restante ya es 0, no se admite otra alta de ese producto.

**Why this priority**: Es la promesa de trazabilidad. Sin foto por
unidad se podría certificar cantidad sin evidencia; sin techo se
donaría de más. La reserva previa no refleja cómo llega la ayuda.

**Independent Test**: Se puede probar abrir dos llegadas sin que baje
el restante; registrar 2 lentejas con techo 2 y ver que la tercera se
bloquea al confirmar; cancelar una llegada abierta y ver que el techo
no cambia.

**Acceptance Scenarios**:

1. **Given** una solicitud con techo restante ≥ 2, **When** el donante
   abre una llegada en el centro, **Then** la llegada queda abierta, el
   techo no se mueve y aún no hay objetos registrados.
2. **Given** esa llegada abierta, **When** se confirman 2 fotos válidas
   de un tipo pedido, **Then** quedan 2 objetos registrados, 2 eventos
   anclados y el restante de ese tipo baja en 2.
3. **Given** un tipo cuyo restante es 0, **When** se intenta registrar
   otra unidad de ese tipo, **Then** el sistema rechaza el alta y no
   ancla evento.
4. **Given** una solicitud cuyo techo restante de un tipo es 0,
   **When** alguien abre una llegada, **Then** se permite abrirla (no
   hay reserva) y el bloqueo ocurre al intentar registrar ese tipo.
5. **Given** una sugerencia válida con confianza inferior al umbral,
   **When** se intenta registrar sin revisar, **Then** el sistema exige
   confirmar, corregir o descartar.
6. **Given** una sugerencia de un tipo que no está en ese pedido,
   **When** se confirma, **Then** no se registra y el techo no cambia.
7. **Given** una sugerencia visible, **When** se descarta, **Then** no
   se crea objeto, no se ancla evento y el techo no se mueve.
8. **Given** una confirmación válida, **When** se ancla el evento,
   **Then** el registro público contiene solo identificadores no
   reversibles, tipo de evento, marca temporal, actor y huella de la
   evidencia; nunca la foto ni datos personales.

---

### User Story 4 - Consultar y verificar un producto registrado (Priority: P3)

El donante o la entidad abre un producto ya registrado y ve su ficha:
tipo confirmado, kit, donación de origen, solicitud que llena, cuándo
se registró, quién donó, estado de la evidencia y si el ancla es
verificable.

**Why this priority**: Cierra el ciclo de confianza. Registrar sin poder
consultar deja la donación opaca.

**Independent Test**: Se puede probar con al menos un producto ya
registrado: abrir la ficha, ver hecho, kit, donación e inferencia por
separado y comprobar que la huella publicada coincide con la evidencia.

**Acceptance Scenarios**:

1. **Given** al menos un producto registrado, **When** se abre la
   ficha, **Then** se ve identificador, tipo, kit, donación, solicitud,
   fecha, actor, estado del ancla y la inferencia original separada del
   hecho.
2. **Given** la ficha de un producto, **When** se solicita verificar el
   ancla, **Then** el sistema indica si el evento existe y si la huella
   publicada coincide con la evidencia retenida.
3. **Given** la ficha de un producto, **When** se pregunta qué datos se
   usaron, **Then** se ve la foto (evidencia) y la inferencia (tipo,
   kit, versión y confianza), sin exponer secretos de firma ni la foto
   en el registro público.

---

### Edge Cases

- Foto corrupta, vacía o con formato aparente válido pero ilegible: se
  rechaza antes de reconocer.
- Varios productos nítidos en la misma foto: el sistema propone el
  producto principal (mayor confianza) y permite descartar para repetir
  la captura.
- Producto reconocido que no mapea a alimentación, aseo, ropa, bebé ni
  abrigo: se invalida y no se registra.
- El donante intenta registrar un tipo que no está en ese pedido: se
  rechaza y el techo no cambia.
- Un tipo con restante 0: se puede fotografiar, pero el alta se rechaza.
- Solicitud con techo de lentejas agotado: se puede abrir llegada; el
  registro de lentejas se rechaza.
- El donante abre una llegada y solo fotografía 1 unidad: el techo solo
  baja por esa unidad registrada; no hay cupo reservado pendiente.
- El donante cancela una llegada abierta: no se libera nada (nunca se
  reservó); las ya ancladas no se borran.
- Dos donantes llevan el mismo tipo: ambas llegadas son válidas; el
  techo se consume al registrar, primero en llegar al ancla gana si
  queda 1.
- Misma foto (misma huella) presentada como otra unidad: se avisa y no
  cuenta como otra unidad; no descuenta cupos otra vez.
- El reconocimiento termina pero el anclaje falla: no hay producto
  registrado ni descuento de cupos hasta que el evento quede anclado.
- El donante pierde la sesión entre la sugerencia y la confirmación:
  debe autenticarse de nuevo; no hay alta sin actor responsable.
- Un modelo nuevo sustituye al anterior: las inferencias ya guardadas
  siguen ligadas a la versión que las produjo; no se reescriben.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Los donantes autenticados MUST poder enviar una foto de
  una unidad, capturada en el momento o adjunta, si tienen una llegada
  abierta en el centro de acopio.
- **FR-002**: El sistema MUST validar tipo, tamaño y procedencia de la
  imagen según la política de entrada, y MUST rechazar envíos no
  conformes sin generar inferencia.
- **FR-003**: El sistema MUST devolver el reconocimiento como inferencia:
  tipo de producto propuesto, categoría propuesta (alimentación, aseo,
  ropa, bebé, abrigo, o inválido), nivel de confianza, identificador y
  versión del modelo. MUST NOT presentarlo como hecho.
- **FR-004**: El sistema MUST impedir el registro de trazabilidad si no
  hay una acción humana explícita de confirmación o corrección a un tipo
  permitido.
- **FR-005**: Si la confianza está por debajo del umbral de calidad, el
  sistema MUST exigir revisión humana (confirmar, corregir a un tipo
  permitido o descartar) antes de permitir el registro.
- **FR-006**: Tras confirmar, el sistema MUST conservar la foto como
  evidencia fuera del registro público, con acceso controlado y sin
  escribirla en claro en el ancla de trazabilidad.
- **FR-007**: El sistema MUST calcular una huella de la evidencia a
  partir de la foto confirmada y usarla en el evento de alta.
- **FR-008**: El evento de alta MUST incluir, como mínimo: identificador
  del objeto, tipo de evento, marca temporal, actor responsable y huella
  de la evidencia.
- **FR-009**: El registro público MUST limitarse a identificadores no
  reversibles, huellas y metadatos mínimos de trazabilidad. MUST NOT
  incluir la foto, datos personales ni la inferencia presentada como
  hecho.
- **FR-010**: El hecho registrado MUST ser que un actor donó y registró
  una unidad de un tipo confirmado, asignada a una categoría de ayuda,
  ligada a una llegada y a una solicitud, en un momento
  dado, con una evidencia concreta. La sugerencia del modelo MUST quedar
  como inferencia y MUST NOT sustituir al hecho.
- **FR-011**: Un cambio de modelo MUST NOT alterar inferencias ni altas
  históricas. Cada inferencia MUST permanecer ligada a la versión que la
  produjo.
- **FR-012**: Donantes y entidades MUST poder consultar los productos
  registrados y distinguir en la ficha el hecho anclado, el kit, la
  donación, la solicitud, la evidencia y la inferencia.
- **FR-013**: Los actores MUST poder verificar que el evento de alta
  existe y que la huella publicada corresponde a la evidencia retenida.
- **FR-014**: El donante MUST poder ver qué datos propios (foto e
  inferencia) sustentaron un alta.
- **FR-015**: Si el anclaje falla después de confirmar, el sistema MUST
  NO marcar el producto como registrado, MUST NOT descontar cupos y MUST
  informar para reintentar o cancelar.
- **FR-016**: Toda escritura en el registro de trazabilidad MUST
  autenticar al actor. Sin actor responsable no hay donación ni alta.
- **FR-017**: Un alta ya anclada MUST NOT mutarse. Cualquier corrección
  posterior MUST ser un evento nuevo que referencie el original (fuera de
  alcance de esta feature más allá de no permitir edición silenciosa).
- **FR-018**: El sistema MUST registrar la versión del modelo y el umbral
  vigentes en el momento de cada inferencia.
- **FR-019**: El sistema MUST clasificar cada producto reconocido en
  exactamente una de: alimentación, aseo, ropa, bebé, abrigo o inválido.
- **FR-020**: Si el resultado es inválido o el tipo no está en el pedido
  de esa llegada, el sistema MUST bloquear el alta y MUST NOT alterar
  cupos.
- **FR-021**: Una entidad solicitante autenticada MUST poder publicar
  una solicitud con: categoría (alimentación, aseo, ropa, bebé o
  abrigo), cantidad de kits y máximo de cada tipo de producto por kit.
- **FR-022**: El techo de un tipo de producto en una solicitud MUST ser
  cantidad de kits × máximo de ese tipo por kit. El techo restante MUST
  descontar solo unidades ya registradas (ancladas).
- **FR-023**: El donante MUST poder ver lo pedido y abrir una llegada
  en el centro sin declarar cantidad ni reservar cupo. MUST NOT usarse
  una sola foto para representar N unidades.
- **FR-024**: Abrir una llegada MUST NOT rechazarse por techo agotado.
  El límite se aplica al registrar.
- **FR-025**: Cada alta confirmada y anclada MUST descontar una unidad
  del techo de ese tipo en la solicitud.
- **FR-026**: Si el restante de ese tipo es 0, el sistema MUST rechazar
  el alta y MUST NOT anclar evento.
- **FR-027**: El sistema MUST permitir varias llegadas del mismo tipo
  en paralelo; el techo se consume al registrar, no al abrir la llegada.
- **FR-028**: El tipo confirmado de cada foto MUST existir en el pedido
  de esa solicitud. Otro tipo pedido en otra solicitud exige otra
  llegada contra ese pedido.
- **FR-029**: Si el donante cancela una llegada abierta, el sistema
  MUST NOT alterar el techo (nunca hubo reserva) y MUST NOT borrar las
  unidades ya ancladas.

### Key Entities

- **Entidad solicitante**: Organización que pide kits (p. ej. Cruz
  Roja). Publica la solicitud y consulta lo recibido.
- **Donante**: Persona autenticada que dona productos, fotografía,
  revisa la sugerencia y confirma o descarta cada unidad.
- **Solicitud de kits**: Pedido vigente de la entidad: tipo de kit,
  cantidad de kits y máximos por tipo de producto. Define el techo.
- **Techo de producto**: Límite de la solicitud para un tipo
  (kits × máximo por kit). El restante descuenta lo ya registrado.
  En 0 impide nuevas altas de ese tipo.
- **Llegada / donación**: Visita al centro de acopio contra un pedido.
  No reserva cupo ni declara cantidad. Cada foto confirmada registra
  una unidad.
- **Producto de donación**: Ítem fotografiado. Se identifica por tipo
  (p. ej. paquete de lentejas).
- **Kit / categoría**: Agrupación permitida: alimentación, aseo, ropa,
  bebé o abrigo. Fuera de esas, el producto es inválido.
- **Foto / Evidencia**: Imagen del producto. Acceso controlado. Nunca
  en claro en el registro público.
- **Inferencia de reconocimiento**: Sugerencia del modelo (tipo, kit,
  confianza, versión). No es un hecho de trazabilidad.
- **Objeto registrado**: Unidad donada dada de alta tras confirmación.
  Tiene identificador, tipo, kit, donación, solicitud y evento de alta.
- **Evento de alta**: Hecho anclado e inmutable: objeto, tipo de
  evento, momento, actor y huella de la evidencia.
- **Modelo de reconocimiento**: Artefacto versionado que propone tipo
  y kit a partir de fotos, con umbral de calidad publicado.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un donante ve el pedido, fotografía en el centro, revisa la
  sugerencia y confirma el alta en menos de 2 minutos cuando hay techo
  disponible.
- **SC-002**: El 95% de las fotos válidas muestra una sugerencia de tipo
  y kit, una invalidación explícita, o la ausencia de sugerencia útil,
  en menos de 10 segundos.
- **SC-003**: El 90% de los donantes de primera vez completa el alta
  de una unidad válida con cupos disponibles en el primer intento.
- **SC-004**: El 100% de los productos presentados como registrados
  tiene un evento de alta verificable cuya huella coincide con la
  evidencia retenida.
- **SC-005**: El 100% de los eventos de alta carece de foto en claro y
  de datos personales en el registro público.
- **SC-006**: El 100% de las altas cuya sugerencia estaba bajo el umbral
  tiene registrada una acción humana de revisión previa.
- **SC-007**: Un tercero que posee la misma foto puede comprobar, sin
  ver el contenido publicado de la imagen, que la huella del evento
  corresponde a esa evidencia.
- **SC-008**: El 100% de los productos registrados queda clasificado
  en alimentación, aseo, ropa, bebé o abrigo; ninguno inválido aparece
  como registrado.
- **SC-009**: El 100% de los intentos de alta por encima del techo
  restante se rechazan y no anclan evento.
- **SC-010**: El 100% de las llegadas abiertas no reduce el techo
  hasta que una unidad queda registrada.
- **SC-011**: El 100% de los productos registrados está ligado a una
  llegada abierta antes de la foto y a una solicitud de entidad.
- **SC-012**: El 100% de las fotos cuyo tipo no está en el pedido de
  esa solicitud se rechazan y no anclan evento.

## Assumptions

- El dominio es donaciones y ayudas (crisis o cotidianas), no un
  reconocedor genérico de cualquier objeto cotidiano ni identificación
  biométrica.
- Los kits válidos en esta feature son alimentación, aseo, ropa, bebé y
  abrigo. Cualquier otro tipo de producto se invalida.
- Hay un solo límite operativo: el techo de la solicitud (lo que pide la
  entidad). No existe cupo de donación ni reserva previa.
- El flujo es ver el pedido, llevarlo al centro y fotografiar cada
  unidad. Una foto no representa varias unidades.
- Una llegada cubre un pedido. El tipo de cada foto lo propone el modelo
  y debe existir en ese pedido.
- Abrir una llegada no reserva techo. Dos donantes pueden coincidir; el
  que registra primero consume el restante.
- El donante es quien ve el pedido; el registro ocurre en el centro de
  acopio al confirmar cada unidad.
- No se reidentifica un paquete físico ya registrado (“es el mismo de
  ayer”). Cada alta es una unidad distinta.
- Hay un único producto principal por foto. El registro en lote de
  varios ítems en una sola imagen queda fuera de alcance.
- Siempre se exige confirmación humana antes del alta, también cuando la
  confianza supera el umbral. El umbral solo endurece la revisión.
- El umbral de calidad por defecto es 80% de confianza. Producto puede
  ajustarlo; el valor vigente se registra con cada inferencia.
- Donantes y entidades ya pueden autenticarse. El diseño del alta de
  cuentas no forma parte de esta feature.
- La superficie inicial es una aplicación web usable en escritorio y
  móvil (cámara o adjunto). Aplicaciones nativas quedan fuera.
- Análisis de datos, recomendaciones y entrega al beneficiario quedan
  fuera; esta feature cubre publicar la necesidad, reconocer, clasificar
  en categoría, llevar al centro y registrar unidades contra el techo.
- La foto se retiene el tiempo necesario para verificar el ancla y
  auditar el alta; la supresión futura desvincula el acceso a la
  evidencia y no reescribe el registro inmutable.
