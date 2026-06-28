"use client";

import type { DayOfWeek, Role, Schedule } from "@/types";

const DAYS: { key: DayOfWeek; label: string }[] = [
  { key: "MONDAY", label: "Seg" },
  { key: "TUESDAY", label: "Ter" },
  { key: "WEDNESDAY", label: "Qua" },
  { key: "THURSDAY", label: "Qui" },
  { key: "FRIDAY", label: "Sex" },
  { key: "SATURDAY", label: "Sáb" },
];

const START_HOUR = 6;
const END_HOUR = 22;
const PX_PER_HOUR = 40;
const TOTAL_HEIGHT = (END_HOUR - START_HOUR) * PX_PER_HOUR;

const ROLE_COLOR: Record<Role, string> = {
  DRIVER: "#4f86f7",
  PASSENGER: "#f7a44f",
};

function timeToY(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return ((h - START_HOUR) * 60 + m) * (PX_PER_HOUR / 60);
}

interface Props {
  schedules: Schedule[];
}

export default function WeekCalendar({ schedules }: Props) {
  const hours = Array.from(
    { length: END_HOUR - START_HOUR + 1 },
    (_, i) => START_HOUR + i,
  );

  return (
    <div
      style={{
        display: "flex",
        overflowX: "auto",
        overflowY: "hidden",
        userSelect: "none",
        padding: "20px"
      }}
    >
      <style>{`
        .wc-block { height: auto }
        .wc-label { display: block }
        @media (max-width: 640px) {
          .wc-block { heighth: 4px !important; border-radius: 2px !important}
          .wc-label { display: none }
        }
      `}</style>

      {/* coluna de horas */}
      <div style={{ position: "relative", width: 44, flexShrink: 0 }}>
        <div style={{ height: 24 }} />
        <div style={{ position: "relative", height: TOTAL_HEIGHT }}>
          {hours.map((h) => (
            <div
              key={h}
              style={{
                position: "absolute",
                top: (h - START_HOUR) * PX_PER_HOUR - 7,
                right: 6,
                fontSize: 10,
                color: "#aaa",
                lineHeight: 1,
              }}
            >
              {String(h).padStart(2, "0")}:00
            </div>
          ))}
        </div>
      </div>

      {/* colunas dos dias */}
      {DAYS.map(({ key, label }) => {
        const daySched = schedules.filter((s) => s.day_of_week === key);
        return (
          <div key={key} style={{ flex: 1, minWidth: 40 }}>
            <div
              style={{
                height: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 600,
                color: "#555",
              }}
            >
              {label}
            </div>

            <div
              style={{
                position: "relative",
                height: TOTAL_HEIGHT,
                border: "1px solid #e8e8e8",
              }}
            >
              {hours.map((h) => (
                <div
                  key={h}
                  style={{
                    position: "absolute",
                    top: (h - START_HOUR) * PX_PER_HOUR,
                    left: 0,
                    right: 0,
                    borderTop:
                      h % 2 === 0 ? "1px solid #e8e8e8" : "1px dashed #f3f3f3",
                  }}
                />
              ))}

              {daySched.map((s) => {
                const top = timeToY(s.departure_time);
                const height = Math.max(timeToY(s.return_time) - top, 20);

                return (
                  <div
                    key={s.id}
                    className="wc-block"
                    style={{
                      position: "absolute",
                      top,
                      left: 2,
                      right: 2,
                      height,
                      background: ROLE_COLOR[s.role],
                      borderRadius: 4,
                      overflow: "hidden",
                    }}
                  >
                    <span
                      className="wc-label"
                      style={{
                        fontSize: 9,
                        padding: "2px 4px",
                        color: "#fff",
                        lineHeight: 1.2,
                        display: "block",
                      }}
                    >
                      {s.departure_time}
                      <br />
                      {s.return_time}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
