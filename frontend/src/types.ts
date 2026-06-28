export type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY";

export type Role = "DRIVER" | "PASSENGER";

export interface Schedule {
  id: string;
  day_of_week: DayOfWeek;
  role: Role;
  departure_time: string;
  return_time: string;
  departure_time_alt?: string;
  return_time_alt?: string;
  biweekly_parity?: "ODD" | "EVEN";
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  neighborhood: string;
  accepted_neighborhoods: string[];
  gender_preference?: string;
}

export interface Match {
  user: {
    id: string;
    full_name: string;
    whatsapp: string;
    semester?: number;
    gender?: string;
  };
  day: DayOfWeek;
  my_role: Role;
  my_departure: string;
  my_return: string;
  their_departure: string;
  their_return: string;
  their_neighborhood: string;
  their_departure_alt: string | null;
  their_return_alt: string | null;
}

export interface AuthResponse {
  token: string;
  user: { id: string; full_name: string; email: string };
}
