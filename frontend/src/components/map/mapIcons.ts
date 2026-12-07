import L from "leaflet";
import type { Point } from "../../types";

export function computeBearing(from: Point, to: Point): number {
  const lat1 = (from[0] * Math.PI) / 180;
  const lat2 = (to[0] * Math.PI) / 180;
  const dLon = ((to[1] - from[1]) * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function createAircraftIcon(headingDeg: number): L.DivIcon {
  return L.divIcon({
    className: "ss-aircraft-icon",
    html: `<div class="ss-aircraft-badge">
      <span class="ss-aircraft-halo"></span>
      <svg class="ss-aircraft-svg" style="transform:rotate(${Math.round(headingDeg)}deg)" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2L14.6 9.5L21 13V15L14.4 13.2L14 18.5L16.5 20.5V22L12 20.8L7.5 22V20.5L10 18.5L9.6 13.2L3 15V13L9.4 9.5L12 2Z"/>
      </svg>
    </div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
}

export function createSpoofRippleIcon(): L.DivIcon {
  return L.divIcon({
    className: "ss-spoof-ripple-icon",
    html: `<div class="ss-spoof-ripple"><span class="ss-spoof-ripple-core"></span></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}
