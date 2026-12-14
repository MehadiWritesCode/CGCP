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

// app/(auth)/register/page.tsx
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { RegisterForm } from "@/components/auth/register/RegisterForm";
import { getT } from "@/lib/i18n/server";

export default async function RegisterPage() {
  const t = await getT();

  return (
    <div className="w-full max-w-md">
      <Card className="w-full shadow-none border-0 sm:border sm:border-gray-200 sm:shadow-sm lg:border-0 lg:shadow-none lg:bg-transparent rounded-none sm:rounded-2xl">
        {" "}
        <CardHeader className="space-y-1 pb-4 pt-6 px-5 sm:px-6">
          <h1 className="text-2xl font-semibold text-gray-900">
            {t("register.title")}
          </h1>
          <p className="text-sm text-gray-500">{t("register.subtitle")}</p>
        </CardHeader>
        <CardContent className="px-5 sm:px-6 pb-6">
          <RegisterForm />
        </CardContent>
      </Card>
    </div>
  );
}
