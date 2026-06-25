export type IndustryKey =
  | "technology"
  | "venture"
  | "events"
  | "design"
  | "business"
  | "other";

export type IndustryStyle = {
  label: string;
  bubbleBg: string;
  bubbleText: string;
  clusterFill: string;
  clusterBorder: string;
  clusterLabel: string;
};

export const INDUSTRIES: Record<IndustryKey, IndustryStyle> = {
  technology: {
    label: "Technology",
    bubbleBg: "#dbeafe",
    bubbleText: "#1d4ed8",
    clusterFill: "rgb(219 234 254 / 0.45)",
    clusterBorder: "#93c5fd",
    clusterLabel: "#1e40af",
  },
  venture: {
    label: "Venture & Finance",
    bubbleBg: "#d1fae5",
    bubbleText: "#047857",
    clusterFill: "rgb(209 250 229 / 0.45)",
    clusterBorder: "#6ee7b7",
    clusterLabel: "#065f46",
  },
  events: {
    label: "Events & Community",
    bubbleBg: "#fef3c7",
    bubbleText: "#b45309",
    clusterFill: "rgb(254 243 199 / 0.45)",
    clusterBorder: "#fcd34d",
    clusterLabel: "#92400e",
  },
  design: {
    label: "Design & Creative",
    bubbleBg: "#fce7f3",
    bubbleText: "#be185d",
    clusterFill: "rgb(252 231 243 / 0.45)",
    clusterBorder: "#f9a8d4",
    clusterLabel: "#9d174d",
  },
  business: {
    label: "Business & Sales",
    bubbleBg: "#ede9fe",
    bubbleText: "#6d28d9",
    clusterFill: "rgb(237 233 254 / 0.45)",
    clusterBorder: "#c4b5fd",
    clusterLabel: "#5b21b6",
  },
  other: {
    label: "Other",
    bubbleBg: "#f1f5f9",
    bubbleText: "#475569",
    clusterFill: "rgb(241 245 249 / 0.45)",
    clusterBorder: "#cbd5e1",
    clusterLabel: "#334155",
  },
};

export function inferIndustry(
  title?: string | null,
  company?: string | null
): IndustryKey {
  const text = `${title ?? ""} ${company ?? ""}`.toLowerCase();

  if (/vc|capital|investor|finance|bank|fund/.test(text)) return "venture";
  if (/event|summit|community|guild|conference/.test(text)) return "events";
  if (/design|studio|creative|brand/.test(text)) return "design";
  if (/sales|marketing|biz dev|business dev/.test(text)) return "business";
  if (
    /engineer|cto|ceo|founder|ai|labs|tech|product|software|dev|grid|orbit|vertex|flow|nexus/.test(
      text
    )
  )
    return "technology";

  return "other";
}

export function getIndustryStyle(key: IndustryKey): IndustryStyle {
  return INDUSTRIES[key];
}
