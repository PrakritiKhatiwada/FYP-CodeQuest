"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [modules, setModules] = useState(null);
  const [progress, setProgress] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      setError(null);
      const [modulesRes, progressRes, metaRes] = await Promise.all([
        api.getModules(),
        api.getProgress(),
        api.getMeta(),
      ]);
      setModules(modulesRes);
      setProgress(progressRes);
      setMeta(metaRes);
    } catch (e) {
      setError(e.message || "Couldn't reach the CodeQuest API");
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshProgress = useCallback(async () => {
    try {
      const [modulesRes, progressRes] = await Promise.all([api.getModules(), api.getProgress()]);
      setModules(modulesRes);
      setProgress(progressRes);
    } catch (e) {
      setError(e.message || "Couldn't reach the CodeQuest API");
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return (
    <AppDataContext.Provider value={{ modules, progress, meta, loading, error, refreshProgress, reload: loadAll }}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
