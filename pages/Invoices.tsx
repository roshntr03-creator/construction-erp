
import React, { useState, useMemo } from 'react';
import type { Invoice } from '../types';
import { PlusCircle, Search, Edit, Trash2, Filter, DollarSign, CheckCircle, Clock } from 'lucide-react';
import Modal from '../components/ui/Modal';
import StatCard from '../components/ui/StatCard';

const mockInvoices: Invoice[] = [
  { id: 'INV-2024-001', project: 'بناء برج الرياض', amount: 250000, status: 'paid', issueDate: '2024-05-01', dueDate: '2024-05-31' },
  { id: 'INV-2024-002', project: 'تشييد مول جدة', amount: 150000, status: 'unpaid', issueDate: '2024-06-10', dueDate: '2024-07-10' },
  { id: 'INV-2024-003', project: 'تطوير طريق الملك فهد', amount: 500000, status: 'paid', issueDate: '2023-11-20', dueDate: '2023-12-20' },
  { id: 'INV-2024-004', project: 'بناء برج الرياض', amount: 120000, status: 'overdue', issueDate: '2024-04-15', dueDate: '2024-05-15' },
];

const getStatusChip = (status: 'paid' | 'unpaid' | 'overdue') => {
  switch (status) {
    case 'paid':
      return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">مدفوعة</span>;
    case 'unpaid':
      return <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-100 rounded-full">غير مدفوعة</span>;
    case 'overdue':
      return <span className="px-2 py-1 text-xs font-semibold text-red-800 bg-red-100 rounded-full">متأخرة</span>;
  }
};

const Invoices: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Invoice['status']>('all');
  
  const initialFormState: Omit<Invoice, 'id'> = { project: '', amount: 0, status: 'unpaid', issueDate: '', dueDate: '' };
  const [formData, setFormData] = useState(initialFormState);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'amount' ? Number(value) : value });
  };

  const openAddModal = () => {
    setEditingInvoice(null);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };

  const openEditModal = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setFormData({
        project: invoice.project,
        amount: invoice.amount,
        status: invoice.status,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingInvoice(null);
  };

  const handleSave = () => {
    if (editingInvoice) {
      setInvoices(invoices.map(i => i.id === editingInvoice.id ? { ...editingInvoice, ...formData } : i));
    } else {
      const newInvoice = { ...formData, id: `INV-2024-00${invoices.length + 1}` };
      setInvoices([...invoices, newInvoice]);
    }
    closeModal();
  };

  const handleDelete = (invoiceId: string) => {
    if (window.confirm('هل أنت متأكد أنك تريد حذف هذه الفاتورة؟')) {
        setInvoices(invoices.filter(i => i.id !== invoiceId));
    }
  };

  const filteredInvoices = useMemo(() => 
    invoices.filter(invoice =>
      (invoice.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.id.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (statusFilter === 'all' || invoice.status === statusFilter)
    ), [invoices, searchQuery, statusFilter]
  );

  const totals = useMemo(() => {
    return invoices.reduce((acc, inv) => {
        acc.total += inv.amount;
        if (inv.status === 'paid') acc.paid += inv.amount;
        if (inv.status === 'unpaid' || inv.status === 'overdue') acc.due += inv.amount;
        return acc;
    }, { total: 0, paid: 0, due: 0 });
  }, [invoices]);

  return (
    <>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard 
            icon={<DollarSign className="text-blue-500" />}
            title="إجمالي الفواتير"
            value={`﷼ ${totals.total.toLocaleString()}`}
        />
        <StatCard 
            icon={<CheckCircle className="text-green-500" />}
            title="إجمالي المدفوع"
            value={`﷼ ${totals.paid.toLocaleString()}`}
        />
        <StatCard 
            icon={<Clock className="text-red-500" />}
            title="إجمالي المستحق"
            value={`﷼ ${totals.due.toLocaleString()}`}
        />
    </div>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">إدارة الفواتير</h2>
          <div className="flex items-center space-x-2 space-x-reverse">
            <div className="relative">
                <input
                    type="text"
                    placeholder="بحث برقم الفاتورة أو المشروع..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-2 pl-10 pr-4 text-gray-700 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="بحث في الفواتير"
                />
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <Search className="w-5 h-5 text-gray-400" />
                </span>
            </div>
            <button 
                onClick={openAddModal}
                className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <PlusCircle size={16} className="ml-2"/>
              إصدار فاتورة جديدة
            </button>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 space-x-reverse mb-6 border-t pt-4">
            <Filter size={16} className="text-gray-600"/>
            <span className="text-sm font-medium text-gray-700">تصفية:</span>
            <button onClick={() => setStatusFilter('all')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>الكل</button>
            <button onClick={() => setStatusFilter('paid')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'paid' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>مدفوعة</button>
            <button onClick={() => setStatusFilter('unpaid')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'unpaid' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>غير مدفوعة</button>
            <button onClick={() => setStatusFilter('overdue')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'overdue' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>متأخرة</button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-right">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">رقم الفاتورة</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">المشروع</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">المبلغ</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الحالة</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">تاريخ الإصدار</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">تاريخ الاستحقاق</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 border-b font-mono text-blue-600">{invoice.id}</td>
                  <td className="py-3 px-4 border-b">{invoice.project}</td>
                  <td className="py-3 px-4 border-b">﷼{invoice.amount.toLocaleString()}</td>
                  <td className="py-3 px-4 border-b">{getStatusChip(invoice.status)}</td>
                  <td className="py-3 px-4 border-b">{invoice.issueDate}</td>
                  <td className="py-3 px-4 border-b">{invoice.dueDate}</td>
                  <td className="py-3 px-4 border-b">
                    <div className="flex justify-center items-center space-x-2 space-x-reverse">
                        <button onClick={() => openEditModal(invoice)} className="text-blue-500 hover:text-blue-700 p-1" aria-label={`تعديل فاتورة ${invoice.id}`}><Edit size={18}/></button>
                        <button onClick={() => handleDelete(invoice.id)} className="text-red-500 hover:text-red-700 p-1" aria-label={`حذف فاتورة ${invoice.id}`}><Trash2 size={18}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingInvoice ? "تعديل الفاتورة" : "إصدار فاتورة جديدة"}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="space-y-4">
            <div>
              <label htmlFor="project" className="block text-sm font-medium text-gray-700 mb-1">المشروع</label>
              <input type="text" name="project" id="project" value={formData.project} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">المبلغ (﷼)</label>
              <input type="number" name="amount" id="amount" value={formData.amount} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
             <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
              <select name="status" id="status" value={formData.status} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                <option value="unpaid">غير مدفوعة</option>
                <option value="paid">مدفوعة</option>
                <option value="overdue">متأخرة</option>
              </select>
            </div>
            <div>
              <label htmlFor="issueDate" className="block text-sm font-medium text-gray-700 mb-1">تاريخ الإصدار</label>
              <input type="date" name="issueDate" id="issueDate" value={formData.issueDate} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">تاريخ الاستحقاق</label>
              <input type="date" name="dueDate" id="dueDate" value={formData.dueDate} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
            <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500">
              إلغاء
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              حفظ
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Invoices;
