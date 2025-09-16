// Canonical schema types for frontend (matching backend models)

export interface CanonicalPayslip {
  employee: EmployeeInfo;
  payPeriod: PayPeriodInfo;
  earnings: EarningsItem[];
  deductions: DeductionItem[];
  taxes: TaxItem[];
  summary: PaySummary;
  company: CompanyInfo;
  metadata: PayslipMetadata;
}

export interface EmployeeInfo {
  id: string;
  name: string;
  department: string;
  position: string;
  hireDate?: string;
  address?: AddressInfo;
}

export interface AddressInfo {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface PayPeriodInfo {
  startDate: string;
  endDate: string;
  payDate: string;
  frequency: string;
  periodNumber: number;
  year: number;
}

export interface EarningsItem {
  type: string;
  description: string;
  hours?: number;
  rate?: number;
  currentAmount: number;
  yearToDateAmount: number;
}

export interface DeductionItem {
  type: string;
  description: string;
  currentAmount: number;
  yearToDateAmount: number;
  isPreTax: boolean;
}

export interface TaxItem {
  type: string;
  description: string;
  currentAmount: number;
  yearToDateAmount: number;
  taxableWages?: number;
}

export interface PaySummary {
  grossPay: number;
  totalDeductions: number;
  totalTaxes: number;
  netPay: number;
  yearToDateGross: number;
  yearToDateDeductions: number;
  yearToDateTaxes: number;
  yearToDateNet: number;
}

export interface CompanyInfo {
  name: string;
  address?: AddressInfo;
  taxId: string;
  logoUrl?: string;
}

export interface PayslipMetadata {
  sourceFormat: string;
  extractedAt: string;
  confidence: number;
  documentId: string;
  version: string;
  processingInfo?: ProcessingInfo;
}

export interface ProcessingInfo {
  documentIntelligenceModelId: string;
  processingTime: string;
  errors: string[];
  warnings: string[];
}

// API Request/Response types
export interface PayslipRequest {
  employeeId: string;
  startDate: string;
  endDate: string;
}

export interface AvailablePayslipsRequest {
  employeeId: string;
  year: number;
}

export interface ProcessBlobRequest {
  containerName: string;
  blobName: string;
}

// Natural language query types
export interface PayslipQueryResult {
  type: 'payslip' | 'list' | 'summary' | 'error';
  success: boolean;
  message: string;
  data?: any;
  confidence: number;
}

// UI State types
export interface PayslipListItem {
  documentId: string;
  payPeriodStart: string;
  payPeriodEnd: string;
  payDate: string;
  netPay?: number;
  status: 'available' | 'processing' | 'error';
}

export interface User {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

export interface AppError {
  message: string;
  details?: string;
  timestamp: Date;
}