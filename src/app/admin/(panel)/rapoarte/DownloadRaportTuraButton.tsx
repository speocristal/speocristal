"use client";

import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/admin-ui/dropdown-menu";

type DownloadRaportTuraButtonProps = {
  raportId: number;
};

export function DownloadRaportTuraButton({ raportId }: DownloadRaportTuraButtonProps) {
  const base = `/api/admin/rapoarte/${raportId}/export`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button type="button" variant="outline">
            <DownloadIcon />
            Descarcă
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          render={<a href={`${base}?format=pdf`} download />}
        >
          PDF (.pdf)
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<a href={`${base}?format=docx`} download />}
        >
          Word (.docx)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
