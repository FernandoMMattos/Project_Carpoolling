"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import ScheduleGrid from "@/components/profile/ScheduleGrid";
import type { Schedule } from "@/types";
import WeekCalendar from "@/components/profile/WeekCalendar";

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api
      .get<Schedule[]>("/api/schedules")
      .then(setSchedules)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Erro ao carregar horários",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Carregando...</p>;
  if (error) return <p>{error}</p>;

  async function reload() {
    try {
      const updated = await api.get<Schedule[]>("/api/schedules");
      setSchedules(updated);
    } catch {
      console.error("Erro ao carregar Calendario.");
    }
  }

  return (
    <div>
      <WeekCalendar schedules={schedules} />
      <button onClick={() => setOpen(true)}>Mude a sua grade semanal</button>
      {open && (
        <>
          <style>{`
            .modal-card {
              background: #111;
              border-radius: 8px;
              padding: 24px;
              width: 90%;
              max-width: 800px;
              max-height: 90vh;
              overflow-y: auto;
              position: relative;
            }
            @media (max-width: 640px) {
              .modal-card {
                width: 100%;
                max-width: 100%;
                border-radius: 0;
                padding: 12px;
                max-height: 100dvh;
                align-self: stretch;
              }
            }
          `}</style>

          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
            }}
            onClick={() => setOpen(false)}
          >
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setOpen(false)}
                style={{ position: "absolute", top: 12, right: 12 }}
              >
                Fechar
              </button>
              <ScheduleGrid initialSchedules={schedules} onSave={reload} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
