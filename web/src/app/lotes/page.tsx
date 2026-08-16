"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageHead } from "@/ds";
import { Loading, Phone } from "@/ui/shell";
import { useMe } from "@/ui/useMe";
import { VolunteerHome } from "@/ui/VolunteerHome";

export default function LotesPage() {
  const router = useRouter();
  const { me, loading } = useMe();

  useEffect(() => {
    if (!loading && !me) router.replace("/login");
  }, [loading, me, router]);

  if (loading || !me) {
    return (
      <Phone tabs={false}>
        <Loading />
      </Phone>
    );
  }

  return (
    <Phone role={me.role}>
      <PageHead title="Lotes" reference="Cadena de custodia" />
      <VolunteerHome />
    </Phone>
  );
}
