
import React, { useState, useMemo } from 'react';
import type { ChangeOrder } from '../types';
import { PlusCircle, Search, Edit, Trash2, Filter, CheckCircle, Clock, XCircle } from 'lucide-react';
import Modal from '../components/ui/Modal';
import StatCard from '../components/ui/StatCard';

const mockChangeOrders: ChangeOrder[] = [
  { id: 'CO-001', projectName: 'بناء برج الرياض', date: '2024-03-15', description: 'إضافة دور إضافي للطابق العلوي', amount: 150000, status: 'approved' },
  { id: 'CO-002', projectName: 'تشييد مول جدة', date: '2024-04-01', description: 'تغيير نوع الرخام المستخدم في المدخل الرئيسي', amount: -25000, status: 'approved' },
  { id: 'CO-003', projectName: 'بناء برج الرياض', date: '2024-05-20', description: 'تعديل تصميم نظام التكييف', amount: 45000, status: 'pending' },
  { id: 'CO-004', projectName: 'تطوير طريق الملك فهد', date: '2023-09-10', description: 'إلغاء جزء من أعمال التشجير', amount: -75000, status: 'rejected' },
];

const getStatusChip = (status: ChangeOrder['status']) => {
  const styles = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };
  const text = {
    pending: 'قيد المراجعة',
    approved: 'معتمد',
    rejected: 'مرفوض',
  };
  return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}>{text[status]}</span>;
};

const ChangeOrders: React.FC = () => {
  const [changeOrders, setChangeOrders] = useState<ChangeOrder[]>(mockChangeOrders);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ChangeOrder | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ChangeOrder['status']>('all');

  const initialFormState: Omit<ChangeOrder, 'id'> = { projectName: '', date: '', description: '', amount: 0, status: 'pending' };
  const [formData, setFormData] = useState(initialFormState);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'amount' ? Number(value) : value });
  };

  const openAddModal = () => {
    setEditingOrder(null);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };

  const openEditModal = (order: ChangeOrder) => {
    setEditingOrder(order);
    setFormData(order);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingOrder(null);
  };

  const handleSave = () => {
    if (editingOrder) {
      setChangeOrders(changeOrders.map(o => o.id === editingOrder.id ? { ...editingOrder, ...formData } : o));
    } else {
      const newOrder = { ...formData, id: `CO-00${changeOrders.length + 1}` };
      setChangeOrders([...changeOrders, newOrder]);
    }
    closeModal();
  };

  const handleDelete = (orderId: string) => {
    if (window.confirm('هل أنت متأكد أنك تريد حذف أمر التغيير هذا؟')) {
      setChangeOrders(changeOrders.filter(o => o.id !== orderId));
    }
  };

  const filteredOrders = useMemo(() =>
    changeOrders.filter(order =>
      (order.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (statusFilter === 'all' || order.status === statusFilter)
    ), [changeOrders, searchQuery, statusFilter]);

  const totals = useMemo(() => {
    return changeOrders.reduce((acc, order) => {
        if (order.status === 'approved') acc.approved += order.amount;
        if (order.status === 'pending') acc.pending += order.amount;
        return acc;
    }, { approved: 0, pending: 0 });
  }, [changeOrders]);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <StatCard 
              icon={<CheckCircle className="text-green-500" />}
              title="قيمة الأوامر المعتمدة"
              value={`﷼ ${totals.approved.toLocaleString()}`}
          />
          <StatCard 
              icon={<Clock className="text-yellow-500" />}
              title="قيمة الأوامر قيد المراجعة"
              value={`﷼ ${totals.pending.toLocaleString()}`}
          />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">إدارة أوامر التغيير</h2>
          <div className="flex items-center space-x-2 space-x-reverse">
            <div className="relative">
              <input
                type="text"
                placeholder="بحث..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-2 pl-10 pr-4 text-gray-700 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="absolute inset-y-0 left-0 flex items-center pl-3"><Search className="w-5 h-5 text-gray-400" /></span>
            </div>
            <button onClick={openAddModal} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
              <PlusCircle size={16} className="ml-2" />
              إضافة أمر تغيير
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2 space-x-reverse mb-6 border-t pt-4">
            <Filter size={16} className="text-gray-600"/>
            <span className="text-sm font-medium text-gray-700">تصفية:</span>
            <button onClick={() => setStatusFilter('all')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>الكل</button>
            <button onClick={() => setStatusFilter('pending')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'pending' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>قيد المراجعة</button>
            <button onClick={() => setStatusFilter('approved')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'approved' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>معتمد</button>
            <button onClick={() => setStatusFilter('rejected')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'rejected' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>مرفوض</button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الرقم</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">المشروع</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">التاريخ</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الوصف</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">المبلغ</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الحالة</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 border-b font-mono text-blue-600">{order.id}</td>
                  <td className="py-3 px-4 border-b">{order.projectName}</td>
                  <td className="py-3 px-4 border-b">{order.date}</td>
                  <td className="py-3 px-4 border-b max-w-sm truncate">{order.description}</td>
                  <td className={`py-3 px-4 border-b font-semibold ${order.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {order.amount >= 0 ? `+ ﷼${order.amount.toLocaleString()}` : `- ﷼${Math.abs(order.amount).toLocaleString()}`}
                  </td>
                  <td className="py-3 px-4 border-b">{getStatusChip(order.status)}</td>
                  <td className="py-3 px-4 border-b">
                    <div className="flex justify-center items-center space-x-2 space-x-reverse">
                      {order.status === 'pending' ? (
                        <>
                          <button onClick={() => openEditModal(order)} className="text-blue-500 hover:text-blue-700 p-1"><Edit size={18} /></button>
                          <button onClick={() => handleDelete(order.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={18} /></button>
                        </>
                      ) : (
                        <span className="text-gray-400 text-xs">لا إجراءات</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingOrder ? "تعديل أمر تغيير" : "إضافة أمر تغيير جديد"}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="space-y-4">
            <div>
              <label htmlFor="projectName" className="block text-sm font-medium text-gray-700 mb-1">اسم المشروع</label>
              <input type="text" name="projectName" id="projectName" value={formData.projectName} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">التاريخ</label>
                    <input type="date" name="date" id="date" value={formData.date} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">المبلغ (﷼)</label>
                    <input type="number" name="amount" id="amount" value={formData.amount} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="سالب للتخفيض" />
                </div>
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
              <textarea name="description" id="description" value={formData.description} onChange={handleInputChange} required rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md"></textarea>
            </div>
             <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
              <select name="status" id="status" value={formData.status} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white">
                <option value="pending">قيد المراجعة</option>
                <option value="approved">معتمد</option>
                <option value="rejected">مرفوض</option>
              </select>
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
            <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">إلغاء</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default ChangeOrders;
