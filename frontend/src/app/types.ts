export interface Student {
  id: string;
  name: string;
  standard: string;
  monthlyFee: number;
  totalAnnualFee: number;
  totalPaid: number;
  payments: Payment[];
}

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  mode: 'cash' | 'online';
  paymentDate: string;
  recordedAt: string;
}

export type PaymentStatus = 'paid' | 'partial' | 'pending' | 'not-applicable';

export interface MonthlyBreakdown {
  month: string;
  feeDue: number;
  settled: number;
  status: PaymentStatus;
}
