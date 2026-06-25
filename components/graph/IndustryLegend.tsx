import { INDUSTRIES, type IndustryKey } from "@/lib/graph/industry";

export function IndustryLegend({ industries }: { industries: IndustryKey[] }) {
  const unique = [...new Set(industries)];

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2">
      {unique.map((key) => {
        const style = INDUSTRIES[key];
        return (
          <div key={key} className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
            <span
              className="h-3 w-3 rounded-full border"
              style={{
                background: style.bubbleBg,
                borderColor: style.clusterBorder,
              }}
            />
            {style.label}
          </div>
        );
      })}
    </div>
  );
}
