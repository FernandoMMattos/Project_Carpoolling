export type Role = "DRIVER" | "PASSENGER";
export type DefaultRole = "DRIVER" | "PASSENGER" | "MIXED";
export type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY";

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  whatsapp: string;
  neighborhood: string;
  course: string;
  semester: number;
  default_role: DefaultRole;
}

export interface Schedule {
  id: string;
  day_of_week: DayOfWeek;
  role: Role;
  departure_time: string;
  return_time: string;
}

export interface Match {
  user: Pick<UserProfile, "id" | "full_name" | "whatsapp">;
  day: DayOfWeek;
  my_role: Role;
  my_departure: string;
  my_return: string;
  their_departure: string;
  their_return: string;
}
