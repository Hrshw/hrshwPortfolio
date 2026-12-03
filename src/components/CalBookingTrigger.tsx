"use client";

import React, { useEffect } from "react";
import { getCalApi } from "@calcom/embed-react";
import { useTheme } from "next-themes";
import {
  engagementLabel,
  getCalLink,
  getCalUrl,
  type EngagementIntent,
} from "@/lib/booking";

export default function CalBookingTrigger({
  label,
  intent = "aws-audit",
  className = "",
  arrow = "→",
}: {
  label: string;
  intent?: EngagementIntent;
  className?: string;
  arrow?: string;
}) {
  const { resolvedTheme } = useTheme();
  const calTheme = resolvedTheme === "light" ? "light" : "dark";
  const calLink = getCalLink();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cal = await getCalApi({ namespace: "scope-call-modal" });
        if (!active) return;
        cal("ui", {
          theme: calTheme,
          hideEventTypeDetails: false,
          layout: "month_view",
        });
      } catch {
        // Fallback handled on click
      }
    })();
    return () => {
      active = false;
    };
  }, [calTheme]);

  const handleOpen = async () => {
    try {
      const cal = await getCalApi({ namespace: "scope-call-modal" });
      cal("ui", {
        theme: calTheme,
        hideEventTypeDetails: false,
        layout: "month_view",
      });
      cal("modal", {
        calLink,
        config: {
          layout: "month_view",
          theme: calTheme,
          notes: `Scope: ${engagementLabel(intent)}`,
        },
      });
    } catch {
      window.open(getCalUrl(), "_blank", "noopener,noreferrer");
    }
  };

  return (
    <button type="button" onClick={handleOpen} className={className}>
      <span>{label}</span>
      {arrow ? <span aria-hidden="true">{arrow}</span> : null}
    </button>
  );
}
