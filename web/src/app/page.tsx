"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MemberCard, StampCard, TickerStrip, TileButton, Wordmark } from "@/ds";
import { api, type Donation, type KitRequest } from "@/ui/api";
import { ArtBox, ArtList, Loading, Phone } from "@/ui/shell";
import { KIT_LABEL, faltan, plural } from "@/ui/format";
import { useMe } from "@/ui/useMe";
import { EntityPanel } from "@/ui/EntityPanel";

export default function HomePage() {
  const router = useRouter();
  const { me, loading } = useMe();

  useEffect(() => {
    if (!loading && !me) router.replace("/login");
  }, [loading, me, router]);

  if (loading || !me) {
    return (
      <Phone tabs={false}>
        <Wordmark name="Trazo" descriptor="Trazabilidad de donaciones" />
        <Loading />
      </Phone>
    );
  }

  return me.role === "entity" ? <EntityHome /> : <DonorHome />;
}

function DonorHome() {
  const router = useRouter();
  const [donations, setDonations] = useState<Donation[] | null>(null);
  const [requests, setRequests] = useState<KitRequest[] | null>(null);

  useEffect(() => {
    api.donaciones().then(setDonations).catch(() => setDonations([]));
    api.solicitudes().then(setRequests).catch(() => setRequests([]));
  }, []);

  const active = donations?.find((d) => d.status === "open") ?? null;
  const openKits = (requests ?? []).filter((r) => r.status === "open").length;

  return (
    <Phone role="donor">
      <Wordmark name="Trazo" descriptor="Trazabilidad de donaciones" />

      {active ? (
        <>
          <MemberCard
            tier={`${active.declaredQty} ${active.productType}`}
            caption="Donación activa"
            watermark="Trazo"
            stats={[
              { label: "Registradas", value: String(active.registeredQty) },
              { label: "Faltan", value: String(active.remainingQty) },
            ]}
          />
          <StampCard
            title={`Van ${active.registeredQty} de ${active.declaredQty} unidades con foto`}
            earned={active.registeredQty}
            total={active.declaredQty}
          />
        </>
      ) : (
        <MemberCard
          tier="Sin donación activa"
          caption={donations ? "Empieza por lo que falta" : "…"}
          watermark="Trazo"
          stats={[{ label: "Solicitudes abiertas", value: String(openKits) }]}
        />
      )}

      <div className="app-row">
        <TileButton
          title="Donar"
          subtitle="Declara y fotografía"
          footnote="/ una foto por unidad"
          art={ArtBox}
          onClick={() => router.push("/solicitudes")}
        />
        <TileButton
          tone="ink"
          title="Qué falta"
          subtitle={requests ? plural(openKits, "solicitud", "solicitudes") : "…"}
          footnote="/ lo publica la entidad"
          art={ArtList}
          onClick={() => router.push("/solicitudes")}
        />
      </div>

      <TickerStrip>
        {active
          ? `Donación abierta · ${faltan(active.remainingQty, "unidad", "unidades")} por registrar`
          : "El hecho nace cuando una persona confirma la foto"}
      </TickerStrip>
    </Phone>
  );
}

function EntityHome() {
  const [requests, setRequests] = useState<KitRequest[] | null>(null);

  useEffect(() => {
    api.solicitudes().then(setRequests).catch(() => setRequests([]));
  }, []);

  return (
    <Phone role="entity">
      <Wordmark name="Trazo" descriptor="Centro de acopio" />
      <EntityPanel requests={requests} kitLabel={KIT_LABEL} />
    </Phone>
  );
}
