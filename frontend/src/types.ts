export interface AuthResponse {
  token: string;
  userId: string;
}

export interface PersonDto {
  id: string;
  displayName: string;
  /** true when an account is attached to this person. */
  linked: boolean;
  /** Colour key from palette.ts, chosen by the owner of this person. */
  color: string;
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
  /** Theme key from theme list in settings (light, dark, sepia, ocean). */
  theme: string;
  /** OWN_LEFT or OWN_RIGHT: where the viewer's own column sits in tables. */
  columnOrder: 'OWN_LEFT' | 'OWN_RIGHT';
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

/** Measurement fields in display order: data key and translation key of the label. */
export const MEASURE_FIELDS: { key: keyof Omit<Measurement, 'id' | 'personId' | 'personName' | 'week'>; labelKey: string }[] = [
  { key: 'weight', labelKey: 'measure.field.weight' },
  { key: 'waist', labelKey: 'measure.field.waist' },
  { key: 'belly', labelKey: 'measure.field.belly' },
  { key: 'thigh', labelKey: 'measure.field.thigh' },
  { key: 'chest', labelKey: 'measure.field.chest' },
  { key: 'bicepsL', labelKey: 'measure.field.bicepsL' },
  { key: 'bicepsP', labelKey: 'measure.field.bicepsP' },
];

export interface DayInfo {
  day: number;
  title: string;
  status: 'COMPLETE' | 'PENDING' | 'EMPTY' | 'QUESTION';
}

export interface PlanItem {
  product: string;
  amount: number;
  unit: string;
}

export interface PersonMeal {
  personId: string;
  personName: string;
  items: PlanItem[];
  kcal: number;
  b: number;
  t: number;
  w: number;
}

export interface MealView {
  name: string;
  persons: PersonMeal[];
}

export interface PersonTotals {
  personId: string;
  personName: string;
  kcal: number;
  b: number;
  t: number;
  w: number;
  percentB: number | null;
  percentT: number | null;
  percentW: number | null;
  proteinPerKg: number | null;
}

export interface DayDetail {
  day: number;
  title: string;
  status: DayInfo['status'];
  meals: MealView[];
  totals: PersonTotals[];
}

export interface ShopItem {
  product: string;
  amount: number;
  unit: string;
}

export interface ShopCategory {
  name: string;
  items: ShopItem[];
}

export interface ShoppingList {
  day: number;
  multiplier: number;
  categories: ShopCategory[];
}
