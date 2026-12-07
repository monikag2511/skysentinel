import { clsx } from "clsx";
import type { ReactNode } from "react";
import "./ui.css";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: "left" | "right";
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  newKeys,
  empty,
  maxHeight,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  newKeys?: Set<string | number>;
  empty?: ReactNode;
  maxHeight?: string;
}) {
  if (rows.length === 0 && empty) {
    return <>{empty}</>;
  }

  return (
    <div
      className="ss-table-wrap table-wrap"
      tabIndex={maxHeight ? 0 : undefined}
      role={maxHeight ? "region" : undefined}
      aria-label={maxHeight ? "Scrollable data table" : undefined}
      style={maxHeight ? { maxHeight, overflowY: "auto" } : undefined}
    >
      <table className="ss-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                style={c.align === "right" ? { textAlign: "right" } : undefined}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const key = rowKey(row);
            return (
              <tr
                key={key}
                className={clsx(newKeys?.has(key) && "ss-row-new")}
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    style={
                      c.align === "right" ? { textAlign: "right" } : undefined
                    }
                  >
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
