import { FolderOpenIcon } from "lucide-react";
import { Button } from "@/components/admin-ui/button";
import { raportTuraDriveUrl, type RaportTuraEntry } from "@/lib/rapoarte-tura";

type RaportTuraDriveLinkButtonProps = {
  entry: Pick<RaportTuraEntry, "drive_url">;
};

export function RaportTuraDriveLinkButton({ entry }: RaportTuraDriveLinkButtonProps) {
  const url = raportTuraDriveUrl(entry);
  if (!url) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="outline"
      nativeButton={false}
      render={
        <a href={url} target="_blank" rel="noopener noreferrer">
          <FolderOpenIcon />
          Poze Drive
        </a>
      }
    />
  );
}
