import { useCountUp } from "../../lib/hooks";
import "./charts.css";

function CellValue({
  count,
  tag,
  diag,
}: {
  count: number;
  tag: string;
  diag?: boolean;
}) {
  const animated = useCountUp(count);
  return (
    <td className={`ss-cm-cell ${diag ? "ss-cm-diag" : "ss-cm-off"}`}>
      <span className="ss-cm-count">{Math.round(animated)}</span>
      <span className="ss-cm-tag">{tag}</span>
    </td>
  );
}

export function ConfusionMatrix({ matrix }: { matrix: number[][] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="ss-cm-table">
        <thead>
          <tr>
            <th scope="col">Actual \ Predicted</th>
            <th scope="col">Predicted Normal (0)</th>
            <th scope="col">Predicted Spoofed (1)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Actual Normal (0)</th>
            <CellValue count={matrix[0][0]} tag="TN · True Normal" diag />
            <CellValue count={matrix[0][1]} tag="FP · False Positive" />
          </tr>
          <tr>
            <th scope="row">Actual Spoofed (1)</th>
            <CellValue count={matrix[1][0]} tag="FN · False Negative" />
            <CellValue count={matrix[1][1]} tag="TP · True Spoofed" diag />
          </tr>
        </tbody>
      </table>
    </div>
  );
}
