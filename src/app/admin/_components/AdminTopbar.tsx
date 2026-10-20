import { Separator } from "@/components/admin-ui/separator";
import { SidebarTrigger } from "@/components/admin-ui/sidebar";
import { AdminBreadcrumb } from "./AdminBreadcrumb";
import { AdminMobileTopNav } from "./AdminMobileTopNav";
import { ThemeToggle } from "./ThemeToggle";

export function AdminTopbar() {
  return (
    <header className="admin-topbar flex shrink-0 items-center gap-2">
      <SidebarTrigger className="-ml-0.5 hidden shrink-0 md:inline-flex" />
      <Separator orientation="vertical" className="mr-1 hidden h-4! md:block" />
      <div className="hidden min-w-0 flex-1 md:block">
        <AdminBreadcrumb />
      </div>
      <div className="min-w-0 flex-1 md:hidden">
        <AdminMobileTopNav />
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-0.5">
        <ThemeToggle />
        <SidebarTrigger className="shrink-0 md:hidden" />
      </div>
    </header>
  );
}
