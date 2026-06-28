"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { DayOfWeek, Role, Schedule } from "@/types";

interface Entry {
  role: Role;
  departure_time: string;
  return_time: string;
  departure_is_biweekly: boolean;
  departure_time_alt: string;
  return_is_biweekly: boolean;
  return_time_alt: string;
  biweekly_parity: "ODD" | "EVEN" | "";
}

interface DayState {
  day: DayOfWeek;
  label: string;
  active: boolean;
  entries: Entry[];
}

const DAYS: { key: DayOfWeek; label: string }[] = [
  { key: "MONDAY", label: "Segunda-feira" },
  { key: "TUESDAY", label: "Terça-feira" },
  { key: "WEDNESDAY", label: "Quarta-feira" },
  { key: "THURSDAY", label: "Quinta-feira" },
  { key: "FRIDAY", label: "Sexta-feira" },
  { key: "SATURDAY", label: "Sábado" },
];

const EMPTY_ENTRY: Entry = {
  role: "PASSENGER",
  departure_time: "",
  return_time: "",
  departure_is_biweekly: false,
  departure_time_alt: "",
  return_is_biweekly: false,
  return_time_alt: "",
  biweekly_parity: "",
};

function buildDays(schedules: Schedule[]): DayState[] {
  return DAYS.map(({ key, label }) => {
    const saved = schedules.filter((s) => s.day_of_week === key);
    return {
      day: key,
      label,
      active: saved.length > 0,
      entries:
        saved.length > 0
          ? saved.map((s) => ({
              role: s.role,
              departure_time: s.departure_time,
              return_time: s.return_time,
              departure_is_biweekly: !!s.departure_time_alt,
              departure_time_alt: s.departure_time_alt ?? "",
              return_is_biweekly: !!s.return_time_alt,
              return_time_alt: s.return_time_alt ?? "",
              biweekly_parity: (s.biweekly_parity as "ODD" | "EVEN") ?? "",
            }))
          : [{ ...EMPTY_ENTRY }],
    };
  });
}

interface Props {
  initialSchedules: Schedule[];
  onSave?: () => void;
}

export default function ScheduleGrid({ initialSchedules, onSave }: Props) {
  const [days, setDays] = useState<DayState[]>(buildDays(initialSchedules));
  const [saving, setSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  function toggleField(
    day: DayOfWeek,
    index: number,
    field: "departure" | "return",
  ) {
    setDays((prev) =>
      prev.map((d) => {
        if (d.day !== day) return d;
        const entries = d.entries.map((e, i) => {
          if (i !== index) return e;
          const flag =
            field === "departure"
              ? "departure_is_biweekly"
              : "return_is_biweekly";
          const alt =
            field === "departure" ? "departure_time_alt" : "return_time_alt";
          return { ...e, [flag]: !e[flag], [alt]: "" };
        });
        return { ...d, entries };
      }),
    );
  }

  async function toggleActive(day: DayOfWeek, active: boolean) {
    setDays((prev) => prev.map((d) => (d.day === day ? { ...d, active } : d)));
    if (!active) {
      try {
        await api.delete(`/api/schedules/${day}`);
      } catch {
        // sem schedules salvos, ok ignorar
      }
    }
  }

  function addEntry(day: DayOfWeek) {
    setDays((prev) =>
      prev.map((d) =>
        d.day === day
          ? { ...d, entries: [...d.entries, { ...EMPTY_ENTRY }] }
          : d,
      ),
    );
  }

  function removeEntry(day: DayOfWeek, index: number) {
    setDays((prev) =>
      prev.map((d) => {
        if (d.day !== day) return d;
        const entries = d.entries.filter((_, i) => i !== index);
        return {
          ...d,
          entries: entries.length ? entries : [{ ...EMPTY_ENTRY }],
        };
      }),
    );
  }

  function updateEntry(
    day: DayOfWeek,
    index: number,
    field: keyof Entry,
    value: string,
  ) {
    setDays((prev) =>
      prev.map((d) => {
        if (d.day !== day) return d;
        const entries = d.entries.map((e, i) =>
          i === index ? { ...e, [field]: value } : e,
        );
        return { ...d, entries };
      }),
    );
  }

  async function saveDay() {
    setSaving(true);
    setMessage(null);
    try {
      const activeDays = days.filter((d) => d.active);
      await Promise.all(
        activeDays.map((dayState) =>
          api.put("/api/schedules", {
            schedules: dayState.entries.map((e) => ({
              day_of_week: dayState.day,
              role: e.role,
              departure_time: e.departure_time,
              departure_time_alt:
                e.departure_is_biweekly && e.departure_time_alt
                  ? e.departure_time_alt
                  : null,
              return_time: e.return_time,
              return_time_alt:
                e.return_is_biweekly && e.return_time_alt
                  ? e.return_time_alt
                  : null,
              biweekly_parity:
                (e.departure_is_biweekly || e.return_is_biweekly) &&
                e.biweekly_parity
                  ? e.biweekly_parity
                  : null,
            })),
          }),
        ),
      );
      onSave?.();
      setMessage("Salvo!");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h2>Minha grade semanal</h2>
      {message && <p>{message}</p>}
      {days.map((day) => (
        <div key={day.day} style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="checkbox"
              checked={day.active}
              onChange={(e) => toggleActive(day.day, e.target.checked)}
            />
            <strong>{day.label}</strong>
            {day.active && (
              <button onClick={() => addEntry(day.day)}>
                + Adicionar horário
              </button>
            )}
          </div>

          {day.active &&
            day.entries.map((entry, i) => (
              <div
                key={i}
                style={{
                  marginLeft: 16,
                  marginTop: 4,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <select
                  value={entry.role}
                  onChange={(e) =>
                    updateEntry(day.day, i, "role", e.target.value)
                  }
                >
                  <option value="DRIVER">Motorista</option>
                  <option value="PASSENGER">Passageiro</option>
                </select>
                <label>Chegada</label>
                <input
                  type="time"
                  value={entry.departure_time}
                  onChange={(e) =>
                    updateEntry(day.day, i, "departure_time", e.target.value)
                  }
                />
                <label>
                  <input
                    type="checkbox"
                    checked={entry.departure_is_biweekly}
                    onChange={() => toggleField(day.day, i, "departure")}
                  />
                  Quinzenal
                </label>
                {entry.departure_is_biweekly && (
                  <input
                    type="time"
                    value={entry.departure_time_alt}
                    onChange={(e) =>
                      updateEntry(
                        day.day,
                        i,
                        "departure_time_alt",
                        e.target.value,
                      )
                    }
                  />
                )}
                <label>Retorno</label>
                <input
                  type="time"
                  value={entry.return_time}
                  onChange={(e) =>
                    updateEntry(day.day, i, "return_time", e.target.value)
                  }
                />
                <label>
                  <input
                    type="checkbox"
                    checked={entry.return_is_biweekly}
                    onChange={() => toggleField(day.day, i, "return")}
                  />
                  Quinzenal
                </label>
                {entry.return_is_biweekly && (
                  <input
                    type="time"
                    value={entry.return_time_alt}
                    onChange={(e) =>
                      updateEntry(day.day, i, "return_time_alt", e.target.value)
                    }
                  />
                )}

                {(entry.departure_is_biweekly || entry.return_is_biweekly) && (
                  <select
                    value={entry.biweekly_parity}
                    onChange={(e) =>
                      updateEntry(day.day, i, "biweekly_parity", e.target.value)
                    }
                  >
                    <option value="">Semana...</option>
                    <option value="ODD">Semana ímpar</option>
                    <option value="EVEN">Semana par</option>
                  </select>
                )}

                {day.entries.length > 1 && (
                  <button onClick={() => removeEntry(day.day, i)}>
                    Remover
                  </button>
                )}
              </div>
            ))}
        </div>
      ))}
      <button onClick={saveDay} disabled={saving}>
        {saving ? "Salvando..." : "Salvar"}
      </button>
    </div>
  );
}
