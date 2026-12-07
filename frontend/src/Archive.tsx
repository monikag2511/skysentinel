import { ChevronRight, Download, Search } from "lucide-react";
import { useState } from "react";
import { SeverityBadge } from "./components/ui/Badge";
import { Button } from "./components/ui/Button";
import { Field, SearchField, Select } from "./components/ui/Field";
import type { ArchiveResult } from "./types";
import "./features/watch/watch.css";

export function Archive() {
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState("");
  const [applied, setApplied] = useState("");
  const [result, setResult] = useState<ArchiveResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function search(more = false) {
    setBusy(true);
    setError("");
    const params = more
      ? new URLSearchParams(applied)
      : new URLSearchParams({ q: query });
    if (!more && severity) params.set("severity", severity);
    if (more && result?.next) params.set("before", String(result.next));
    try {
      const response = await fetch("/api/archive?" + params);
      if (!response.ok) throw Error("Archive unavailable. Try the search again.");
      const page: ArchiveResult = await response.json();
      if (!more) setApplied(params.toString());
      setResult({
        items: more ? [...(result?.items ?? []), ...page.items] : page.items,
        next: page.next,
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(result?.items, null, 2)], {
        type: "application/json",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "skysentinel-incidents.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <details className="archive ss-archive">
      <summary>
        <ChevronRight size={15} aria-hidden="true" />
        Investigate past incidents
      </summary>

      <form
        className="ss-archive-form"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <Field label="Search history" htmlFor="ss-archive-q">
          <SearchField
            id="ss-archive-q"
            value={query}
            maxLength={100}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Aircraft, event or status"
          />
        </Field>

        <Field label="Severity" htmlFor="ss-archive-sev">
          <Select
            id="ss-archive-sev"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            <option value="">All severities</option>
            {["Info", "Medium", "High"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </Field>

        <Button
          type="submit"
          variant="primary"
          loading={busy}
          icon={<Search size={14} />}
        >
          Search archive
        </Button>
      </form>

      {error && (
        <p role="alert" className="ss-field-error">
          {error}
        </p>
      )}

      <div role="status" style={{ fontSize: 13, color: "var(--muted)", fontWeight: 600 }}>
        {busy
          ? "Searching…"
          : result &&
            (result.items.length
              ? `${result.items.length} records loaded`
              : "No matching incidents")}
      </div>

      {result && result.items.length > 0 && (
        <>
          <ol className="ss-archive-list">
            {result.items.map((e) => (
              <li key={e.id} className="ss-archive-row">
                <time
                  dateTime={e.time}
                  className="ss-mono"
                  style={{ fontSize: 12, color: "var(--muted)" }}
                >
                  {new Date(e.time).toLocaleString()}
                </time>
                <div>
                  <strong style={{ fontSize: 13.5 }}>{e.kind}</strong>
                  <p style={{ fontSize: 13, color: "var(--ink-2)" }}>
                    {e.aircraft} · {e.detail}
                  </p>
                </div>
                <SeverityBadge severity={e.severity} />
                <span className="ss-mono" style={{ fontSize: 12, color: "var(--muted)" }}>
                  {e.status}
                </span>
              </li>
            ))}
          </ol>

          <div className="ss-row-wrap">
            {result.next && (
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => void search(true)}
              >
                Load older records
              </Button>
            )}
            <Button
              variant="secondary"
              icon={<Download size={14} />}
              onClick={download}
            >
              Export loaded records
            </Button>
          </div>
        </>
      )}
    </details>
  );
}
