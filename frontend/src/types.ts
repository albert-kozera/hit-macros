export interface AuthResponse {
  token: string;
  userId: string;
}

export interface PersonDto {
  id: string;
  displayName: string;
  /** true when an account is attached to this person. */
  linked: boolean;
}

export interface Me {
  id: string;
  email: string;
  displayName: string;
  role: 'USER' | 'ADMIN';
  /** The person this account measures. */
  personId: string;
  householdId: number;
  /** All persons of the household (1 for a single account, 2 for a duo). */
  persons: PersonDto[];
}

export interface InviteResponse {
  code: string;
  expiresAt: string;
}

export interface Measurement {
  id: number;
  personId: string;
  personName: string;
  week: number;
  weight: number | null;
  waist: number | null;
  belly: number | null;
  thigh: number | null;
  chest: number | null;
  bicepsL: number | null;
  bicepsP: number | null;
}

/** Measurement fields in display order (key, label). */
export const MEASURE_FIELDS: { key: keyof Omit<Measurement, 'id' | 'personId' | 'personName' | 'week'>; label: string }[] = [
  { key: 'weight', label: 'Waga (kg)' },
  { key: 'waist', label: 'Talia (cm)' },
  { key: 'belly', label: 'Brzuch (cm)' },
  { key: 'thigh', label: 'Udo (cm)' },
  { key: 'chest', label: 'Klatka (cm)' },
  { key: 'bicepsL', label: 'Biceps L (cm)' },
  { key: 'bicepsP', label: 'Biceps P (cm)' },
];
