"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAdminToast, type ToastInput } from "./AdminToast";

const FLASH_TOASTS: Record<string, ToastInput & { variant?: "success" }> = {
  "noutati-created": {
    title: "Noutate publicată",
    description: "Articolul apare în lista de noutăți.",
    variant: "success",
  },
  "noutati-saved": {
    title: "Noutate salvată",
    description: "Modificările sunt vizibile pe site.",
    variant: "success",
  },
  "noutati-deleted": {
    title: "Noutate ștearsă",
    description: "Articolul a fost eliminat de pe site. Îl poți restaura din lista de noutăți.",
    variant: "success",
  },
  "pestera-created": {
    title: "Peșteră adăugată",
    description: "Intrarea apare în catalog.",
    variant: "success",
  },
  "pestera-saved": {
    title: "Peșteră salvată",
    description: "Modificările sunt vizibile pe site.",
    variant: "success",
  },
  "pestera-deleted": {
    title: "Peșteră ștearsă",
    description: "A fost eliminată de pe site. Ultima variantă rămâne în listă și poate fi restaurată.",
    variant: "success",
  },
  "pestera-club-created": {
    title: "Intrare adăugată",
    description: "Apare în registrul intern de peșteri.",
    variant: "success",
  },
  "pestera-club-saved": {
    title: "Intrare salvată",
    description: "Modificările au fost înregistrate.",
    variant: "success",
  },
  "pestera-club-deleted": {
    title: "Intrare mutată în istoric",
    description: "O găsești la Istoric șterse — poți restaura sau șterge definitiv.",
    variant: "success",
  },
  "pestera-club-restored": {
    title: "Intrare restaurată",
    description: "A revenit în registrul principal.",
    variant: "success",
  },
  "pestera-club-purged": {
    title: "Intrare ștearsă definitiv",
    description: "A fost eliminată complet din registru.",
    variant: "success",
  },
  "eveniment-created": {
    title: "Eveniment adăugat",
    description: "Apare în calendar dacă este publicat.",
    variant: "success",
  },
  "eveniment-saved": {
    title: "Eveniment salvat",
    description: "Modificările sunt vizibile pe site.",
    variant: "success",
  },
  "eveniment-deleted": {
    title: "Eveniment șters",
    description: "A fost eliminat din admin și de pe site.",
    variant: "success",
  },
  "articol-membru-created": {
    title: "Articol publicat",
    description: "Apare în lista de articole.",
    variant: "success",
  },
  "articol-membru-saved": {
    title: "Articol salvat",
    description: "Modificările au fost înregistrate.",
    variant: "success",
  },
  "articol-membru-deleted": {
    title: "Articol mutat în istoric",
    description: "Moderatorii îl găsesc la Istoric șterse — pot restaura sau elimina definitiv.",
    variant: "success",
  },
  "articol-membru-restored": {
    title: "Articol restaurat",
    description: "A revenit în lista principală.",
    variant: "success",
  },
  "articol-membru-purged": {
    title: "Articol șters definitiv",
    description: "A fost eliminat complet din baza de date.",
    variant: "success",
  },
  "raport-tura-created": {
    title: "Raport adăugat",
    description: "Apare în lista de rapoarte de tură.",
    variant: "success",
  },
  "raport-tura-saved": {
    title: "Raport salvat",
    description: "Modificările au fost înregistrate.",
    variant: "success",
  },
  "raport-tura-deleted": {
    title: "Raport mutat în istoric",
    description: "Îl găsești la Istoric șterse — poți restaura sau șterge definitiv.",
    variant: "success",
  },
  "raport-tura-restored": {
    title: "Raport restaurat",
    description: "A revenit în lista principală.",
    variant: "success",
  },
  "raport-tura-purged": {
    title: "Raport șters definitiv",
    description: "A fost eliminat complet din baza de date.",
    variant: "success",
  },
  "versiune-restaurata": {
    title: "Versiune restaurată",
    description: "Conținutul anterior este din nou pe site.",
    variant: "success",
  },
  "istorie-created": {
    title: "Perioadă adăugată",
    description: "Intrarea apare pe cronologia publică.",
    variant: "success",
  },
  "istorie-saved": {
    title: "Cronologie salvată",
    description: "Modificările sunt vizibile pe pagina Despre noi.",
    variant: "success",
  },
  "istorie-deleted": {
    title: "Intrare ștearsă",
    description: "Perioada a fost eliminată de pe site.",
    variant: "success",
  },
  "aviz-created": {
    title: "Aviz adăugat",
    description: "Cavitatea apare în registru.",
    variant: "success",
  },
  "aviz-saved": {
    title: "Aviz salvat",
    description: "Modificările au fost înregistrate.",
    variant: "success",
  },
  "aviz-deleted": {
    title: "Aviz șters",
    description: "Intrarea a fost eliminată din registru.",
    variant: "success",
  },
  "aviz-an-created": {
    title: "An adăugat",
    description: "Poți introduce cavitățile pentru noul an.",
    variant: "success",
  },
};

function AdminFlashToastInner() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useAdminToast();
  const lastShown = useRef<string | null>(null);

  useEffect(() => {
    const key = searchParams.get("adminToast");
    if (!key) {
      return;
    }
    const message = FLASH_TOASTS[key];
    if (!message) {
      return;
    }

    const signature = `${pathname}?${key}`;
    if (lastShown.current === signature) {
      return;
    }
    lastShown.current = signature;

    toast(message);

    const next = new URLSearchParams(searchParams.toString());
    next.delete("adminToast");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router, searchParams, toast]);

  return null;
}

export function AdminFlashToast() {
  return (
    <Suspense fallback={null}>
      <AdminFlashToastInner />
    </Suspense>
  );
}
