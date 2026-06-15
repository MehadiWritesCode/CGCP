import { MessageState } from "@/app/admin/departments/[id]/types";

interface MessageBannerProps {
  message: MessageState;
}

export function MessageBanner({ message }: MessageBannerProps) {
  if (!message) return null;

  return (
    <div
      className={`p-4 rounded-lg ${
        message.type === "success"
          ? "bg-green-50 text-green-800 border border-green-200"
          : "bg-red-50 text-red-800 border border-red-200"
      }`}
    >
      {message.text}
    </div>
  );
}
