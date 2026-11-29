export interface AuthResponse {
  token: string;
  userId: number;
}

export interface Member {
  id: number;
  displayName: string;
}

export interface Me {
  id: number;
  email: string;
  displayName: string;
  role: 'USER' | 'ADMIN';
  householdId: number | null;
  members: Member[];
}

export interface InviteResponse {
  code: string;
  expiresAt: string;
}

export type Person = 'Oliwia' | 'Albert';
export const PEOPLE: Person[] = ['Oliwia', 'Albert'];

export interface Measurement {
  id: number;
  person: Person;
  week: number;
  weight: number | null;
  waist: number | null;
  belly: number | null;
  thigh: number | null;
  chest: number | null;
  bicepsL: number | null;
  bicepsP: number | null;
}

/** Pola pomiaru w kolejności wyświetlania (klucz, etykieta). */
export const MEASURE_FIELDS: { key: keyof Omit<Measurement, 'id' | 'person' | 'week'>; label: string }[] = [
  { key: 'weight', label: 'Waga (kg)' },
  { key: 'waist', label: 'Talia (cm)' },
  { key: 'belly', label: 'Brzuch (cm)' },
  { key: 'thigh', label: 'Udo (cm)' },
  { key: 'chest', label: 'Klatka (cm)' },
  { key: 'bicepsL', label: 'Biceps L (cm)' },
  { key: 'bicepsP', label: 'Biceps P (cm)' },
];
