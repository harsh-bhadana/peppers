"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { RotateCcw } from "lucide-react";
import {
  formatDistance,
  getBranchDirectionsUrl,
  type Branch,
} from "../data/branches";

export interface BranchesLeafletMapProps {
  branches: Branch[];
  userCoords?: { lat: number; lng: number } | null;
  nearestIds?: string[];
  distanceMap?: Map<string, number>;
  focusBranch?: Branch | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createPinIcon(variant: "default" | "hq" | "nearest" | "user") {
  if (variant === "user") {
    return L.divIcon({
      className: "",
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      html: `
        <div style="position:relative;width:20px;height:20px;display:flex;align-items:center;justify-content:center;">
          <span class="peppers-pin-pulse" style="position:absolute;inset:0;border-radius:9999px;background:#3b82f6;"></span>
          <span style="position:relative;width:12px;height:12px;border-radius:9999px;background:#3b82f6;border:2.5px solid #ffffff;box-shadow:0 0 14px rgba(59,130,246,0.9);"></span>
        </div>
      `,
    });
  }

  if (variant === "hq") {
    return L.divIcon({
      className: "",
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -12],
      html: `
        <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
          <span class="peppers-pin-pulse" style="position:absolute;inset:0;border-radius:9999px;background:#f59e0b;"></span>
          <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#f59e0b;border:2.5px solid #09090b;box-shadow:0 0 14px rgba(245,158,11,0.95);"></span>
        </div>
      `,
    });
  }

  if (variant === "nearest") {
    return L.divIcon({
      className: "",
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      popupAnchor: [0, -11],
      html: `
        <div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;">
          <span class="peppers-pin-pulse" style="position:absolute;inset:0;border-radius:9999px;background:#10b981;"></span>
          <span style="position:relative;width:13px;height:13px;border-radius:9999px;background:#10b981;border:2.5px solid #09090b;box-shadow:0 0 14px rgba(16,185,129,0.95);"></span>
        </div>
      `,
    });
  }

  return L.divIcon({
    className: "",
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -9],
    html: `
      <div style="width:16px;height:16px;display:flex;align-items:center;justify-content:center;">
        <span style="width:11px;height:11px;border-radius:9999px;background:#ff3b30;border:2px solid #09090b;box-shadow:0 0 10px rgba(255,59,48,0.85);"></span>
      </div>
    `,
  });
}

export default function BranchesLeafletMap({
  branches,
  userCoords,
  nearestIds = [],
  distanceMap,
  focusBranch,
}: BranchesLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Map<string, L.Marker>>(new Map());

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [28.75, 77.6],
      zoom: 9,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OSM</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 19,
      }
    ).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  const fitAllMarkers = () => {
    const map = mapRef.current;
    if (!map) return;
    const points: L.LatLngExpression[] = branches.map((b) => [b.lat, b.lng]);
    if (userCoords) points.push([userCoords.lat, userCoords.lng]);
    if (points.length === 0) return;

    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
  };

  // Sync branch markers & user marker
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const newMarkerMap = new Map<string, L.Marker>();
    const nearestSet = new Set(nearestIds);

    for (const branch of branches) {
      const variant = branch.isHQ
        ? "hq"
        : nearestSet.has(branch.id)
        ? "nearest"
        : "default";

      const dist = distanceMap?.get(branch.id);
      const directionsUrl = getBranchDirectionsUrl(branch);

      const badgeHtml = branch.isHQ
        ? `<span style="display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;background:rgba(245,158,11,0.2);border:1px solid rgba(245,158,11,0.5);color:#fcd34d;font-size:9px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;">HQ</span>`
        : nearestSet.has(branch.id)
        ? `<span style="display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;background:rgba(16,185,129,0.2);border:1px solid rgba(16,185,129,0.5);color:#6ee7b7;font-size:9px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;">Nearest</span>`
        : "";

      const distanceHtml =
        typeof dist === "number"
          ? `<div style="margin-top:4px;font-size:11px;font-weight:700;color:#34d399;">~${escapeHtml(
              formatDistance(dist)
            )} away</div>`
          : "";

      const popupHtml = `
        <div style="min-width:170px;">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:2px;">
            <strong style="font-size:13px;font-weight:800;color:#ffffff;">${escapeHtml(
              branch.name
            )}</strong>
            ${badgeHtml}
          </div>
          <div style="margin-top:2px;font-size:11px;color:rgba(255,255,255,0.55);">${escapeHtml(
            branch.state
          )}, India</div>
          ${distanceHtml}
          <a
            href="${escapeHtml(directionsUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            style="display:inline-flex;align-items:center;justify-content:center;width:100%;margin-top:10px;padding:6px 10px;border-radius:8px;background:#ff3b30;color:#ffffff;font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;"
          >
            Get Directions ↗
          </a>
        </div>
      `;

      const marker = L.marker([branch.lat, branch.lng], {
        icon: createPinIcon(variant),
        zIndexOffset: branch.isHQ ? 600 : nearestSet.has(branch.id) ? 500 : 100,
      })
        .bindPopup(popupHtml)
        .addTo(layer);

      newMarkerMap.set(branch.id, marker);
    }

    if (userCoords) {
      L.marker([userCoords.lat, userCoords.lng], {
        icon: createPinIcon("user"),
        zIndexOffset: 900,
      })
        .bindPopup(
          `<div style="font-size:12px;font-weight:800;color:#60a5fa;">You are here</div>`
        )
        .addTo(layer);
    }

    markerMapRef.current = newMarkerMap;

    if (!focusBranch) {
      const points: L.LatLngExpression[] = branches.map((b) => [b.lat, b.lng]);
      if (userCoords) points.push([userCoords.lat, userCoords.lng]);
      if (points.length > 0) {
        map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 13 });
      }
    }
  }, [branches, userCoords, nearestIds, distanceMap, focusBranch]);

  // Smoothly fly to a specific branch when clicked from the list
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusBranch) return;
    map.flyTo([focusBranch.lat, focusBranch.lng], 13, { duration: 0.7 });
    const marker = markerMapRef.current.get(focusBranch.id);
    if (marker) {
      marker.openPopup();
    }
  }, [focusBranch]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl">
      <div
        ref={containerRef}
        className="peppers-leaflet-map h-[380px] sm:h-[440px] lg:h-[480px] w-full z-10"
        aria-label={`Interactive map showing ${branches.length} Pepper's Pizza branches`}
      />

      {/* Compact Top-Right Reset View Button */}
      <button
        type="button"
        onClick={fitAllMarkers}
        className="absolute top-3 right-3 z-[400] inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/80 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-white/85 backdrop-blur-md transition-colors hover:border-primary-red hover:bg-primary-red hover:text-white"
      >
        <RotateCcw size={12} />
        Fit All ({branches.length})
      </button>

      {/* Bottom-Left Legend */}
      <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-black/80 px-3 py-2 text-[10px] font-bold text-white/75 backdrop-blur-md">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-primary-red shadow-[0_0_8px_#ff3b30]" />
          Branch
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]" />
          HQ
        </span>
        {nearestIds.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
            Nearest
          </span>
        )}
        {userCoords && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_#3b82f6]" />
            You
          </span>
        )}
      </div>
    </div>
  );
}
