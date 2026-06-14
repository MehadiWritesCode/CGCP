import { AlertTriangle } from "lucide-react";

export function EmergencyBanner() {
  return (
    <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
      <AlertTriangle className="w-5 h-5 text-red-600" />
      <div>
        <h3 className="font-semibold text-red-900">জরুরি রিপোর্ট</h3>
        <p className="text-sm text-red-700">
          এই রিপোর্টটি জরুরি হিসাবে চিহ্নিত করা হয়েছে
        </p>
      </div>
    </div>
  );
}
