"use client";

/*
 * CGCP - Citizen-Government Connect Platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { useState, useRef, useEffect, useMemo } from "react";
import Fuse from "fuse.js";
import { ChevronDown, Search, X } from "lucide-react";
import { useT } from "@/lib/i18n/client";

interface Option {
  value: string;
  label: string;
  labelEn?: string;
}

interface SearchableSelectProps {
  options: Option[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder,
  disabled = false,
  error = false,
}: SearchableSelectProps) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const fuse = useMemo(
    () =>
      new Fuse(options, {
        keys: ["label", "labelEn"],
        threshold: 0.25,
        ignoreLocation: true,
        minMatchCharLength: 2,
      }),
    [options],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;

    const ranked = options
      .map((o) => {
        const names = [o.label.toLowerCase(), (o.labelEn ?? "").toLowerCase()];
        if (names.some((n) => n.startsWith(q))) return { o, rank: 0 };
        if (names.some((n) => n.includes(q))) return { o, rank: 1 };
        return { o, rank: -1 };
      })
      .filter((x) => x.rank >= 0)
      .sort((a, b) => a.rank - b.rank)
      .map((x) => x.o);

    if (ranked.length > 0) return ranked;
    return fuse.search(q).map((r) => r.item);
  }, [query, options, fuse]);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelect(val: string) {
    onChange(val);
    setOpen(false);
    setQuery("");
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange("");
    setQuery("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (results.length > 0) handleSelect(results[0].value);
    }
    if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
      inputRef.current?.blur();
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <div
        onClick={() => {
          if (disabled) return;
          setOpen(true);
          inputRef.current?.focus();
        }}
        className={`w-full h-11 px-3 rounded-xl border text-sm flex items-center gap-2 transition-all bg-white
          ${error ? "border-red-300 bg-red-50" : "border-gray-200"}
          ${disabled ? "opacity-50 cursor-not-allowed bg-gray-50" : "hover:border-gray-300 cursor-text"}
          ${open ? "border-green-400 ring-2 ring-green-100" : ""}
        `}
      >
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          disabled={disabled}
          value={open ? query : (selected?.label ?? "")}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={
            open && selected
              ? selected.label
              : (placeholder ?? t("common.select"))
          }
          autoComplete="off"
          className="flex-1 min-w-0 bg-transparent outline-none text-gray-900 placeholder:text-gray-400 disabled:cursor-not-allowed"
        />
        <div className="flex items-center gap-1 shrink-0">
          {(selected || query) && !disabled && (
            <span
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClear}
              className="p-0.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </div>
      </div>

      {open && !disabled && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
          <ul className="max-h-52 overflow-y-auto py-1">
            {results.length === 0 ? (
              <li className="px-4 py-3 text-sm text-gray-400 text-center">
                {t("common.noResults")}
              </li>
            ) : (
              results.map((opt) => (
                <li
                  key={opt.value}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelect(opt.value)}
                  className={`px-4 py-2.5 text-sm cursor-pointer flex items-center justify-between transition-colors
                    ${opt.value === value ? "bg-green-50 text-green-700 font-medium" : "text-gray-700 hover:bg-gray-50"}
                  `}
                >
                  <span>{opt.label}</span>
                  {opt.labelEn && (
                    <span className="text-xs text-gray-400">{opt.labelEn}</span>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
