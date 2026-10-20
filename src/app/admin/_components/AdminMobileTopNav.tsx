"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  adminIsSectionRoot,
  adminParentPath,
  adminSectionTitle,
} from "./admin-nav-labels";

export function AdminMobileTopNav() {
  const pathname = usePathname();
  const isRoot = adminIsSectionRoot(pathname);

  if (isRoot) {
    return (
      <p className="truncate px-0.5 text-sm font-medium text-foreground">
        {adminSectionTitle(pathname)}
      </p>
    );
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-2 h-8 max-w-full justify-start gap-1.5 px-2 font-medium"
      nativeButton={false}
      render={<Link href={adminParentPath(pathname)} />}
    >
      <ArrowLeftIcon className="size-4 shrink-0" aria-hidden />
      <span className="truncate">Înapoi</span>
    </Button>
  );
}
