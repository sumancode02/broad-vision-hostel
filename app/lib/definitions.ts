export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
};

export type Resident = {
  id: string;
  resident_code: string;
  full_name: string;
  room: string;
  phone: string;
  check_in_date: string;
  check_out_date: string | null;
  billing_type: 'Monthly' | 'Daily';
  standard_rate: number;
  admission_fee: number;
  status: 'Active' | 'Inactive';
};

export type LedgerEntryWithResident = {
  id: string;
  billing_month: string;
  resident_id: string;
  resident_code: string;
  full_name: string;
  room: string;
  billing_type: 'Monthly' | 'Daily';
  days_stayed: number;
  current_month_fee: number;
  extra_charges: number;
  total_payable: number;
  amount_paid: number;
  closing_due: number;
  payment_date: string | null;
  payment_method: 'Cash' | 'Bank' | 'eSewa' | 'None';
  payment_status: 'Paid' | 'Partial' | 'Unpaid';
};

export type MonthlyTrendItem = {
  billing_month: string;
  residents_billed: number;
  total_days: number;
  new_charges_billed: number;
  amount_collected: number;
};

export type MethodCollectionItem = {
  payment_method: string;
  total_collected: number;
};

export type ActionState = {
  errors?: Record<string, string[]>;
  message?: string | null;
};