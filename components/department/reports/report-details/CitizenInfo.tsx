import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone, User } from "lucide-react";

interface Citizen {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
}

interface CitizenInfoProps {
  citizen: Citizen;
}

export function CitizenInfo({ citizen }: CitizenInfoProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-5 h-5" />
          নাগরিক তথ্য
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="text-sm text-gray-600">নাম</p>
          <p className="font-medium text-gray-900">{citizen.name}</p>
        </div>
        {citizen.phone && (
          <div>
            <p className="text-sm text-gray-600">ফোন</p>
            <a
              href={`tel:${citizen.phone}`}
              className="font-medium text-green-600 hover:text-green-700 flex items-center gap-2"
            >
              <Phone className="w-4 h-4" />
              {citizen.phone}
            </a>
          </div>
        )}
        {citizen.email && (
          <div>
            <p className="text-sm text-gray-600">ইমেইল</p>
            <a
              href={`mailto:${citizen.email}`}
              className="font-medium text-green-600 hover:text-green-700 flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              {citizen.email}
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
