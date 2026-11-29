export type InstallmentStatus = 'pending' | 'paid' | 'anticipated' | 'amortized';

export interface MotoConfig {
  vehicle_name: string;
  total_installments: number;
  nominal_installment_value: number;
  due_day: number;
  start_date: string; // YYYY-MM
}

export interface MotoInstallment {
  number: number;
  due_date: string;
  nominal_value: number;
  paid_value?: number;
  paid_date?: string;
  status: InstallmentStatus;
  discount: number;
  notes?: string;
}

export interface FuelLog {
  id: string;
  date: string;
  odometer_km: number;
  liters: number;
  price_per_liter: number;
  total_price: number;
  is_full_tank: boolean;
  notes?: string;
  km_traveled?: number;
  km_per_liter?: number;
  cost_per_km?: number;
}

export interface MaintenanceLog {
  id: string;
  date: string;
  odometer_km: number;
  category: 'oleo' | 'pneu' | 'freio' | 'relacao' | 'revisao' | 'eletrica' | 'outro';
  title: string;
  description: string;
  cost: number;
  workshop?: string;
  next_odometer_km?: number;
}
