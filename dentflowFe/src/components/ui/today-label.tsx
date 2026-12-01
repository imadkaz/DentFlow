"use client";

import { useEffect, useState } from "react";

export function TodayLabel() {
  const [today, setToday] = useState<string>("");

  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  return (
    <span className="font-mono text-xs text-text">{today || "—"}</span>
  );
}