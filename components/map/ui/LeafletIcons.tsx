import { POI_DEFS } from "../lib/constants";

export function createPOIIcon(
  L: typeof import("leaflet"),
  type: "hospital" | "police" | "fire",
) {
  const { bg, emoji } = POI_DEFS[type];
  return new L.DivIcon({
    className: "",
    html: `<div style="background:${bg};width:38px;height:38px;border-radius:50%;border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;font-size:18px;">${emoji}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -22],
  });
}

export function createReportIcon(
  L: typeof import("leaflet"),
  color: string,
  isEmergency: boolean,
) {
  const size = isEmergency ? 18 : 14;
  const pulse = isEmergency
    ? `<div style="position:absolute;width:${size + 10}px;height:${size + 10}px;border-radius:50%;background:${color}22;animation:cgcp-pulse 1.5s infinite;top:50%;left:50%;transform:translate(-50%,-50%)"></div>`
    : "";
  return new L.DivIcon({
    className: "",
    html: `<div style="position:relative;width:${size}px;height:${size}px;">${pulse}<div style="position:relative;background:${color};width:${size}px;height:${size}px;border-radius:50%;border:2.5px solid white;box-shadow:0 2px 8px ${color}66;z-index:1;"></div></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export function createSOSSelectedIcon(
  L: typeof import("leaflet"),
  type: "hospital" | "police" | "fire",
) {
  const { bg, emoji } = POI_DEFS[type];
  return new L.DivIcon({
    className: "",
    html: `<div style="background:${bg};width:46px;height:46px;border-radius:50%;border:4px solid white;box-shadow:0 0 0 3px ${bg}88,0 6px 20px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:22px;">${emoji}</div>`,
    iconSize: [46, 46],
    iconAnchor: [23, 23],
    popupAnchor: [0, -26],
  });
}
