export type MainTab = 'converter' | 'calculator' | 'finance' | 'dday';
export type FinanceSubTab = 'vat' | 'savings' | 'loan';
export type ConverterType = 'yd-m' | 'inch-cm' | 'oz-g' | 'pyeong-m2';
export type HistoryCategory = 'converter' | 'vat' | 'savings' | 'loan';
export type Theme = 'light' | 'dark';

export type SavingsProductType = 'deposit' | 'savings';
export type InterestType = 'simple' | 'compound';
export type LoanRepaymentType = 'equal-payment';

export interface HistoryEntry {
  id: string;
  category: HistoryCategory;
  label: string;
  timestamp: number;
  payload: Record<string, unknown>;
}

export interface DDayItem {
  id: string;
  label: string;
  targetDate: string; // ISO date string (YYYY-MM-DD)
  createdAt: number;
}

export interface ConverterPayload {
  type: ConverterType;
  fromValue: string;
  toValue: string;
  precision: number;
}

export interface VatPayload {
  direction: 'supply-to-total' | 'total-to-supply';
  inputValue: string;
  supplyPrice: number;
  vatAmount: number;
  total: number;
}

export interface SavingsPayload {
  productType: SavingsProductType;
  interestType: InterestType;
  principal: string;
  months: string;
  annualRate: string;
  maturityAmount: number;
  totalInterest: number;
}

export interface LoanPayload {
  principal: string;
  annualRate: string;
  months: string;
  repaymentType: LoanRepaymentType;
  monthlyPayment: number;
  totalRepayment: number;
  totalInterest: number;
}

export interface AppContextValue {
  theme: Theme;
  toggleTheme: () => void;
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  financeSubTab: FinanceSubTab;
  setFinanceSubTab: (tab: FinanceSubTab) => void;
  history: HistoryEntry[];
  addHistory: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void;
  deleteHistory: (id: string) => void;
  clearHistory: () => void;
  ddays: DDayItem[];
  addDDay: (item: Omit<DDayItem, 'id' | 'createdAt'>) => void;
  deleteDDay: (id: string) => void;
  isHistoryOpen: boolean;
  setHistoryOpen: (open: boolean) => void;
  pendingRestore: HistoryEntry | null;
  setPendingRestore: (entry: HistoryEntry | null) => void;
}
