"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { User } from "@/lib/types";
import { Loader2 } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setCurrentUser(data.user);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleUserSwitch = (newUser: User) => {
    setCurrentUser(newUser);
    const roleMap: Record<string, string> = {
      SYSTEM_ADMIN: "/dashboard/admin",
      ETEEAP_DIRECTOR: "/dashboard/director",
      OFFICE_STAFF: "/dashboard/staff",
      TEACHER: "/dashboard/teacher",
      STUDENT: "/dashboard/student",
    };
    const targetPath = roleMap[newUser.role] || "/dashboard/student";
    if (typeof window !== "undefined") {
      if (window.location.pathname === targetPath) {
        window.location.reload();
      } else {
        window.location.href = targetPath;
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-blue-900" />
          <p className="text-sm font-medium">Loading PalSU ETEEAP Session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-slate-900 relative">
      {/* Background Watermark for Dashboard pages */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-[0.04] mix-blend-multiply print:hidden"
        style={{ backgroundImage: "url('/palsu-bg.jpg')" }}
        aria-hidden="true"
      />
      <div className="relative z-10">
        <Navbar
          currentUser={currentUser}
          onUserSwitch={handleUserSwitch}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        <div className="flex">
          <Sidebar
            currentUser={currentUser}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          <main className="flex-1 lg:pl-64 min-w-0 transition-all">
            <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
