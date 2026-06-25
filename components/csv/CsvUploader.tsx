"use client";

import { useCallback, useState } from "react";
import Papa from "papaparse";
import {
  detectCsvSource,
  mapCsvRows,
  type AttendeeRow,
  type CsvSource,
} from "@/lib/csv/parse";
import { importAttendees } from "@/lib/actions/rooms";

type Props = {
  roomSlug: string;
  onImported?: (count: number) => void;
};

export function CsvUploader({ roomSlug, onImported }: Props) {
  const [source, setSource] = useState<CsvSource>("generic");
  const [preview, setPreview] = useState<AttendeeRow[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const parseFile = useCallback(
    (file: File) => {
      Papa.parse<Record<string, string>>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const detected = detectCsvSource(
            results.meta.fields ?? Object.keys(results.data[0] ?? {})
          );
          setSource(detected);
          const { rows, errors: errs, warnings: warns } = mapCsvRows(
            results.data,
            detected
          );
          setPreview(rows);
          setErrors(errs);
          setWarnings(warns);
          setSuccess(false);
        },
      });
    },
    []
  );

  const handleImport = async () => {
    if (preview.length === 0) return;
    setLoading(true);
    const result = await importAttendees(roomSlug, preview);
    setLoading(false);
    if (result.error) {
      setErrors([result.error]);
    } else {
      setSuccess(true);
      onImported?.(result.count ?? preview.length);
    }
  };

  return (
    <div className="card space-y-6 p-6">
      <div>
        <label className="mb-2 block text-sm font-medium">CSV source preset</label>
        <select
          value={source}
          onChange={(e) => setSource(e.target.value as CsvSource)}
          className="input-field"
        >
          <option value="generic">Generic CSV</option>
          <option value="luma">Luma export</option>
          <option value="partiful">Partiful export</option>
        </select>
        {source === "partiful" && (
          <p className="mt-2 rounded-xl border border-amber-200 bg-[var(--warning-soft)] px-3 py-2 text-xs text-[var(--warning-text)]">
            Partiful exports do not include emails. Add an email column before
            uploading, or merge with a supplemental CSV.
          </p>
        )}
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Upload CSV file</label>
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) parseFile(f);
          }}
          className="block w-full text-sm text-[var(--muted)] file:mr-4 file:cursor-pointer file:rounded-xl file:border-0 file:bg-gradient-to-r file:from-indigo-500 file:to-violet-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
        />
      </div>

      {warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-[var(--warning-soft)] p-3 text-sm text-[var(--warning-text)]">
          {warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}

      {errors.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {errors.slice(0, 5).map((e, i) => (
            <p key={i}>{e}</p>
          ))}
          {errors.length > 5 && (
            <p>…and {errors.length - 5} more errors</p>
          )}
        </div>
      )}

      {preview.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium">
            Preview ({preview.length} attendees)
          </p>
          <div className="max-h-48 overflow-auto rounded-xl border border-[var(--surface-border)] bg-slate-50/50">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-indigo-50">
                <tr>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Title</th>
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 10).map((r, i) => (
                  <tr key={i} className="border-t border-[var(--surface-border)]">
                    <td className="px-3 py-2">{r.name}</td>
                    <td className="px-3 py-2">{r.email}</td>
                    <td className="px-3 py-2">{r.title ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.length > 10 && (
              <p className="px-3 py-2 text-xs text-[var(--muted)]">
                …and {preview.length - 10} more
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleImport}
            disabled={loading || errors.length > 0}
            className="btn-primary mt-4 disabled:opacity-50"
          >
            {loading ? "Importing…" : `Import ${preview.length} attendees`}
          </button>
        </div>
      )}

      {success && (
        <p className="text-sm font-medium text-[var(--success)]">
          Attendees imported successfully.
        </p>
      )}
    </div>
  );
}
