import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Compass, LocateFixed, Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { OPS_STAMP } from "../../lib/config";
import type { Drone, Point } from "../../types";
import { Button } from "../ui/Button";
import {
  computeBearing,
  createAircraftIcon,
  createSpoofRippleIcon,
} from "./mapIcons";

type DroneLayers = {
  planned: L.Polyline;
  reported: L.Polyline;
  latest?: L.CircleMarker;
  deviations: Map<number, { line: L.Polyline; marker: L.Marker }>;
};

export function FlightMap({
  fleet,
  selected,
  showAllDrones = false,
  onSelectDrone,
  minHeight = 380,
}: {
  fleet: Drone[];
  selected: Drone;
  showAllDrones?: boolean;
  onSelectDrone?: (id: number) => void;
  minHeight?: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const groupRef = useRef<L.LayerGroup | null>(null);
  const droneLayersRef = useRef<Map<number, DroneLayers>>(new Map());
  const vehicleRef = useRef<L.Marker | null>(null);
  const lastHeadingRef = useRef<number>(35);
  const onSelectRef = useRef(onSelectDrone);
  onSelectRef.current = onSelectDrone;

  useEffect(() => {
    const m = L.map(host.current!, {
      attributionControl: false,
      zoomControl: false,
      scrollWheelZoom: false,
      minZoom: 11,
      zoomSnap: 0.25,
      maxZoom: 19,
    });
    mapRef.current = m;
    groupRef.current = L.layerGroup().addTo(m);
    L.control.scale({ imperial: false }).addTo(m);

    const resize = new ResizeObserver(() => m.invalidateSize());
    resize.observe(host.current!);

    return () => {
      resize.disconnect();
      droneLayersRef.current.clear();
      vehicleRef.current = null;
      m.remove();
      mapRef.current = null;
    };
  }, []);

  const recenter = useCallback(() => {
    const m = mapRef.current;
    if (!m) return;
    const pts = showAllDrones ? fleet.flatMap((d) => d.route) : selected.route;
    if (pts.length > 0) {
      m.fitBounds(L.latLngBounds(pts).pad(0.35), { animate: false });
    }
  }, [fleet, selected.route, showAllDrones]);

  useEffect(() => {
    recenter();
  }, [selected.id, showAllDrones, fleet.length]);

  useEffect(() => {
    const map = mapRef.current;
    const group = groupRef.current;
    if (!map || !group) return;

    const layersMap = droneLayersRef.current;
    const currentIds = new Set(fleet.map((d) => d.id));

    for (const [id, layers] of layersMap.entries()) {
      if (!currentIds.has(id)) {
        layers.planned.remove();
        layers.reported.remove();
        layers.latest?.remove();
        for (const dev of layers.deviations.values()) {
          dev.line.remove();
          dev.marker.remove();
        }
        layersMap.delete(id);
      }
    }

    fleet.forEach((d) => {
      const isSelected = d.id === selected.id;
      const showDetail = showAllDrones || isSelected;
      let entry = layersMap.get(d.id);

      if (!entry) {
        const planned = L.polyline(d.route, {
          color: isSelected ? "#0E9F8E" : "#9AA9BD",
          weight: isSelected ? 3 : 1.5,
          dashArray: "7 7",
          className: isSelected ? "ss-route-march" : undefined,
        }).addTo(group);

        const reported = L.polyline([], {
          color: isSelected ? "#E5432D" : "#1D63D6",
          weight: isSelected ? 3 : 2,
          opacity: showDetail ? 0.95 : 0,
        }).addTo(group);

        entry = { planned, reported, deviations: new Map() };
        layersMap.set(d.id, entry);
      } else {
        entry.planned.setLatLngs(d.route);
        entry.planned.setStyle({
          color: isSelected ? "#0E9F8E" : "#9AA9BD",
          weight: isSelected ? 3 : 1.5,
          dashArray: "7 7",
        });
        const plannedEl = entry.planned.getElement();
        if (plannedEl) {
          plannedEl.classList.toggle("ss-route-march", isSelected);
        }
      }

      const reportedPts: Point[] = d.track.map((s) => [
        s.reading.latitude,
        s.reading.longitude,
      ]);

      if (showDetail && reportedPts.length > 0) {
        entry.reported.setLatLngs(reportedPts);
        entry.reported.setStyle({
          color: isSelected ? "#E5432D" : "#1D63D6",
          weight: isSelected ? 3 : 2,
          opacity: 0.95,
        });

        const activeSeqs = new Set<number>();
        d.track.forEach((s) => {
          if (s.classification === "GPS Spoofed" || (s.deviation_m ?? 0) > 150) {
            activeSeqs.add(s.seq);
            if (!entry!.deviations.has(s.seq)) {
              const line = L.polyline(
                [s.expected, [s.reading.latitude, s.reading.longitude]],
                { color: "#E5432D", weight: 2, dashArray: "3 4" },
              ).addTo(group);

              const marker = L.marker(
                [s.reading.latitude, s.reading.longitude],
                { icon: createSpoofRippleIcon() },
              )
                .bindTooltip(
                  `${d.name} · Suspicious fix (${Math.round(s.deviation_m ?? 0)}m)`,
                )
                .addTo(group);

              entry!.deviations.set(s.seq, { line, marker });
            }
          }
        });

        for (const [seq, dev] of entry.deviations.entries()) {
          if (!activeSeqs.has(seq)) {
            dev.line.remove();
            dev.marker.remove();
            entry.deviations.delete(seq);
          }
        }

        const latest = reportedPts[reportedPts.length - 1];
        const latestReading = d.track[d.track.length - 1].reading;
        const isSpoofed =
          d.gps_status === "Spoofed" ||
          d.mode === "Attitude hold" ||
          d.track[d.track.length - 1]?.classification === "GPS Spoofed";
        const tip = `${isSelected ? "Reported GPS" : d.name} · ${latest[0].toFixed(4)}, ${latest[1].toFixed(4)} (${latestReading.speed.toFixed(1)} km/h)`;

        if (!entry.latest) {
          const marker = L.circleMarker(latest, {
            radius: isSelected ? 7 : 6,
            color: "#FFFFFF",
            weight: 2,
            fillColor: isSpoofed ? "#E5432D" : "#F97316",
            fillOpacity: 1,
          })
            .bindTooltip(tip)
            .addTo(group);
          marker.on("click", () => onSelectRef.current?.(d.id));
          entry.latest = marker;
        } else {
          entry.latest.setLatLng(latest);
          entry.latest.setRadius(isSelected ? 7 : 6);
          entry.latest.setStyle({
            fillColor: isSpoofed ? "#E5432D" : "#F97316",
            opacity: 1,
            fillOpacity: 1,
          });
          entry.latest.setTooltipContent(tip);
        }
      } else {
        entry.reported.setStyle({ opacity: 0 });
        if (entry.latest) {
          entry.latest.remove();
          entry.latest = undefined;
        }
        for (const dev of entry.deviations.values()) {
          dev.line.remove();
          dev.marker.remove();
        }
        entry.deviations.clear();
      }
    });

    const pts = selected.track.map(
      (s) => [s.reading.latitude, s.reading.longitude] as Point,
    );
    if (pts.length >= 2) {
      const a = pts[pts.length - 2];
      const b = pts[pts.length - 1];
      if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 1e-6) {
        lastHeadingRef.current = computeBearing(a, b);
      }
    }

    const fix = selected.trusted;
    const icon = createAircraftIcon(lastHeadingRef.current);
    const label = `${selected.name} · trusted fix`;

    if (vehicleRef.current) {
      vehicleRef.current.setLatLng(fix);
      vehicleRef.current.setIcon(icon);
      vehicleRef.current.setTooltipContent(label);
    } else {
      vehicleRef.current = L.marker(fix, { icon })
        .bindTooltip(label, {
          permanent: true,
          direction: "bottom",
          offset: [0, 18],
        })
        .addTo(map);
    }
  }, [fleet, selected, showAllDrones]);

  return (
    <div className="ss-map-shell" style={{ minHeight }}>
      <div
        className="ss-map-host"
        style={{ minHeight }}
        ref={host}
        role="region"
        aria-label="Interactive flight trajectory chart"
      />
      <div className="ss-map-compass" aria-hidden="true">
        <Compass size={13} style={{ color: "var(--brand-600)" }} />
        <span>N · {OPS_STAMP}</span>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 12,
          right: 12,
          zIndex: 400,
          display: "flex",
          gap: 6,
        }}
      >
        <Button
          size="sm"
          variant="secondary"
          aria-label="Zoom in"
          onClick={() => mapRef.current?.zoomIn()}
          icon={<Plus size={14} />}
        />
        <Button
          size="sm"
          variant="secondary"
          aria-label="Zoom out"
          onClick={() => mapRef.current?.zoomOut()}
          icon={<Minus size={14} />}
        />
        <Button
          size="sm"
          variant="secondary"
          aria-label="Recentre map"
          onClick={recenter}
          icon={<LocateFixed size={14} />}
        />
      </div>
    </div>
  );
}
