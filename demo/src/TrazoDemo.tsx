import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  ActionButton,
  Block,
  EvidenceFrame,
  MemberCard,
  NeedEntry,
  PageHead,
  ReadoutCard,
  RecordRow,
  StampCard,
  TickerStrip,
  TraceEntry,
  TraceList,
  Wordmark,
} from "../../web/src/ds";
import { Caption, CaptionSwap, Stage } from "./Caption";
import { DemoPhone } from "./DemoPhone";
import { Flash, Rise, Scan, Scene, Tap, count } from "./motion";

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

const TITLE = 140;
const NEEDS = 190;
const EVIDENCE = 380;
const CUPOS = 160;
const CUSTODY = 360;
const TRACE = 360;
const CLOSE = 210;
export const DURATION = TITLE + NEEDS + EVIDENCE + CUPOS + CUSTODY + TRACE + CLOSE;

const PHOTO = staticFile("lentejas.svg");

const TRACE_STEPS: Array<{
  step: string;
  title: string;
  place?: string;
  actor?: string;
  seal?: string;
}> = [
  { step: "01", title: "Necesidad publicada", place: "Cruz Roja · 10 kits" },
  { step: "02", title: "Llegada al centro", actor: "Sin reserva de cupo" },
  { step: "03", title: "Unidad fotografiada", seal: "0x8f…c4a" },
  { step: "04", title: "Confirmada por una persona", place: "El modelo leyó lentejas · 91%", actor: "Sugerencia, no hecho" },
  { step: "05", title: "Anclada en la cadena", place: "0x8f21…c4a" },
  { step: "06", title: "Cargada al transporte", place: "WGX-482 · Quibdó", actor: "Lote L-0442" },
  { step: "07", title: "Llegada al destino", place: "Quibdó, Chocó" },
  { step: "08", title: "Entregada", place: "Albergue San José", actor: "40 familias" },
];

function Title() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = ["Una foto.", "Un sello.", "Un trazo."];
  const body = spring({ fps, frame, delay: 28, config: { damping: 20, stiffness: 80 } });
  const mark = spring({ fps, frame, delay: 4, config: { damping: 16, stiffness: 70 } });
  const rule = interpolate(frame, [24, 56], [0, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Scene duration={TITLE}>
      <div className="demo-title">
        <p className="demo-caption__index" style={{ opacity: mark }}>
          Trazo · demo
        </p>
        <h1 className="demo-title__headline">
          {lines.map((line, i) => {
            const s = spring({
              fps,
              frame,
              delay: 8 + i * 9,
              config: { damping: 12, stiffness: 140, mass: 0.55 },
            });
            return (
              <span
                key={line}
                style={{
                  display: "block",
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [36, 0])}px) scale(${interpolate(s, [0, 1], [0.96, 1])})`,
                }}
              >
                {line}
              </span>
            );
          })}
        </h1>
        <span className="demo-caption__rule demo-caption__rule--lg" style={{ width: rule }} />
        <p
          className="demo-caption__body"
          style={{ maxWidth: 560, opacity: body, transform: `translateY(${interpolate(body, [0, 1], [16, 0])}px)` }}
        >
          La donación no cuenta cuando alguien dice que la lleva. Cuenta cuando el centro la registra, con prueba, y el lote llega hasta quien la recibe.
        </p>
      </div>
    </Scene>
  );
}

function Needs() {
  const frame = useCurrentFrame();
  const lentejas = interpolate(frame, [18, 48], [0, 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const arroz = interpolate(frame, [28, 70], [0, 41], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const missingL = count(frame, 100, 98, 18, 30);
  const missingA = count(frame, 100, 59, 28, 42);
  const press = interpolate(frame, [138, 146, 158], [1, 0.96, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Scene duration={NEEDS}>
      <Stage
        duration={NEEDS}
        caption={
          <Caption
            index="01 · Donante"
            title="Qué están pidiendo"
            body="Cruz Roja publica el techo. El donante lo ve, lo lleva al centro y no reserva cupo. El número solo baja al registrar."
          />
        }
        phone={
          <DemoPhone active="/solicitudes" shineAt={54} overlay={<Tap x="50%" y="29%" at={132} />}>
            <Rise>
              <PageHead title="Qué falta" reference="Centro de acopio" />
            </Rise>
            <Rise delay={6}>
              <Block title="Alimentación · 10 kits" footnote="Toca un producto para registrarlo en el centro.">
                <div style={{ transform: `scale(${press})`, transformOrigin: "top center" }}>
                  <NeedEntry
                    kit="Paquete de lentejas"
                    zone="Alimentación · máx. 10 por kit"
                    urgency="urgente"
                    coverage={lentejas}
                    detail={`Faltan ${missingL} unidades de 100`}
                    source="cruzroja@demo.local · hace 2 h"
                  />
                </div>
                <Rise delay={10} from={14}>
                  <NeedEntry
                    kit="Arroz"
                    zone="Alimentación · máx. 10 por kit"
                    urgency="media"
                    coverage={arroz}
                    detail={`Faltan ${missingA} unidades de 100`}
                    source="cruzroja@demo.local · hace 2 h"
                  />
                </Rise>
              </Block>
            </Rise>
            <Rise delay={18}>
              <TickerStrip>El cupo se descuenta al registrar, no al ver el pedido</TickerStrip>
            </Rise>
          </DemoPhone>
        }
      />
    </Scene>
  );
}

function Evidence() {
  const frame = useCurrentFrame();
  const snapped = frame >= 78;
  const analyzing = frame >= 86 && frame < 200;
  const readout = frame >= 188;
  const confirmed = frame >= 330;
  const phase = !snapped ? "empty" : analyzing ? "analyzing" : "captured";
  const confidence = count(frame, 12, 91, 200, 36);
  const earned = confirmed ? 1 : 0;
  const confirmPulse = readout
    ? interpolate(Math.sin(frame / 8), [-1, 1], [1, 1.045])
    : 1;

  return (
    <Scene duration={EVIDENCE}>
      <Stage
        duration={EVIDENCE}
        caption={
          <CaptionSwap
            beats={[
              {
                at: 0,
                index: "02 · En el centro",
                title: "Una foto por unidad",
                body: "En el acopio fotografían cada paquete. El modelo de visión mira los píxeles, no el nombre del archivo.",
              },
              {
                at: 78,
                index: "02 · En el centro",
                title: "El modelo lee",
                body: "CLIP mira la foto. Todavía no es un hecho: solo una lectura, con un porcentaje.",
              },
              {
                at: 188,
                index: "02 · En el centro",
                title: "Una persona confirma",
                body: "CLIP sugiere lentejas. El hecho nace cuando alguien confirma y se ancla la huella, no la foto.",
              },
            ]}
          />
        }
        phone={
          <DemoPhone
            active="/donaciones"
            shineAt={340}
            overlay={
              <>
                {!snapped && <Tap x="50%" y="58%" at={64} />}
                {readout && !confirmed && <Tap x="34%" y="68%" at={312} />}
                <Flash at={76} hold={16} />
                {confirmed && <Flash at={328} hold={14} />}
              </>
            }
          >
            <Rise>
              <PageHead title="Evidencia" reference="Alimentación" />
            </Rise>
            {(!readout || confirmed) && (
              <Rise delay={confirmed ? 330 : 4}>
                <StampCard
                  title={`${earned} unidades registradas en esta llegada`}
                  earned={earned}
                  total={8}
                />
              </Rise>
            )}
            <Rise delay={8}>
              <div className="demo-evidence">
                <EvidenceFrame
                  state={phase}
                  photoSrc={snapped ? PHOTO : undefined}
                  hint="Fotografía una unidad de lentejas, sola y completa dentro del marco."
                  caption={snapped ? "Unidad 1" : undefined}
                  statusLabel="Leyendo la foto"
                />
                <Scan active={analyzing} />
              </div>
            </Rise>
            {readout && (
              <Rise delay={188} from={28}>
                <div style={{ transform: `scale(${confirmed ? 1 : confirmPulse})`, transformOrigin: "center bottom" }}>
                  <ReadoutCard
                    label="Paquete de lentejas"
                    confidence={confidence}
                    items={["Alimentación", "Umbral del modelo 80%", "El modelo sugiere. Tú confirmas."]}
                    note="El modelo solo sugiere. El registro queda a tu nombre."
                    confirmLabel="Confirmar"
                    correctLabel="Corregir"
                  />
                </div>
              </Rise>
            )}
            {!readout && (
              <Rise delay={16}>
                <TickerStrip>La lectura del modelo no es un hecho · lo es tu confirmación</TickerStrip>
              </Rise>
            )}
          </DemoPhone>
        }
      />
    </Scene>
  );
}

function Registered() {
  const frame = useCurrentFrame();
  const coverage = interpolate(frame, [24, 70], [2, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const missing = count(frame, 98, 97, 24, 46);

  return (
    <Scene duration={CUPOS}>
      <Stage
        duration={CUPOS}
        caption={
          <Caption
            index="03 · Cupo"
            title="Ahora sí se descuenta"
            body="Quedan 97 de 100. Nadie reservó esas lentejas al salir de casa. El techo se movió cuando el sello quedó en la cadena."
          />
        }
        phone={
          <DemoPhone active="/solicitudes" shineAt={100}>
            <Rise>
              <PageHead title="Qué falta" reference="Centro de acopio" />
            </Rise>
            <Rise delay={6}>
              <Block title="Alimentación · 10 kits" footnote="El cupo baja cuando se registra una unidad.">
                <NeedEntry
                  kit="Paquete de lentejas"
                  zone="Alimentación · máx. 10 por kit"
                  urgency="urgente"
                  coverage={coverage}
                  detail={`Faltan ${missing} unidades de 100`}
                  source="cruzroja@demo.local · hace 2 h"
                />
              </Block>
            </Rise>
            <Rise delay={18} from={26}>
              <Block title="Unidad registrada" footnote="On-chain va la huella. La foto no se publica.">
                <RecordRow title="Paquete de lentejas" meta="Alimentación" status="Sellada" />
                <Rise delay={32} from={12}>
                  <RecordRow title="Sello on-chain" meta="0x8f21…c4a" status="0x8f…c4a" />
                </Rise>
              </Block>
            </Rise>
            <Rise delay={28}>
              <TickerStrip>Una unidad solo cuenta cuando alguien confirmó su foto</TickerStrip>
            </Rise>
          </DemoPhone>
        }
      />
    </Scene>
  );
}

function Custody() {
  const frame = useCurrentFrame();
  const phase: "acopio" | "carga" | "entrega" = frame < 130 ? "acopio" : frame < 260 ? "carga" : "entrega";

  const pane = (enterAt: number, exitAt: number | null, first = false) => {
    const enter = first
      ? 1
      : interpolate(frame, [enterAt, enterAt + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const exit =
      exitAt == null
        ? 1
        : interpolate(frame, [exitAt - 14, exitAt], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const x = first
      ? 0
      : interpolate(frame, [enterAt, enterAt + 14], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return { opacity: Math.min(enter, exit), transform: `translateX(${x}px)` };
  };

  return (
    <Scene duration={CUSTODY}>
      <Stage
        duration={CUSTODY}
        caption={
          <CaptionSwap
            beats={[
              {
                at: 0,
                index: "04 · Voluntario",
                title: "Sale lo que tiene prueba",
                body: "El voluntario arma el lote con unidades ya fotografiadas. Sin foto confirmada, no viaja.",
              },
              {
                at: 130,
                index: "04 · Voluntario",
                title: "Sellar la carga",
                body: "Foto del camión, placa, destino. Al sellar, el contenido no se toca. Un cambio exige lote nuevo.",
              },
              {
                at: 260,
                index: "04 · Voluntario",
                title: "Alguien recibe",
                body: "Punto de entrega y familias. El donante ve la foto, no el nombre de quien recibe.",
              },
            ]}
          />
        }
        phone={
          <DemoPhone
            role="volunteer"
            active={phase === "acopio" ? "/" : "/lotes"}
            shineAt={300}
            overlay={
              <>
                {phase === "acopio" && <Tap x="50%" y="74%" at={96} />}
                {phase === "carga" && <Tap x="50%" y="76%" at={220} />}
              </>
            }
          >
            <div className="demo-swap">
              <div className="demo-swap__pane" style={pane(0, 130, true)}>
                <Wordmark name="Trazo" descriptor="Cadena de custodia" />
                <MemberCard
                  tier="12"
                  caption="Listas para salir"
                  watermark="Trazo"
                  stats={[{ label: "Lotes", value: "1" }]}
                />
                <Block title="En el acopio, con prueba" footnote="Abrir un lote se lleva todo esto.">
                  <RecordRow index="01" title="Paquete de lentejas" meta="3 donantes" status="12" />
                  <RecordRow index="02" title="Jabón" meta="1 donante" status="4" />
                </Block>
                <ActionButton label="Abrir lote con lo que tiene prueba" />
                <TickerStrip>Sale del acopio · llega al destino · alguien recibe</TickerStrip>
              </div>
              <div className="demo-swap__pane" style={pane(116, 260)}>
                <PageHead title="Cargar lote" reference="L-0442" />
                <Block title="Contenido del lote" footnote="Solo viaja lo que ya tiene foto confirmada.">
                  <RecordRow index="01" title="Paquete de lentejas" meta="12 unidades · 3 donantes" status="Verificado" />
                  <RecordRow index="02" title="Jabón" meta="4 unidades · 1 donante" status="Verificado" />
                </Block>
                <Block title="Transporte">
                  <RecordRow title="Placa" meta="WGX-482" status="Listo" />
                  <RecordRow title="Destino" meta="Quibdó, Chocó" status="Listo" />
                </Block>
                <ActionButton label="Sellar carga y salir" />
                <TickerStrip>Al sellar, el lote queda cerrado</TickerStrip>
              </div>
              <div className="demo-swap__pane" style={pane(246, null)}>
                <PageHead title="Entrega final" reference="L-0442" />
                <Block title="Cadena cerrada" footnote="On-chain quedó la huella de las tres fotos, no las fotos.">
                  <RecordRow title="Albergue San José · Quibdó" meta="16 ago · 11:05" status="Entregado" />
                  <RecordRow title="40 familias atendidas" meta="Firma del receptor" status="Confirmado" />
                  <RecordRow title="Sello de entrega" meta="0x91ab…e02" status="Anclado" />
                </Block>
                <TickerStrip>El donante ve esta foto · los nombres no se publican</TickerStrip>
              </div>
            </div>
          </DemoPhone>
        }
      />
    </Scene>
  );
}

function Trace() {
  const frame = useCurrentFrame();
  const stepEvery = 28;
  const visible = Math.min(TRACE_STEPS.length, Math.max(0, Math.floor((frame - 18) / stepEvery) + 1));

  return (
    <Scene duration={TRACE}>
      <Stage
        duration={TRACE}
        caption={
          <Caption
            index="05 · Trazabilidad"
            title="Dónde va la donación"
            body="De la solicitud al albergue. Cada paso es un hecho anclado. La inferencia del modelo queda aparte, etiquetada como sugerencia."
          />
        }
        phone={
          <DemoPhone active="/donaciones" shineAt={330}>
            <Rise>
              <PageHead title="Dónde va la donación" reference="0x7c…91a" />
            </Rise>
            <Rise delay={8}>
              <Block footnote="La foto no se publica: on-chain solo va su huella.">
                <TraceList>
                  {TRACE_STEPS.map((step, i) => {
                    const appear = 18 + i * stepEvery;
                    const isLast = i === TRACE_STEPS.length - 1;
                    const state =
                      i === visible - 1 || (isLast && visible === TRACE_STEPS.length) ? "current" : "done";
                    return (
                      <Rise key={step.step} delay={appear} from={16} collapse>
                        <TraceEntry
                          step={step.step}
                          state={frame >= appear ? state : "pending"}
                          title={step.title}
                          place={step.place}
                          actor={step.actor}
                          seal={step.seal}
                        />
                      </Rise>
                    );
                  })}
                </TraceList>
              </Block>
            </Rise>
          </DemoPhone>
        }
      />
    </Scene>
  );
}

function Close() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ fps, frame, delay: 6, config: { damping: 14, stiffness: 110 } });
  const body = spring({ fps, frame, delay: 22, config: { damping: 20, stiffness: 80 } });
  const rule = interpolate(frame, [16, 48], [0, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Scene duration={CLOSE}>
      <div className="demo-title">
        <p className="demo-caption__index" style={{ opacity: s }}>
          Trazo
        </p>
        <h1
          className="demo-title__headline"
          style={{ opacity: s, transform: `translateY(${interpolate(s, [0, 1], [28, 0])}px)` }}
        >
          El rastro se puede comprobar.
        </h1>
        <span className="demo-caption__rule demo-caption__rule--lg" style={{ width: rule }} />
        <p
          className="demo-caption__body"
          style={{ maxWidth: 560, opacity: body, transform: `translateY(${interpolate(body, [0, 1], [14, 0])}px)` }}
        >
          Donante, centro y voluntario. Visión para clasificar. Cadena para anclar. La foto nunca sale en claro.
        </p>
      </div>
    </Scene>
  );
}

function Playhead() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const width = interpolate(frame, [0, durationInFrames - 1], [0, 100], { extrapolateRight: "clamp" });
  return <div className="demo-playhead" style={{ width: `${width}%` }} />;
}

export const TrazoDemo: React.FC = () => {
  let at = 0;
  const scenes = [
    { name: "Título", duration: TITLE, node: <Title /> },
    { name: "Qué falta", duration: NEEDS, node: <Needs /> },
    { name: "Evidencia", duration: EVIDENCE, node: <Evidence /> },
    { name: "Cupo", duration: CUPOS, node: <Registered /> },
    { name: "Custodia", duration: CUSTODY, node: <Custody /> },
    { name: "Trazo", duration: TRACE, node: <Trace /> },
    { name: "Cierre", duration: CLOSE, node: <Close /> },
  ];

  return (
    <AbsoluteFill style={{ background: "#0a0a0a" }}>
      {scenes.map((scene) => {
        const from = at;
        at += scene.duration;
        return (
          <Sequence key={scene.name} from={from} durationInFrames={scene.duration} name={scene.name}>
            {scene.node}
          </Sequence>
        );
      })}
      <Playhead />
    </AbsoluteFill>
  );
};
