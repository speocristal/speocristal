import type { ReactNode } from "react";

export default function MembersLayout({ children }: { children: ReactNode }) {
  return <div className="admin-members-pages">{children}</div>;
}
