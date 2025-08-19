
import React, { useState, useMemo, useCallback } from 'react';
import type { PayrollRun, PayrollSlip, Employee } from '../types';
import { PlusCircle, Edit, Trash2, Eye, CheckCircle } from 'lucide-react';
import Modal from '../components/ui/Modal';

// Mock data, in a real app this would be managed globally or fetched.
const mockEmployees: Employee[] = [
  { id: 'EMP-001', name: 'خالد الأحمدي', jobTitle: 'مدير مشروع', department: 'إدارة المشاريع', salary: 15000, hireDate: '2022-08-15', phone: '966501234567', email: 'khalid.a@company.com', status: 'active' },
  { id: 'EMP-002', name: 'مريم الغامدي', jobTitle: 'مهندسة موقع', department: 'الهندسة', salary: 12000, hireDate: '2023-02-20', phone: '966558765432', email: 'maryam.g@company.com', status: 'active' },
  { id: 'EMP-003', name: 'عبدالله السالم', jobTitle: 'محاسب', department: 'المالية', salary: 8000, hireDate: '2021-11-01', phone: '966531122334', email: 'abdullah.s@company.com', status: 'on_leave' }, // Should be excluded
  { id: 'EMP-004', name: 'نورة حسين', jobTitle: 'مسؤولة موارد بشرية', department: 'الموارد البشرية', salary: 9500, hireDate: '2022-05-10', phone: '966549988776', email: 'noura.h@company.com', status: 'active' },
];

const mockPayrollRuns: PayrollRun[] = [
  {
    id: 'PAY-2024-06',
    period: 'يونيو 2024',
    payDate: '2024-06-30',
    status: 'paid',
    slips: [
      { employeeId: 'EMP-001', employeeName: 'خالد الأحمدي', basicSalary: 15000, allowances: 2000, deductions: 500, netPay: 16500 },
      { employeeId: 'EMP-002', employeeName: 'مريم الغامدي', basicSalary: 12000, allowances: 1000, deductions: 300, netPay: 12700 },
      { employeeId: 'EMP-004', employeeName: 'نورة حسين', basicSalary: 9500, allowances: 500, deductions: 200, netPay: 9800 },
    ]
  },
    {
    id: 'PAY-2024-07',
    period: 'يوليو 2024',
    payDate: '2024-07-31',
    status: 'draft',
    slips: [
      { employeeId: 'EMP-001', employeeName: 'خالد الأحمدي', basicSalary: 15000, allowances: 2000, deductions: 500, netPay: 16500 },
      { employeeId: 'EMP-002', employeeName: 'مريم الغامدي', basicSalary: 12000, allowances: 1000, deductions: 300, netPay: 12700 },
      { employeeId: 'EMP-004', employeeName: 'نورة حسين', basicSalary: 9500, allowances: 500, deductions: 200, netPay: 9800 },
    ]
  },
];

const getStatusChip = (status: PayrollRun['status']) => {
  const styles = {
    draft: 'bg-gray-100 text-gray-800',
    approved: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
  };
  const text = {
    draft: 'مسودة',
    approved: 'معتمد',
    paid: 'مدفوع',
  };
  return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}>{text[status]}</span>;
};

const calculateTotals = (slips: PayrollSlip[]) => {
    return slips.reduce((acc, slip) => {
        const grossPay = slip.basicSalary + slip.allowances;
        acc.totalGross += grossPay;
        acc.totalDeductions += slip.deductions;
        acc.totalNet += slip.netPay;
        return acc;
    }, { totalGross: 0, totalDeductions: 0, totalNet: 0 });
};

const Payroll: React.FC = () => {
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>(mockPayrollRuns);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view' | null>(null);
  const [selectedRun, setSelectedRun] = useState<PayrollRun | null>(null);

  const initialFormState: Omit<PayrollRun, 'id'> = { period: '', payDate: '', status: 'draft', slips: [] };
  const [formData, setFormData] = useState(initialFormState);

  const isModalOpen = modalMode !== null;
  const isReadOnly = modalMode === 'view';

  const openAddModal = () => {
    const activeEmployees = mockEmployees.filter(e => e.status === 'active');
    const newSlips: PayrollSlip[] = activeEmployees.map(emp => ({
      employeeId: emp.id,
      employeeName: emp.name,
      basicSalary: emp.salary,
      allowances: 0,
      deductions: 0,
      netPay: emp.salary,
    }));
    const today = new Date();
    const currentMonthYear = `${today.toLocaleString('ar', { month: 'long' })} ${today.getFullYear()}`;
    setFormData({ period: currentMonthYear, payDate: today.toISOString().split('T')[0], status: 'draft', slips: newSlips });
    setSelectedRun(null);
    setModalMode('add');
  };
  
  const openModal = (run: PayrollRun, mode: 'view' | 'edit') => {
    setSelectedRun(run);
    setFormData(run);
    setModalMode(mode);
  };
  
  const closeModal = () => {
    setModalMode(null);
    setSelectedRun(null);
    setFormData(initialFormState);
  };

  const handleSlipChange = (index: number, field: 'allowances' | 'deductions', value: string) => {
    const newSlips = [...formData.slips];
    const slipToUpdate = { ...newSlips[index] };
    const numericValue = Number(value) || 0;
    
    if (field === 'allowances') slipToUpdate.allowances = numericValue;
    else if (field === 'deductions') slipToUpdate.deductions = numericValue;

    slipToUpdate.netPay = slipToUpdate.basicSalary + slipToUpdate.allowances - slipToUpdate.deductions;
    
    newSlips[index] = slipToUpdate;
    setFormData(prev => ({ ...prev, slips: newSlips }));
  };

  const handleSave = () => {
    if (selectedRun) { // Editing existing run
      setPayrollRuns(payrollRuns.map(r => r.id === selectedRun.id ? { ...selectedRun, ...formData } : r));
    } else { // Adding new run
      const newRun: PayrollRun = {
        ...formData,
        id: `PAY-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
      };
      setPayrollRuns([...payrollRuns, newRun]);
    }
    closeModal();
  };
  
  const handleDelete = (runId: string) => {
    if (window.confirm('هل أنت متأكد أنك تريد حذف مسير الرواتب هذا؟')) {
      setPayrollRuns(payrollRuns.filter(r => r.id !== runId));
    }
  };

  const handleApprove = (runId: string) => {
    if (window.confirm('هل أنت متأكد من اعتماد مسير الرواتب هذا؟ لا يمكن التراجع عن هذا الإجراء.')) {
        setPayrollRuns(payrollRuns.map(r => r.id === runId ? { ...r, status: 'approved' } : r));
    }
  };

  const modalTotals = useMemo(() => calculateTotals(formData.slips), [formData.slips]);

  const modalTitle = {
      add: 'إعداد مسير رواتب جديد',
      edit: 'تعديل مسير الرواتب',
      view: 'تفاصيل مسير الرواتب',
  };

  return (
    <>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">إدارة الرواتب</h2>
          <button onClick={openAddModal} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
            <PlusCircle size={16} className="ml-2" />
            إعداد مسير رواتب جديد
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">فترة الراتب</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">تاريخ الدفع</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجمالي المستحق</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجمالي الاستقطاعات</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">صافي المبلغ</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الحالة</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {payrollRuns.map((run) => {
                const totals = calculateTotals(run.slips);
                return (
                  <tr key={run.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 border-b font-medium">{run.period}</td>
                    <td className="py-3 px-4 border-b">{run.payDate}</td>
                    <td className="py-3 px-4 border-b">﷼{totals.totalGross.toLocaleString()}</td>
                    <td className="py-3 px-4 border-b">﷼{totals.totalDeductions.toLocaleString()}</td>
                    <td className="py-3 px-4 border-b font-bold">﷼{totals.totalNet.toLocaleString()}</td>
                    <td className="py-3 px-4 border-b">{getStatusChip(run.status)}</td>
                    <td className="py-3 px-4 border-b">
                      <div className="flex justify-center items-center space-x-2 space-x-reverse">
                        <button onClick={() => openModal(run, 'view')} className="text-gray-500 hover:text-gray-700 p-1" title="عرض"><Eye size={18} /></button>
                        {run.status === 'draft' && <button onClick={() => openModal(run, 'edit')} className="text-blue-500 hover:text-blue-700 p-1" title="تعديل"><Edit size={18} /></button>}
                        {run.status === 'draft' && <button onClick={() => handleApprove(run.id)} className="text-green-500 hover:text-green-700 p-1" title="اعتماد"><CheckCircle size={18} /></button>}
                        {run.status === 'draft' && <button onClick={() => handleDelete(run.id)} className="text-red-500 hover:text-red-700 p-1" title="حذف"><Trash2 size={18} /></button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={modalMode ? modalTitle[modalMode] : ''}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input type="text" name="period" value={formData.period} onChange={(e) => setFormData({...formData, period: e.target.value})} placeholder="فترة الراتب (مثال: يوليو 2024)" required className="w-full px-3 py-2 border border-gray-300 rounded-md" disabled={isReadOnly} />
              <input type="date" name="payDate" value={formData.payDate} onChange={(e) => setFormData({...formData, payDate: e.target.value})} required className="w-full px-3 py-2 border border-gray-300 rounded-md" disabled={isReadOnly}/>
            </div>

            <div className="border-t pt-4 mt-4 h-96 overflow-y-auto">
              <table className="min-w-full text-right text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="py-2 px-2 font-semibold text-gray-600">الموظف</th>
                    <th className="py-2 px-2 font-semibold text-gray-600">الراتب الأساسي</th>
                    <th className="py-2 px-2 font-semibold text-gray-600">البدلات</th>
                    <th className="py-2 px-2 font-semibold text-gray-600">الاستقطاعات</th>
                    <th className="py-2 px-2 font-semibold text-gray-600">صافي الراتب</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.slips.map((slip, index) => (
                    <tr key={slip.employeeId} className="border-b">
                      <td className="p-2">{slip.employeeName}</td>
                      <td className="p-2">﷼{slip.basicSalary.toLocaleString()}</td>
                      <td className="p-2"><input type="number" value={slip.allowances} onChange={e => handleSlipChange(index, 'allowances', e.target.value)} className="w-24 p-1 border rounded-md" disabled={isReadOnly} /></td>
                      <td className="p-2"><input type="number" value={slip.deductions} onChange={e => handleSlipChange(index, 'deductions', e.target.value)} className="w-24 p-1 border rounded-md" disabled={isReadOnly}/></td>
                      <td className="p-2 font-semibold">﷼{slip.netPay.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-3 bg-gray-50 rounded-md grid grid-cols-3 gap-4 font-bold text-center">
                <div><span className="font-normal text-gray-500 block">إجمالي المستحق</span> ﷼{modalTotals.totalGross.toLocaleString()}</div>
                <div><span className="font-normal text-gray-500 block">إجمالي الاستقطاعات</span> ﷼{modalTotals.totalDeductions.toLocaleString()}</div>
                <div><span className="font-normal text-gray-500 block">صافي المبلغ</span> ﷼{modalTotals.totalNet.toLocaleString()}</div>
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
            <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">إغلاق</button>
            {!isReadOnly && <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>}
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Payroll;
