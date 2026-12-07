import { Plane, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import { BarList } from "../charts/BarList";
import { ConfusionMatrix } from "../charts/ConfusionMatrix";
import { Donut } from "../charts/Donut";
import { TrendChart } from "../charts/TrendChart";
import { Badge, SeverityBadge, SimBadge, StatusBadge } from "./Badge";
import { Button } from "./Button";
import { Card } from "./Card";
import { DataTable } from "./DataTable";
import { Drawer } from "./Drawer";
import { EmptyState } from "./EmptyState";
import { Checkbox, Field, Input, SearchField, Select, Switch } from "./Field";
import { Meter, RingGauge } from "./Meter";
import { ConfirmDialog } from "./Modal";
import { SkeletonCard } from "./Skeleton";
import { StatCard } from "./StatCard";
import { Stepper } from "./Stepper";
import { Tabs } from "./Tabs";
import { Timeline } from "./Timeline";

export default function KitPreview() {
  const { pushToast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [tab, setTab] = useState("one");
  const [sw, setSw] = useState(true);
  const [chk, setChk] = useState(false);

  return (
    <div className="ss-stack">
      <Card eyebrow="UI KIT" title="SkySentinel Component Showcase">
        <div className="ss-row-wrap">
          <Button variant="primary" icon={<ShieldCheck size={15} />} onClick={() => pushToast("Primary action fired", "success")}>
            Primary
          </Button>
          <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
            Open Drawer
          </Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Confirm Action
          </Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="primary" loading>
            Loading
          </Button>
          <Button variant="secondary" disabled viewerLocked>
            Viewer Locked
          </Button>
        </div>
      </Card>

      <div className="ss-kpi-grid">
        <StatCard label="ACTIVE FLEET" value={3} sub="Nominal corridors" tone="ok" icon={<Plane size={16} />} spark={[1, 2, 2, 3]} />
        <StatCard label="THREAT SCORE" value={99.2} digits={1} suffix="%" sub="Random Forest" tone="info" />
        <StatCard label="ALERTS" value={2} sub="Active incidents" tone="danger" />
      </div>

      <Card eyebrow="BADGES & METERS" title="Semantic Status System">
        <div className="ss-stack-sm">
          <div className="ss-row-wrap">
            <SeverityBadge severity="Critical" />
            <SeverityBadge severity="High" />
            <SeverityBadge severity="Medium" />
            <SeverityBadge severity="Low" />
            <StatusBadge status="Active" />
            <StatusBadge status="Acknowledged" />
            <StatusBadge status="Resolved" />
            <SimBadge label="SIMULATED" />
            <Badge tone="info">Patrol</Badge>
          </div>
          <div className="ss-row-wrap">
            <RingGauge value={92} label="Battery" />
            <RingGauge value={18} dangerBelow={25} label="Low Battery" />
            <div style={{ width: 220 }}>
              <Meter value={74} label="Signal" />
            </div>
          </div>
        </div>
      </Card>

      <div className="ss-grid-2">
        <Card eyebrow="FORMS" title="Inputs, Selects & Toggles">
          <div className="ss-stack-sm">
            <Field label="Drone Name" helper="Unique callsign">
              <Input placeholder="e.g. Delta-Hawk" />
            </Field>
            <SearchField placeholder="Search telemetry…" />
            <Select defaultValue="normal">
              <option value="normal">Normal flight</option>
              <option value="gps">GPS deviation</option>
            </Select>
            <div className="ss-row-wrap">
              <Switch label="Live telemetry" checked={sw} onChange={setSw} />
              <Checkbox label="Threats only" checked={chk} onChange={setChk} />
              <Tabs
                label="Period"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "one", label: "Daily" },
                  { value: "two", label: "Weekly" },
                ]}
              />
            </div>
          </div>
        </Card>

        <Card eyebrow="CHARTS" title="Visualizations">
          <TrendChart items={[{ label: "2026-12-01", count: 2 }, { label: "2026-12-02", count: 5 }, { label: "2026-12-03", count: 3 }]} />
          <div style={{ marginTop: 16 }}>
            <Donut
              segments={[
                { label: "Normal", value: 18, color: "var(--ok)" },
                { label: "Spoofed", value: 3, color: "var(--danger)" },
              ]}
              centerSub="Frames"
            />
          </div>
        </Card>
      </div>

      <div className="ss-grid-2">
        <Card eyebrow="MATRIX" title="Confusion Matrix">
          <ConfusionMatrix matrix={[[198, 2], [1, 199]]} />
        </Card>
        <Card eyebrow="FEATURES" title="Importance & Stepper">
          <BarList items={[{ label: "Signal", count: 0.34, displayValue: "34.0%" }, { label: "Speed", count: 0.28, displayValue: "28.0%" }]} />
          <div style={{ marginTop: 14 }}>
            <Stepper steps={["Injected telemetry", "Classified spoofed", "Alert created"]} />
          </div>
        </Card>
      </div>

      <div className="ss-grid-2">
        <Card eyebrow="TIMELINE & TABLE" title="Events">
          <Timeline items={[{ key: 1, tone: "danger", time: "14:02:11 UTC", title: "GPS deviation", subtitle: "Alpha-Wing · 210m offset" }]} />
          <div style={{ marginTop: 12 }}>
            <DataTable
              columns={[
                { key: "id", header: "ID", render: (r: { id: number; name: string }) => `#${r.id}` },
                { key: "name", header: "Drone", render: (r: { id: number; name: string }) => r.name },
              ]}
              rows={[{ id: 1, name: "Alpha-Wing" }]}
              rowKey={(r) => r.id}
            />
          </div>
        </Card>
        <div className="ss-stack-sm">
          <SkeletonCard rows={2} />
          <Card>
            <EmptyState variant="shield" title="All corridors clear" description="No anomalies detected." />
          </Card>
        </div>
      </div>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} eyebrow="INSPECTOR" title="Sample Drawer">
        <p>Focus-trapped detail panel.</p>
      </Drawer>

      <ConfirmDialog
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
        title="Confirm action"
        message="This verifies the modal focus trap and Esc dismissal."
        danger
      />
    </div>
  );
}
