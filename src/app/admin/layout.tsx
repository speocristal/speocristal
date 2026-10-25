import "./admin-utilities.css";
import { AdminThemeBlockingScript } from "@/lib/admin/theme-script";

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <AdminThemeBlockingScript />
      {children}
    </>
  );
}
