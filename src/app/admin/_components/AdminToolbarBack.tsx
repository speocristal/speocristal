import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";

type AdminToolbarBackProps = {
  href: string;
  children?: ReactNode;
};

/** Înapoi în toolbar — vizibil doar pe desktop (mobil folosește bara de sus). */
export function AdminToolbarBack({ href, children = "Înapoi" }: AdminToolbarBackProps) {
  return (
    <div data-admin-toolbar-back className="hidden md:block">
      <Button variant="outline" nativeButton={false} render={<Link href={href} />}>
        <ArrowLeftIcon />
        {children}
      </Button>
    </div>
  );
}
