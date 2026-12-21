export const ENGAGEMENT_OPTIONS = [
  { value: "aws-audit", label: "AWS Cost & FinOps Audit (5-Day)" },
  { value: "ai-audit", label: "AI / RAG Pipeline Reliability Audit" },
  { value: "architecture-sprint", label: "Backend / Architecture Sprint" },
  { value: "general", label: "Full-Time / Engineering Collaboration" },
] as const;

export type EngagementIntent = (typeof ENGAGEMENT_OPTIONS)[number]["value"];

export function normalizeIntent(value: unknown): EngagementIntent {
  if (typeof value === "string") {
    const trimmed = value.trim();
    const match = ENGAGEMENT_OPTIONS.find((opt) => opt.value === trimmed);
    if (match) return match.value;
  }
  return "general";
}

export function engagementLabel(value: unknown): string {
  const norm = normalizeIntent(value);
  return (
    ENGAGEMENT_OPTIONS.find((opt) => opt.value === norm)?.label ??
    "Full-Time / Engineering Collaboration"
  );
}

export const DEFAULT_CAL_LINK = "rahul-singh-shekhawat-maxw2i/15min";

export function getCalLink(): string {
  const raw = process.env.NEXT_PUBLIC_BOOKING_URL?.trim();
  if (!raw) return DEFAULT_CAL_LINK;

  if (/^https?:\/\//i.test(raw)) {
    try {
      const parsed = new URL(raw);
      if (parsed.hostname.endsWith("cal.com")) {
        const slug = parsed.pathname.replace(/^\/+|\/+$/g, "");
        if (slug) return slug;
      }
    } catch {
      return DEFAULT_CAL_LINK;
    }
  }

  return raw.replace(/^\/+|\/+$/g, "") || DEFAULT_CAL_LINK;
}

export function getCalUrl(): string {
  const raw = process.env.NEXT_PUBLIC_BOOKING_URL?.trim();
  if (raw && /^https?:\/\//i.test(raw)) return raw;
  return `https://cal.com/${getCalLink()}`;
}

export const DEFAULT_WHATSAPP_NUMBER = "917082739587";

export function getWhatsAppUrl(
  message = "Hi Rahul, I visited your portfolio and would like to connect."
): string {
  const digits = (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || DEFAULT_WHATSAPP_NUMBER
  ).replace(/[^\d]/g, "");
  const num = digits || DEFAULT_WHATSAPP_NUMBER;
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export function getBookingAction(intent: EngagementIntent = "aws-audit"): {
  href: string;
  isExternal: boolean;
} {
  const raw = process.env.NEXT_PUBLIC_BOOKING_URL?.trim();
  if (raw && /^https?:\/\//i.test(raw)) {
    return { href: raw, isExternal: true };
  }
  return {
    href: `/contact?intent=${encodeURIComponent(intent)}`,
    isExternal: false,
  };
}
