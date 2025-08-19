export interface Project {
  id: string;
  name: string;
  client: string;
  budget: number;
  spent: number;
  status: 'active' | 'completed' | 'on_hold';
  startDate: string;
  endDate: string;
}

export interface Client {
  id:string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  activeProjects: number;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  service: string;
  email: string;
  phone: string;
}

export interface Invoice {
    id: string;
    project: string;
    clientName?: string; // Optional client name for reporting
    amount: number;
    status: 'paid' | 'unpaid' | 'overdue';
    issueDate: string;
    dueDate: string;
}

export interface Account {
  id: string;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  parentId: string | null;
  children?: Account[];
}

export interface JournalVoucherLine {
  accountId: string;
  description: string;
  debit: number;
  credit: number;
}

export interface JournalVoucher {
  id: string; // e.g., JV-2024-001
  date: string;
  description: string;
  lines: JournalVoucherLine[];
  status: 'posted' | 'draft';
}

export interface PurchaseOrderLine {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface PurchaseOrder {
  id: string; // e.g., PO-2024-001
  supplierName: string;
  projectName: string;
  date: string;
  lines: PurchaseOrderLine[];
  status: 'draft' | 'submitted' | 'approved' | 'completed' | 'cancelled';
}

export interface InventoryItem {
  id: string; // e.g., MAT-001
  name: string;
  category: string;
  quantity: number;
  unit: string; // e.g., 'كيس', 'طن', 'متر'
  averageCost: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'accountant' | 'project_manager' | 'viewer';
  status: 'active' | 'inactive';
  avatarUrl?: string;
}

export interface Employee {
  id: string;
  name: string;
  jobTitle: string;
  department: string;
  salary: number;
  hireDate: string;
  phone: string;
  email: string;
  status: 'active' | 'on_leave' | 'terminated';
}

export interface PayrollSlip {
  employeeId: string;
  employeeName: string;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netPay: number;
}

export interface PayrollRun {
  id: string; // e.g., PAY-2024-07
  period: string; // e.g., 'يوليو 2024'
  payDate: string;
  status: 'draft' | 'approved' | 'paid';
  slips: PayrollSlip[];
}

export interface Voucher {
  id: string; // e.g., PV-2024-001 (Payment) or RV-2024-001 (Receipt)
  type: 'payment' | 'receipt';
  date: string;
  person: string; // The person/entity paid to or received from
  description: string;
  amount: number;
  paymentMethod: 'cash' | 'bank_transfer' | 'cheque';
  cashBankAccount: string; // ID of the cash/bank account affected
  correspondingAccount: string; // ID of the expense/revenue/other account
  status: 'draft' | 'approved';
}

export interface ChangeOrder {
  id: string; // e.g., CO-001
  projectName: string; 
  date: string;
  description: string;
  amount: number; // Can be positive (addition) or negative (deduction)
  status: 'pending' | 'approved' | 'rejected';
}

export interface Custody {
  id: string; // e.g., CUST-001
  employeeId: string;
  employeeName: string;
  projectId?: string | null;
  projectName?: string | null;
  date: string;
  description: string;
  amount: number;
  settledAmount: number;
  status: 'open' | 'closed';
}

export interface BudgetLine {
  id: string;
  projectId: string;
  category: string;
  budgetItem: string;
  budgetAmount: number;
  actualAmount: number;
}

export interface SupplierBill {
  id: string; // e.g., BILL-SUP-001
  supplierName: string;
  projectName: string;
  amount: number;
  status: 'paid' | 'unpaid' | 'overdue';
  issueDate: string;
  dueDate: string;
}