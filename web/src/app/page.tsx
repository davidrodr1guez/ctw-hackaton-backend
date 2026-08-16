"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MemberCard, TickerStrip, TileButton, Wordmark } from "@/ds";
import { api, type Donation, type KitRequest } from "@/ui/api";
import { ArtBox, ArtList, Loading, Phone } from "@/ui/shell";
import { KIT_LABEL, plural } from "@/ui/format";
import { useMe } from "@/ui/useMe";
import { EntityPanel } from "@/ui/EntityPanel";
import { VolunteerHome } from "@/ui/VolunteerHome";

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

  if (me.role === "entity") return <EntityHome />;
  if (me.role === "volunteer") return <VolunteerScreen />;
  return <DonorHome />;
}

function VolunteerScreen() {
  return (
    <Phone role="volunteer">
      <Wordmark name="Trazo" descriptor="Cadena de custodia" />
      <VolunteerHome />
    </Phone>
  );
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
        <MemberCard
          tier={`${active.registeredQty} registradas`}
          caption="Llegada abierta en el centro"
          watermark="Trazo"
          stats={[{ label: "Unidades", value: String(active.registeredQty) }]}
        />
      ) : (
        <MemberCard
          tier="Sin llegada activa"
          caption={donations ? "Mira lo que piden y llévalo al centro" : "…"}
          watermark="Trazo"
          stats={[{ label: "Pedidos abiertos", value: String(openKits) }]}
        />
      )}

      <div className="app-row">
        <TileButton
          title="Qué piden"
          subtitle="Llévalo al centro"
          footnote="/ el cupo baja al registrar"
          art={ArtBox}
          onClick={() => router.push("/solicitudes")}
        />
        <TileButton
          tone="ink"
          title="Mis llegadas"
          subtitle={requests ? plural(openKits, "pedido", "pedidos") : "…"}
          footnote="/ foto por unidad"
          art={ArtList}
          onClick={() => router.push("/donaciones")}
        />
      </div>

      <TickerStrip>
        {active
          ? `Llegada abierta · ${active.registeredQty} unidades ya registradas`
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
