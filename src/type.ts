export type Txn = {
  id: string;
  dateISO: string; // YYYY-MM-DD
  amountPence: number;
  category: string;
  note: string;
};

export type Habit = {
  id: string;
  name: string;
  daysOfWeek: number[]; // 0=Sun ... 6=Sat
  active: boolean;
};

export type HabitLog = {
  id: string;
  dateISO: string; // YYYY-MM-DD
  habitId: string;
  completed: boolean;
};

export type WeightEntry = {
  id: string;
  dateISO: string; // YYYY-MM-DD
  kg: number;
};

export type Settings = {
  id: string;
  monthlyBudgetPence: number;
};
