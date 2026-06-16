"use client";

import { Search, Navigation, MapPin, ChevronDown, X } from "lucide-react";
import type { NominatimResult } from "../types/types";

type Props = {
  startQuery: string;
  destQuery: string;
  startSuggestions: NominatimResult[];
  destSuggestions: NominatimResult[];
  showDest: boolean;
  locating: boolean;
  onStartInput: (v: string) => void;
  onDestInput: (v: string) => void;
  onSelectStart: (p: NominatimResult) => void;
  onSelectDest: (p: NominatimResult) => void;
  onLocate: () => void;
  onShowDest: () => void;
  onClearDest: () => void;
};

export function SearchPanel({
  startQuery,
  destQuery,
  startSuggestions,
  destSuggestions,
  showDest,
  locating,
  onStartInput,
  onDestInput,
  onSelectStart,
  onSelectDest,
  onLocate,
  onShowDest,
  onClearDest,
}: Props) {
  return (
    <div className="absolute top-3 left-3 right-3 sm:left-auto sm:right-3 sm:w-[300px] z-[1000] flex flex-col gap-2">
      {/* Start input */}
      <div className="relative">
        <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg shadow-black/10 border border-white/50 px-3">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            type="text"
            value={startQuery}
            onChange={(e) => onStartInput(e.target.value)}
            placeholder="এলাকা বা ঠিকানা খুঁজুন..."
            className="w-full h-11 text-sm outline-none bg-transparent placeholder:text-gray-400 min-w-0"
          />
          <button
            type="button"
            onClick={onLocate}
            aria-label="আমার অবস্থান"
            className={`shrink-0 p-1.5 rounded-xl transition-colors ${
              locating
                ? "text-blue-600 animate-pulse"
                : "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
            }`}
          >
            <Navigation className="w-4 h-4" />
          </button>
        </div>

        {startSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl shadow-black/10 border border-gray-100 overflow-hidden z-[1001]">
            {startSuggestions.map((p, i) => (
              <div
                key={p.place_id}
                onClick={() => onSelectStart(p)}
                className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                  i > 0 ? "border-t border-gray-50" : ""
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="text-sm text-gray-700 truncate">
                  {p.display_name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dest toggle / input */}
      {!showDest ? (
        <button
          type="button"
          onClick={onShowDest}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition-colors pl-1 w-fit"
        >
          <ChevronDown className="w-3.5 h-3.5" />
          গন্তব্য যোগ করুন
        </button>
      ) : (
        <div className="relative">
          <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg shadow-black/10 border border-white/50 px-3">
            <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
            <input
              type="text"
              value={destQuery}
              onChange={(e) => onDestInput(e.target.value)}
              placeholder="গন্তব্য..."
              className="w-full h-11 text-sm outline-none bg-transparent placeholder:text-gray-400 min-w-0"
            />
            <button
              type="button"
              onClick={onClearDest}
              className="shrink-0 p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="গন্তব্য মুছুন"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {destSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl shadow-black/10 border border-gray-100 overflow-hidden z-[1001]">
              {destSuggestions.map((p, i) => (
                <div
                  key={p.place_id}
                  onClick={() => onSelectDest(p)}
                  className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                    i > 0 ? "border-t border-gray-50" : ""
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="text-sm text-gray-700 truncate">
                    {p.display_name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
