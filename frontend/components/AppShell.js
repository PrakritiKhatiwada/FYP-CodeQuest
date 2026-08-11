"use client";

import { AppDataProvider, useAppData } from "../context/AppDataContext";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import TopBar from "./TopBar";
import RightPanel from "./RightPanel";

function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-cq-grayLight/70 ${className}`} />;
}

function ContentSkeleton() {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      {/* Page header */}
      <div className="flex flex-col gap-2">
        <Bone className="h-7 w-48" />
        <Bone className="h-4 w-72" />
      </div>

      {/* Stat / summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Bone className="h-20 w-full rounded-2xl" />
        <Bone className="h-20 w-full rounded-2xl" />
        <Bone className="h-20 w-full rounded-2xl" />
        <Bone className="h-20 w-full rounded-2xl" />
      </div>

      {/* Main content block */}
      <div className="flex flex-col gap-3">
        <Bone className="h-4 w-32" />
        <Bone className="h-16 w-full rounded-2xl" />
        <Bone className="h-16 w-full rounded-2xl" />
        <Bone className="h-16 w-full rounded-2xl" />
      </div>
    </div>
  );
}

function Shell({ children }) {
  const { loading, error } = useAppData();

  return (
    <div className="w-full min-h-screen flex justify-center bg-cq-bgSoft">
      <div className="w-full max-w-shell flex">
        <Sidebar />

        <div className="flex-1 flex flex-col min-h-screen bg-white lg:bg-transparent">
          <div className="lg:hidden">
            <TopBar />
          </div>

          <div className="flex-1 overflow-y-auto cq-scroll">
            {error && (
              <div className="mx-4 mt-4 px-4 py-3 rounded-xl bg-[#FFDFE0] text-cq-redDark font-bold text-sm">
                Couldn't reach the CodeQuest API at the configured URL. Make sure the NestJS backend is running (see
                README) — {error}
              </div>
            )}
            {loading ? <ContentSkeleton /> : children}
          </div>

          <BottomNav />
        </div>

        <RightPanel />
      </div>
    </div>
  );
}

export default function AppShell({ children }) {
  return (
    <AppDataProvider>
      <Shell>{children}</Shell>
    </AppDataProvider>
  );
}