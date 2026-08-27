"use client";

import { usePathname } from "next/navigation";
import { Fragment } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { strings } from "@/lib/strings";

const LABELS: Record<string, string> = {
  devices: strings.nav.devices,
  users: strings.nav.users,
};

export function AppHeader() {
  const segments = usePathname().split("/").filter(Boolean);

  return (
    <header className="border-subtle bg-surface/60 sticky top-0 z-40 flex h-14 items-center gap-3 border-b px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="h-4" />

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            {segments.length === 0 ? (
              <BreadcrumbPage>{strings.nav.dashboard}</BreadcrumbPage>
            ) : (
              <BreadcrumbLink href="/">{strings.nav.dashboard}</BreadcrumbLink>
            )}
          </BreadcrumbItem>

          {segments.map((segment, index) => {
            const href = "/" + segments.slice(0, index + 1).join("/");
            const last = index === segments.length - 1;
            const label = LABELS[segment] ?? segment;
            // The separator renders its own <li>, so it is a sibling of the
            // item, never a child of it.
            return (
              <Fragment key={href}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {last ? (
                    <BreadcrumbPage className={LABELS[segment] ? "" : "telemetry"}>
                      {label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink href={href}>{label}</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </header>
  );
}
