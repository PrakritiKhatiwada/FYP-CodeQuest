"use client";

import { AppDataProvider, useAppData } from "../context/AppDataContext";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import TopBar from "./TopBar";
import RightPanel from "./RightPanel";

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
            {loading ? (
              <div className="flex-1 flex items-center justify-center py-24 text-cq-gray font-bold font-display">
                Loading CodeQuest…
              </div>
            ) : (
              children
            )}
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
