"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function DashboardRootPage() {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/session")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return;
        }
        const data = await res.json();
        if (data.user) {
          const role = data.user.role;
          if (role === "SYSTEM_ADMIN") router.push("/dashboard/admin");
          else if (role === "ETEEAP_DIRECTOR") router.push("/dashboard/director");
          else if (role === "OFFICE_STAFF") router.push("/dashboard/staff");
          else if (role === "TEACHER") router.push("/dashboard/teacher");
          else router.push("/dashboard/student");
        } else {
          router.replace("/login");
        }
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  return (
    <div className="flex h-64 items-center justify-center">
      <div className="flex flex-col items-center gap-2 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin text-blue-900" />
        <p className="text-sm font-medium">Navigating to your Role Portal...</p>
      </div>
    </div>
  );
}
