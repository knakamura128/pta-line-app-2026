"use client";

import { useState } from "react";
import { progressSamples, progressTotals } from "./progress-data";

export function useProgressSamples() {
  const [activities, setActivities] = useState(progressSamples);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = activities.find((activity) => activity.id === activeId);
  function change(id: string, delta: number) {
    setActivities((current) => current.map((activity) => activity.id === id ? { ...activity, applied: Math.max(0, activity.applied + delta) } : activity));
  }
  function simulate() {
    const target = activities.find((activity) => activity.applied < activity.target);
    if (target) change(target.id, 1);
  }
  function reset() { setActivities(progressSamples); setActiveId(null); }
  return { activities, active, setActiveId, change, simulate, reset, totals: progressTotals(activities) };
}
