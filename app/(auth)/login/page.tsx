// app/(auth)/login/page.tsx
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LoginForm } from "@/components/auth/login/LoginForm";

export const metadata = {
  title: "লগইন | CGCP",
  description: "আপনার অ্যাকাউন্টে প্রবেশ করুন",
};

export default function LoginPage() {
  return (
    <Card className="w-full shadow-sm border border-gray-200">
      <CardHeader className="space-y-1 pb-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-md bg-green-600 flex items-center justify-center">
            <span className="text-white text-sm font-bold">স</span>
          </div>
          <span className="text-sm font-semibold text-gray-700 tracking-wide">
            CGCP
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-gray-900">স্বাগতম</h1>
        <p className="text-sm text-gray-500">আপনার অ্যাকাউন্টে প্রবেশ করুন</p>
      </CardHeader>

      <CardContent>
        <LoginForm />
      </CardContent>
    </Card>
  );
}
