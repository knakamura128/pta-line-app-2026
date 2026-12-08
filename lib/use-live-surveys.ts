"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type BoardSurvey = {
  id: string;
  slug: string;
  title: string;
  committee: string;
  description: string;
  workDetails: string;
  eventStartDate?: string | null;
  eventEndDate?: string | null;
  eventStartTime?: string | null;
  eventEndTime?: string | null;
  startsAt: string;
  endsAt: string;
  closeAt: string;
  capacity: number;
  currentApplications: number;
  isClosed: boolean;
  status: string;
  selectionTitle?: string | null;
  selectionChoices?: { label: string; capacity: number; currentCount: number }[];
};

export function useLiveSurveys() {
  const [surveys, setSurveys] = useState<BoardSurvey[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const refreshRef = useRef<() => void>(() => {});
  const refresh = useCallback(() => refreshRef.current(), []);

  useEffect(() => {
    let disposed = false;
    let controller: AbortController | null = null;

    async function load() {
      if (controller || disposed) return;
      controller = new AbortController();
      const activeController = controller;
      const timeout = window.setTimeout(() => activeController.abort(), 15000);
      setRefreshing(true);
      try {
        const response = await fetch("/api/surveys", { cache: "no-store", signal: activeController.signal });
        if (!response.ok) throw new Error("募集情報を更新できませんでした。");
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new Error("募集情報を読み取れませんでした。");
        if (disposed) return;
        setSurveys(data);
        setUpdatedAt(new Date());
        setError(null);
      } catch {
        if (!disposed) setError("募集情報を更新できませんでした。通信状況を確認して、再更新してください。");
      } finally {
        window.clearTimeout(timeout);
        controller = null;
        if (!disposed) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    function refreshWhenVisible() {
      if (document.visibilityState === "visible") void load();
    }
    refreshRef.current = () => { void load(); };
    void load();
    const interval = window.setInterval(refreshWhenVisible, 10000);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshWhenVisible);
    window.addEventListener("online", refreshWhenVisible);
    return () => {
      disposed = true;
      controller?.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshWhenVisible);
      window.removeEventListener("online", refreshWhenVisible);
    };
  }, []);

  return { surveys, loading, refreshing, error, updatedAt, refresh };
}
