"use client";

import {
  CheckCircle,
  Info,
  SpinnerGap,
  WarningOctagon,
  Warning,
} from "@phosphor-icons/react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/** The app renders dark only, so there is no theme to resolve. */
const Toaster = (props: ToasterProps) => (
  <Sonner
    theme="dark"
    className="toaster group"
    icons={{
      success: <CheckCircle className="size-4" />,
      info: <Info className="size-4" />,
      warning: <Warning className="size-4" />,
      error: <WarningOctagon className="size-4" />,
      loading: <SpinnerGap className="size-4 animate-spin" />,
    }}
    style={
      {
        "--normal-bg": "var(--color-surface-raised)",
        "--normal-text": "var(--color-foreground)",
        "--normal-border": "var(--color-strong)",
        "--border-radius": "var(--radius-md)",
      } as React.CSSProperties
    }
    {...props}
  />
);

export { Toaster };
