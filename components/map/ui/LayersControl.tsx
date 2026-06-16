"use client";

import { AlertTriangle, Flame } from "lucide-react";
import { LAYER_CONFIG } from "../lib/constants";
import type { ActiveLayers } from "../types/types";

type Props = {
  activeLayers: ActiveLayers;
  showHeatmap: boolean;
  onToggleLayer: (key: string) => void;
  onToggleHeatmap: () => void;
  onSOS: () => void;
};

export function LayerControls({
  activeLayers,
  showHeatmap,
  onToggleLayer,
  onToggleHeatmap,
  onSOS,
}: Props) {
  const sosBtn = (size: number, hidden: string) => (
    <button
      type="button"
      onClick={onSOS}
      aria-label="জরুরি সেবা"
      className={`${hidden} flex-col items-center justify-center gap-0.5 text-white`}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "#E24B4A",
        border: "3px solid white",
        boxShadow: "0 4px 16px rgba(226,75,74,0.45)",
        display: undefined, // controlled by hidden class
      }}
    >
      <AlertTriangle size={size === 56 ? 18 : 16} />
      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.5 }}>
        SOS
      </span>
    </button>
  );

  const layerButtons = (extraClass = "") => (
    <div
      className={`flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-lg shadow-black/10 border border-white/60 px-2 py-1.5 ${extraClass}`}
    >
      {LAYER_CONFIG.map(({ key, label, emoji, color }) => {
        const active = activeLayers[key as keyof ActiveLayers];
        return (
          <button
            key={key}
            type="button"
            onClick={() => onToggleLayer(key)}
            style={
              active
                ? { background: color, color: "white", borderColor: color }
                : {}
            }
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all ${
              active
                ? "border-transparent shadow-sm"
                : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            <span>{emoji}</span>
            <span className="hidden xs:inline sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );

  const heatmapBtn = (extraClass = "") => (
    <button
      type="button"
      onClick={onToggleHeatmap}
      aria-label="Crime heatmap"
      className={`w-10 h-10 rounded-xl border shadow-lg shadow-black/10 flex items-center justify-center transition-all backdrop-blur-sm ${
        showHeatmap
          ? "bg-red-500 border-red-500 text-white shadow-red-200"
          : "bg-white/90 border-white/60 text-gray-600 hover:text-red-500"
      } ${extraClass}`}
    >
      <Flame className="w-4 h-4" />
    </button>
  );

  return (
    <>
      {/* ── Mobile ── */}
      <div className="sm:hidden absolute bottom-3 left-3 right-3 z-[1000] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onSOS}
          aria-label="জরুরি সেবা"
          className="flex flex-col items-center justify-center gap-0.5 text-white shrink-0"
          style={{
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: "#E24B4A",
            border: "3px solid white",
            boxShadow: "0 4px 16px rgba(226,75,74,0.45)",
          }}
        >
          <AlertTriangle size={16} />
          <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.5 }}>
            SOS
          </span>
        </button>

        {layerButtons("flex-1 justify-center")}
        {heatmapBtn("shrink-0 !w-[52px] !h-[52px] !rounded-xl")}
      </div>

      {/* ── Desktop: SOS ── */}
      <button
        type="button"
        onClick={onSOS}
        aria-label="জরুরি সেবা"
        className="hidden sm:flex flex-col items-center justify-center gap-0.5 absolute bottom-4 left-3 z-[1000] text-white"
        style={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "#E24B4A",
          border: "3px solid white",
          boxShadow: "0 4px 16px rgba(226,75,74,0.45)",
        }}
      >
        <AlertTriangle size={18} />
        <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.5 }}>
          SOS
        </span>
      </button>

      {/* ── Desktop: Layer toggles ── */}
      <div className="hidden sm:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-[1000]">
        {layerButtons()}
      </div>

      {/* ── Desktop: Heatmap ── */}
      <div className="hidden sm:flex absolute bottom-[60px] right-3 z-[1000]">
        {heatmapBtn()}
      </div>
    </>
  );
}
