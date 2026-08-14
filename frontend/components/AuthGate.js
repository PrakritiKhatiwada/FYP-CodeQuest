"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthProvider, useAuth } from "../context/AuthContext";
import AppShell from "./AppShell";

const PUBLIC_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"];

function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-cq-grayLight/70 ${className}`} />;
}

function AuthLoadingSkeleton() {
  return (
    <div className="w-full min-h-screen flex bg-cq-bgSoft">
      <div className="hidden lg:flex flex-col gap-4 w-64 p-4 border-r border-cq-grayLight/40">
        <Bone className="h-8 w-32" />
        <Bone className="h-10 w-full" />
        <Bone className="h-10 w-full" />
        <Bone className="h-10 w-full" />
        <Bone className="h-10 w-full" />
      </div>
      <div className="flex-1 flex flex-col gap-6 p-6 max-w-3xl mx-auto w-full">
        <div className="flex flex-col gap-2">
          <Bone className="h-7 w-48" />
          <Bone className="h-4 w-72" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Bone className="h-24 w-full rounded-2xl" />
          <Bone className="h-24 w-full rounded-2xl" />
        </div>
        <Bone className="h-40 w-full rounded-2xl" />
      </div>
    </div>
  );
}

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
      router.replace("/");
    } else if (user && !isAdminPath && !isPublicPath && user.role === "admin") {
      router.replace("/admin");
    }
  }, [loading, user, isPublicPath, isAdminPath, router]);

  if (loading) {
    return <AuthLoadingSkeleton />;
  }

  if (isPublicPath) {
    if (user) return null;
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-cq-bgSoft px-4">{children}</div>
    );
  }

  if (!user) return null;

  if (isAdminPath) {
    if (user.role !== "admin") return null;
    return children;
  }

  if (user.role === "admin") return null;

  return <AppShell>{children}</AppShell>;
}

export default function AuthGate({ children }) {
  return (
    <AuthProvider>
      <Gate>{children}</Gate>
    </AuthProvider>
  );
}