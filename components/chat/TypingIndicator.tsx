"use client";

interface TypingIndicatorProps {
  visible: boolean;
  label?: string;
}

export function TypingIndicator({ visible, label }: TypingIndicatorProps) {
  if (!visible) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-neutral-500">
      <div className="flex gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:-0.3s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" />
      </div>
      <span>{label ? `${label} লিখছেন...` : "লিখছেন..."}</span>
    </div>
  );
}
