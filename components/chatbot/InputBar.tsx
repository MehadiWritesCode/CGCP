"use client";

import { Send, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Props {
  value: string;
  loading: boolean;
  onChange: (val: string) => void;
  onSend: () => void;
  onFocusRef?: (el: HTMLInputElement | null) => void;
}

export default function InputBar({
  value,
  loading,
  onChange,
  onSend,
  onFocusRef,
}: Props) {
  return (
    <div className="bg-white border-t border-gray-100 px-3 py-2.5 shrink-0">
      <div className="flex items-center gap-2 max-w-3xl mx-auto">
        <Input
          ref={onFocusRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          placeholder="আপনার প্রশ্ন লিখুন..."
          className="flex-1 h-11 rounded-xl border-gray-200 text-sm bg-gray-50 focus:bg-white"
          disabled={loading}
        />
        <button
          onClick={onSend}
          disabled={loading || !value.trim()}
          className="w-11 h-11 rounded-xl bg-green-600 hover:bg-green-700 disabled:bg-gray-200 flex items-center justify-center shrink-0 transition-colors"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 text-white animate-spin" />
          ) : (
            <Send className="w-4 h-4 text-white" />
          )}
        </button>
      </div>
      <p className="text-center text-[10px] text-gray-300 mt-1.5">
        AI ভুল তথ্য দিতে পারে — গুরুত্বপূর্ণ বিষয়ে বিশেষজ্ঞের পরামর্শ নিন
      </p>
    </div>
  );
}
