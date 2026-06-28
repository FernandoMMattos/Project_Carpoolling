import prisma from "../lib/prisma.js";
import { Role } from "../../generated/prisma/enums.js";

const COORDS: Record<string, [number, number]> = {
  Pituba: [-12.9904, -38.4584],
  Barra: [-13.008, -38.5317],
  Ondina: [-13.0098, -38.52],
  "Rio Vermelho": [-12.9991, -38.5018],
  Graça: [-13.004, -38.51],
  Vitória: [-13.0141, -38.507],
  Federação: [-13.0082, -38.5024],
  Brotas: [-12.9797, -38.4861],
  Cabula: [-12.9576, -38.4603],
  Liberdade: [-12.972, -38.5107],
  Cajazeiras: [-12.9167, -38.4167],
  Itapuã: [-12.9411, -38.3582],
  Piatã: [-12.971, -38.3786],
  "Stella Maris": [-12.9572, -38.3694],
  Imbuí: [-12.9651, -38.4219],
  "Tancredo Neves": [-12.9436, -38.4532],
  "Pau da Lima": [-12.938, -38.4247],
  "São Caetano": [-12.9623, -38.4989],
  Periperi: [-12.8834, -38.5217],
  Paripe: [-12.8547, -38.4892],
  Plataforma: [-12.8686, -38.5046],
  "Subúrbio Ferroviário": [-12.875, -38.5],
  Comércio: [-12.9714, -38.517],
  "Pelourinho / Centro": [-12.9714, -38.517],
  "Engenho Velho de Brotas": [-12.9843, -38.4924],
  "Engenho Velho da Federação": [-13.0018, -38.5042],
  "Alto de Coutos": [-12.895, -38.48],
  "Lauro de Freitas": [-12.8967, -38.3289],
  Camaçari: [-12.6998, -38.3258],
  "Centro (Feira)": [-12.2694, -38.9693],
  Kalilândia: [-12.2555, -38.9627],
  Sobradinho: [-12.28, -38.96],
  SIM: [-12.26, -38.95],
  "Cidade Nova (Feira)": [-12.24, -38.97],
  "George Américo": [-12.27, -38.98],
  Tomba: [-12.29, -38.98],
  "Brasília (Feira)": [-12.28, -38.95],
  Queimadinha: [-12.26, -38.98],
  "Jardim Acácia": [-12.275, -38.965],
};

function timeToMinutes(t: string): number {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
}

function getActualTime(
  main: string,
  alt: string | null | undefined,
  parity: string | null | undefined,
  week: "ODD" | "EVEN",
): string {
  if (!alt || !parity) return main;
  return parity === week ? main : alt;
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLon = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const x = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export async function findMatches(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { schedules: true },
  });

  const userCoords = COORDS[user.neighborhood];

  const matches = await Promise.all(
    user.schedules.map(async (schedule) => {
      const oppositeRole =
        schedule.role === Role.DRIVER ? Role.PASSENGER : Role.DRIVER;

      const isPassengerLookingForDriver = schedule.role === Role.PASSENGER;
      const isDriverLookingForPassenger = schedule.role === Role.DRIVER;

      const users = await prisma.user.findMany({
        where: {
          id: { not: userId },
          schedules: {
            some: { day_of_week: schedule.day_of_week, role: oppositeRole },
          },
          ...(user.gender_preference ? { gender: user.gender_preference } : {}),
          ...(isPassengerLookingForDriver
            ? {
                OR: [
                  { accepted_neighborhoods: { isEmpty: true } },
                  { accepted_neighborhoods: { has: user.neighborhood } },
                ],
              }
            : {}),
          ...(isDriverLookingForPassenger &&
          user.accepted_neighborhoods.length > 0
            ? { neighborhood: { in: user.accepted_neighborhoods } }
            : {}),
          ...(user.gender
            ? {
                AND: [
                  {
                    OR: [
                      { gender_preference: null },
                      { gender_preference: user.gender },
                    ],
                  },
                ],
              }
            : {}),
        },
        select: {
          id: true,
          full_name: true,
          whatsapp: true,
          neighborhood: true,
          semester: true,
          gender: true,
          schedules: {
            where: { day_of_week: schedule.day_of_week, role: oppositeRole },
          },
        },
      });

      const items = users.map((match) => {
        const theirSchedule = match.schedules[0];

        let weekTotal = 0;
        for (const week of ["ODD", "EVEN"] as const) {
          const myDep = getActualTime(
            schedule.departure_time,
            schedule.departure_time_alt,
            schedule.biweekly_parity,
            week,
          );
          const theirDep = getActualTime(
            theirSchedule?.departure_time ?? "",
            theirSchedule?.departure_time_alt,
            theirSchedule?.biweekly_parity,
            week,
          );
          const myRet = getActualTime(
            schedule.return_time,
            schedule.return_time_alt,
            schedule.biweekly_parity,
            week,
          );
          const theirRet = getActualTime(
            theirSchedule?.return_time ?? "",
            theirSchedule?.return_time_alt,
            theirSchedule?.biweekly_parity,
            week,
          );
          weekTotal += Math.abs(timeToMinutes(myDep) - timeToMinutes(theirDep));
          weekTotal += Math.abs(timeToMinutes(myRet) - timeToMinutes(theirRet));
        }
        const timeDiff = theirSchedule ? weekTotal / 2 : Infinity;

        const matchCoords = COORDS[match.neighborhood];
        const distanceKm =
          userCoords && matchCoords
            ? haversineKm(userCoords, matchCoords)
            : Infinity;

        return {
          user: {
            id: match.id,
            full_name: match.full_name,
            whatsapp: match.whatsapp,
            semester: match.semester,
            gender: match.gender,
          },
          day: schedule.day_of_week,
          my_role: schedule.role,
          my_departure: schedule.departure_time,
          my_return: schedule.return_time,
          their_neighborhood: match.neighborhood,
          their_departure: match.schedules[0]?.departure_time ?? "",
          their_return: match.schedules[0]?.return_time ?? "",
          their_departure_alt: theirSchedule?.departure_time_alt ?? null,
          their_return_alt: theirSchedule?.return_time_alt ?? null,
          timeDiff,
          distanceKm,
        };
      });

      items.sort((a, b) => {
        if (a.timeDiff !== b.timeDiff) {
          if (!isFinite(a.timeDiff)) return 1;
          if (!isFinite(b.timeDiff)) return -1;
          return a.timeDiff - b.timeDiff;
        }
        if (!isFinite(a.distanceKm)) return 1;
        if (!isFinite(b.distanceKm)) return -1;
        return a.distanceKm - b.distanceKm;
      });

      return items.map(({ timeDiff, distanceKm, ...rest }) => rest);
    }),
  );

  return matches.flat();
}
