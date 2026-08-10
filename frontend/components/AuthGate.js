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
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  useEffect(() => {
    if (loading) return;
    if (!user && !isPublicPath) {
      router.replace("/login");
    } else if (user && isPublicPath) {
      router.replace(user.role === "admin" ? "/admin" : "/");
    } else if (user && isAdminPath && user.role !== "admin") {
      // A logged-in non-admin can't see the admin area.
      router.replace("/");
    } else if (user && !isAdminPath && !isPublicPath && user.role === "admin") {
      // Keep admins in their own area rather than the student app.
      router.replace("/admin");
    }
  }, [loading, user, isPublicPath, isAdminPath, router]);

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

  if (isAdminPath) {
    if (user.role !== "admin") return null; // about to redirect
    return children;
  }

  if (user.role === "admin") return null; // about to redirect to /admin

  return <AppShell>{children}</AppShell>;
}

export default function AuthGate({ children }) {
  return (
    <AuthProvider>
      <Gate>{children}</Gate>
    </AuthProvider>
  );
}
