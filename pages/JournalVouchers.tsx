
import React, { useState, useMemo } from 'react';
import type { JournalVoucher, JournalVoucherLine, Account } from '../types';
import { PlusCircle, Search, Edit, Trash2, XCircle, Filter } from 'lucide-react';
import Modal from '../components/ui/Modal';

// Mock data, in a real app this would come from an API or state management
const mockAccounts: Account[] = [
  { id: '1111', code: '1111', name: 'صندوق النقدية', type: 'asset', parentId: '1110' },
  { id: '1112', code: '1112', name: 'حسابات بنكية', type: 'asset', parentId: '1110' },
  { id: '2110', code: '2110', name: 'الموردون', type: 'liability', parentId: '2100' },
  { id: '4100', code: '4100', name: 'إيرادات المشاريع', type: 'revenue', parentId: '4000' },
  { id: '5110', code: '5110', name: 'مواد بناء', type: 'expense', parentId: '5100' },
  { id: '5200', code: '5200', name: 'مصروفات عمومية وإدارية', type: 'expense', parentId: '5000' },
];
const accountsMap = new Map(mockAccounts.map(acc => [acc.id, acc.name]));


const mockVouchers: JournalVoucher[] = [
  {
    id: 'JV-2024-001', date: '2024-07-01', description: 'شراء مواد بناء لمشروع برج الرياض', status: 'posted',
    lines: [
      { accountId: '5110', description: 'أسمنت', debit: 15000, credit: 0 },
      { accountId: '1111', description: 'دفع نقدي', debit: 0, credit: 15000 },
    ]
  },
  {
    id: 'JV-2024-002', date: '2024-07-05', description: 'سداد دفعة للمورد شركة مواد البناء المتحدة', status: 'posted',
    lines: [
      { accountId: '2110', description: 'سداد فاتورة رقم 123', debit: 50000, credit: 0 },
      { accountId: '1112', description: 'تحويل بنكي', debit: 0, credit: 50000 },
    ]
  },
  {
    id: 'JV-2024-003', date: '2024-07-10', description: 'تسجيل إيراد مشروع مول جدة', status: 'draft',
    lines: [
      { accountId: '1112', description: 'استلام دفعة', debit: 100000, credit: 0 },
      { accountId: '4100', description: 'إيراد مستحق', debit: 0, credit: 100000 },
    ]
  },
];

const getStatusChip = (status: 'posted' | 'draft') => {
  switch (status) {
    case 'posted':
      return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">مرحّل</span>;
    case 'draft':
      return <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 rounded-full">مسودة</span>;
  }
};


const JournalVouchers: React.FC = () => {
  const [vouchers, setVouchers] = useState<JournalVoucher[]>(mockVouchers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<JournalVoucher | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | JournalVoucher['status']>('all');
  
  const emptyLine: JournalVoucherLine = { accountId: '', description: '', debit: 0, credit: 0 };
  const initialFormState: Omit<JournalVoucher, 'id'> = { date: '', description: '', status: 'draft', lines: [emptyLine, emptyLine]};
  const [formData, setFormData] = useState(initialFormState);

  const { totalDebit, totalCredit, isBalanced } = useMemo(() => {
    const totals = formData.lines.reduce((acc, line) => {
        acc.debit += Number(line.debit) || 0;
        acc.credit += Number(line.credit) || 0;
        return acc;
    }, { debit: 0, credit: 0 });
    return {
        totalDebit: totals.debit,
        totalCredit: totals.credit,
        isBalanced: totals.debit === totals.credit && totals.debit > 0,
    };
  }, [formData.lines]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleLineChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const newLines = [...formData.lines];
    const line = { ...newLines[index], [name]: value };
    
    if (name === 'debit' && Number(value) > 0) line.credit = 0;
    if (name === 'credit' && Number(value) > 0) line.debit = 0;
    
    newLines[index] = line;
    setFormData({ ...formData, lines: newLines });
  };

  const addLine = () => {
    setFormData({ ...formData, lines: [...formData.lines, emptyLine] });
  };

  const removeLine = (index: number) => {
    const newLines = formData.lines.filter((_, i) => i !== index);
    setFormData({ ...formData, lines: newLines });
  };
  
  const openAddModal = () => {
    setEditingVoucher(null);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };
  
  const openEditModal = (voucher: JournalVoucher) => {
    setEditingVoucher(voucher);
    setFormData({
        date: voucher.date,
        description: voucher.description,
        status: voucher.status,
        lines: voucher.lines,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingVoucher(null);
  };

  const handleSave = () => {
    if (!isBalanced) {
      alert('القيد غير متوازن. يجب أن يتساوى إجمالي المدين مع إجمالي الدائن.');
      return;
    }

    if (editingVoucher) {
      setVouchers(vouchers.map(v => v.id === editingVoucher.id ? { ...editingVoucher, ...formData } : v));
    } else {
      const newVoucher = { ...formData, id: `JV-2024-00${vouchers.length + 1}` };
      setVouchers([...vouchers, newVoucher]);
    }
    closeModal();
  };

  const handleDelete = (voucherId: string) => {
    if (window.confirm('هل أنت متأكد أنك تريد حذف هذا القيد؟')) {
        setVouchers(vouchers.filter(v => v.id !== voucherId));
    }
  };

  const filteredVouchers = useMemo(() => 
    vouchers.filter(v =>
      (v.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.id.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (statusFilter === 'all' || v.status === statusFilter)
    ), [vouchers, searchQuery, statusFilter]
  );
  
  return (
    <>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">القيود اليومية</h2>
          <div className="flex items-center space-x-2 space-x-reverse">
            <div className="relative">
                <input
                    type="text"
                    placeholder="بحث برقم القيد أو البيان..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-2 pl-10 pr-4 text-gray-700 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="absolute inset-y-0 left-0 flex items-center pl-3"><Search className="w-5 h-5 text-gray-400" /></span>
            </div>
            <button 
                onClick={openAddModal}
                className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              <PlusCircle size={16} className="ml-2"/>
              إضافة قيد جديد
            </button>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 space-x-reverse mb-6 border-t pt-4">
            <Filter size={16} className="text-gray-600"/>
            <span className="text-sm font-medium text-gray-700">تصفية:</span>
            <button onClick={() => setStatusFilter('all')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>الكل</button>
            <button onClick={() => setStatusFilter('draft')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'draft' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>مسودة</button>
            <button onClick={() => setStatusFilter('posted')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'posted' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>مرحّل</button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">رقم القيد</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">التاريخ</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">البيان</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجمالي مدين</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجمالي دائن</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الحالة</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredVouchers.map((voucher) => {
                const totals = voucher.lines.reduce((acc, line) => {
                    acc.debit += line.debit;
                    acc.credit += line.credit;
                    return acc;
                }, {debit: 0, credit: 0});
                return (
                  <tr key={voucher.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 border-b font-mono text-blue-600">{voucher.id}</td>
                    <td className="py-3 px-4 border-b">{voucher.date}</td>
                    <td className="py-3 px-4 border-b">{voucher.description}</td>
                    <td className="py-3 px-4 border-b">﷼{totals.debit.toLocaleString()}</td>
                    <td className="py-3 px-4 border-b">﷼{totals.credit.toLocaleString()}</td>
                    <td className="py-3 px-4 border-b">{getStatusChip(voucher.status)}</td>
                    <td className="py-3 px-4 border-b">
                      <div className="flex justify-center items-center space-x-2 space-x-reverse">
                          <button onClick={() => openEditModal(voucher)} className="text-blue-500 hover:text-blue-700 p-1"><Edit size={18}/></button>
                          <button onClick={() => handleDelete(voucher.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={18}/></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingVoucher ? "تعديل قيد يومية" : "إضافة قيد يومية جديد"}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">التاريخ</label>
              <input type="date" name="date" id="date" value={formData.date} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
             <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
              <select name="status" id="status" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value as 'draft' | 'posted'})} required className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white">
                <option value="draft">مسودة</option>
                <option value="posted">مرحّل</option>
              </select>
            </div>
            <div className="col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">البيان</label>
              <textarea name="description" id="description" value={formData.description} onChange={handleInputChange} required rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md"></textarea>
            </div>
          </div>

          <div className="overflow-x-auto -mx-6">
            <table className="min-w-full text-right">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-2 px-3 text-xs font-semibold text-gray-600">الحساب</th>
                  <th className="py-2 px-3 text-xs font-semibold text-gray-600">الوصف</th>
                  <th className="py-2 px-3 text-xs font-semibold text-gray-600">مدين</th>
                  <th className="py-2 px-3 text-xs font-semibold text-gray-600">دائن</th>
                  <th className="py-2 px-3 text-xs font-semibold text-gray-600"></th>
                </tr>
              </thead>
              <tbody>
                {formData.lines.map((line, index) => (
                  <tr key={index}>
                    <td className="p-1 w-1/3">
                      <select name="accountId" value={line.accountId} onChange={(e) => handleLineChange(index, e)} className="w-full text-sm p-1 border border-gray-300 rounded-md bg-white">
                        <option value="">اختر حساب...</option>
                        {mockAccounts.map(acc => <option key={acc.id} value={acc.id}>{acc.code} - {acc.name}</option>)}
                      </select>
                    </td>
                    <td className="p-1 w-1/3">
                      <input type="text" name="description" value={line.description} onChange={(e) => handleLineChange(index, e)} className="w-full text-sm p-1 border border-gray-300 rounded-md" />
                    </td>
                    <td className="p-1">
                      <input type="number" name="debit" value={line.debit} onChange={(e) => handleLineChange(index, e)} className="w-full text-sm p-1 border border-gray-300 rounded-md" />
                    </td>
                    <td className="p-1">
                      <input type="number" name="credit" value={line.credit} onChange={(e) => handleLineChange(index, e)} className="w-full text-sm p-1 border border-gray-300 rounded-md" />
                    </td>
                    <td className="p-1 text-center">
                      <button type="button" onClick={() => removeLine(index)} className="text-red-500 hover:text-red-700"><XCircle size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button type="button" onClick={addLine} className="mt-2 text-sm text-blue-600 hover:text-blue-800">+ إضافة سطر</button>
          
          <div className="mt-4 p-3 bg-gray-50 rounded-md flex justify-between items-center">
             <div>
                <span className={`font-bold ${isBalanced ? 'text-green-600' : 'text-red-600'}`}>
                    {isBalanced ? 'القيد متوازن' : 'القيد غير متوازن'}
                </span>
                <span className="text-sm text-gray-500 mr-2">
                    الفرق: ﷼{Math.abs(totalDebit - totalCredit).toLocaleString()}
                </span>
             </div>
             <div className="text-left">
                <div className="text-sm"> <span className="text-gray-500">مدين:</span> ﷼{totalDebit.toLocaleString()}</div>
                <div className="text-sm"> <span className="text-gray-500">دائن:</span> ﷼{totalCredit.toLocaleString()}</div>
             </div>
          </div>

          <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
            <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">إلغاء</button>
            <button type="submit" disabled={!isBalanced} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed">حفظ</button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default JournalVouchers;
