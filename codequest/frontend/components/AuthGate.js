"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthProvider, useAuth } from "../context/AuthContext";
import AppShell from "./AppShell";

const PUBLIC_PATHS = ["/login", "/register"];

function Gate({ children }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isPublicPath = PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    if (loading) return;
    if (!user && !isPublicPath) {
      router.replace("/login");
    } else if (user && isPublicPath) {
      router.replace("/");
    }
  }, [loading, user, isPublicPath, router]);

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-cq-bgSoft">
        <p className="text-cq-gray font-bold font-display">Loading CodeQuest…</p>
      </div>
    );
  }

  if (isPublicPath) {
    if (user) return null; // about to redirect
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-cq-bgSoft px-4">{children}</div>
    );
  }

  if (!user) return null; // about to redirect

  return <AppShell>{children}</AppShell>;
}

export default function AuthGate({ children }) {
  return (
    <AuthProvider>
      <Gate>{children}</Gate>
    </AuthProvider>
  );
}
