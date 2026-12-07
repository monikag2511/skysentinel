import { clsx } from "clsx";
import "./ui.css";

export function Skeleton({
  width = "100%",
  height = 16,
  className,
}: {
  width?: string | number;
  height?: string | number;
  className?: string;
}) {
  return (
    <div
      className={clsx("ss-skeleton", className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard({ rows = 3 }: { rows?: number }) {
  return (
    <div className="ss-card card" aria-hidden="true">
      <div className="ss-stack-sm">
        <Skeleton width={120} height={12} />
        <Skeleton width={220} height={22} />
        {Array.from({ length: rows }).map((_, idx) => (
          <Skeleton key={idx} height={14} width={`${92 - idx * 10}%`} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonPage({
  kpis = 4,
  srText,
}: {
  kpis?: number;
  srText?: string;
}) {
  return (
    <div className="ss-stack">
      {srText && (
        <p role="status" className="ss-sr-only">
          {srText}
        </p>
      )}
      <div className="ss-kpi-grid" aria-hidden="true">
        {Array.from({ length: kpis }).map((_, i) => (
          <div key={i} className="ss-stat-card">
            <Skeleton width={100} height={11} />
            <Skeleton width={64} height={28} />
            <Skeleton width={130} height={12} />
          </div>
        ))}
      </div>
      <div className="ss-grid-2" aria-hidden="true">
        <SkeletonCard rows={4} />
        <SkeletonCard rows={4} />
      </div>
    </div>
  );
}
