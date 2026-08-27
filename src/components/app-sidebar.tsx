"use client";

import { Gauge, HardDrives, SignOut, Users } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { clearStreamToken } from "@/modules/dashboard/hooks/use-location-stream";
import { strings } from "@/lib/strings";

interface AppSidebarProps {
  isAdmin: boolean;
  email: string;
}

export function AppSidebar({ isAdmin, email }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  const links = [
    { href: "/", label: strings.nav.dashboard, icon: Gauge },
    { href: "/devices", label: strings.nav.devices, icon: HardDrives },
    ...(isAdmin ? [{ href: "/users", label: strings.nav.users, icon: Users }] : []),
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    // Otherwise the next account to sign in on this tab reads the old cache.
    queryClient.clear();
    clearStreamToken();
    router.replace("/login");
    router.refresh();
  }

  return (
    <Sidebar collapsible="icon" className="border-subtle">
      <SidebarHeader className="h-14 justify-center px-4 group-data-[collapsible=icon]:px-0">
        <Link
          href="/"
          className="flex items-center gap-2.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
        >
          <span className="brandmark" aria-hidden />
          <span className="font-display text-h3 font-semibold tracking-[0.34em] uppercase group-data-[collapsible=icon]:hidden">
            {strings.app.name}
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map((link) => {
                const active =
                  link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                return (
                  <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton asChild isActive={active} tooltip={link.label}>
                      <Link href={link.href}>
                        <link.icon
                          className="size-4"
                          weight={active ? "fill" : "regular"}
                        />
                        <span>{link.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-2">
        <p className="telemetry text-muted-fg text-label truncate px-2 group-data-[collapsible=icon]:hidden">
          {email}
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="justify-start gap-2"
        >
          <SignOut className="size-4" />
          <span className="group-data-[collapsible=icon]:hidden">
            {strings.nav.logout}
          </span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
