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

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin } from "lucide-react";

interface Location {
  address: string;
  division: string;
  district: string;
  upazila: string;
  union_or_ward: string;
}

interface ReportLocationProps {
  location: Location;
}

export function ReportLocation({ location }: ReportLocationProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          অবস্থান
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div>
          <p className="text-gray-600">ঠিকানা</p>
          <p className="font-medium text-gray-900">{location.address}</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-gray-600">বিভাগ</p>
            <p className="font-medium text-gray-900">{location.division}</p>
          </div>
          <div>
            <p className="text-gray-600">জেলা</p>
            <p className="font-medium text-gray-900">{location.district}</p>
          </div>
          <div>
            <p className="text-gray-600">উপজেলা</p>
            <p className="font-medium text-gray-900">{location.upazila}</p>
          </div>
          <div>
            <p className="text-gray-600">ইউনিয়ন</p>
            <p className="font-medium text-gray-900">
              {location.union_or_ward}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
