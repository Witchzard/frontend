"use client";

import { useEffect, useState } from "react";
import { API_BASE } from "./api";

export interface StreamEvent {
  event_id?: number;
  case_id?: number | null;
  step_name?: string;
  from_state?: string | null;
  to_state?: string | null;
  duration_ms?: number;
  timestamp?: string;
  payload?: Record<string, unknown>;
}

export function useAgentStream() {
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource(`${API_BASE}/api/stream/events`);
    es.onopen = () => setConnected(true);
    es.onmessage = (msg) => {
      try {
        const parsed = JSON.parse(msg.data);
        if (parsed.type === "connected") {
          setConnected(true);
          return;
        }
        setEvents((prev) => [parsed, ...prev].slice(0, 40));
      } catch {
        // ignore keepalives
      }
    };
    es.onerror = () => setConnected(false);
    return () => es.close();
  }, []);

  return { events, connected };
}
