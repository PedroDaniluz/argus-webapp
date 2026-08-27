import { redirect } from "next/navigation";

import { AppHeader } from "@/components/app-header";
import { Contours } from "@/components/contours";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { currentSession } from "@/lib/api/http-server";
import { decodeAccessClaims } from "@/lib/session";

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  // `proxy.ts` already guards these routes; this second check keeps the layout
  // honest if the matcher ever changes, and gives us the role for the nav.
  const session = await currentSession();
  if (!session) redirect("/login");

  const claims = decodeAccessClaims(session.accessToken);

  return (
    <SidebarProvider>
      <AppSidebar isAdmin={claims?.role === "ADMIN"} email={claims?.email ?? ""} />
      <SidebarInset className="bg-canvas relative overflow-hidden">
        {/* Brand motif, kept in the shell so it stays put while pages change. */}
        <Contours seed={7} lines={11} focus={{ x: 88, y: 8 }} className="opacity-40" />
        <AppHeader />
        <main className="relative mx-auto w-full max-w-[1120px] flex-1 px-6 py-10">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
