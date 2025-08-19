
import React, { useState, useMemo } from 'react';
import type { InventoryItem } from '../types';
import { PlusCircle, Search, Edit, Trash2, Archive } from 'lucide-react';
import Modal from '../components/ui/Modal';
import StatCard from '../components/ui/StatCard';

const mockInventory: InventoryItem[] = [
  { id: 'MAT-001', name: 'أسمنت مقاوم - 50 كغ', category: 'مواد بناء', quantity: 500, unit: 'كيس', averageCost: 24.5 },
  { id: 'MAT-002', name: 'حديد تسليح - 16 مم', category: 'مواد بناء', quantity: 25, unit: 'طن', averageCost: 2150 },
  { id: 'MAT-003', name: 'كابلات كهربائية - 4 مم', category: 'مواد كهربائية', quantity: 1500, unit: 'متر', averageCost: 3.2 },
  { id: 'EQP-001', name: 'مثقاب كهربائي Bosch', category: 'معدات يدوية', quantity: 10, unit: 'قطعة', averageCost: 450 },
  { id: 'MAT-004', name: 'مواسير سباكة PVC - 4 بوصة', category: 'مواد سباكة', quantity: 300, unit: 'متر', averageCost: 15 },
];

const Inventory: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventory);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const initialFormState: Omit<InventoryItem, 'id'> = { name: '', category: '', quantity: 0, unit: '', averageCost: 0 };
  const [formData, setFormData] = useState(initialFormState);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const isNumberField = ['quantity', 'averageCost'].includes(name);
    setFormData({ ...formData, [name]: isNumberField ? Number(value) : value });
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData(item);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSave = () => {
    if (editingItem) {
      setInventory(inventory.map(item => item.id === editingItem.id ? { ...editingItem, ...formData } : item));
    } else {
      const newItem: InventoryItem = {
        ...formData,
        id: `MAT-00${inventory.length + 1}`,
      };
      setInventory([...inventory, newItem]);
    }
    closeModal();
  };

  const handleDelete = (itemId: string) => {
    if (window.confirm('هل أنت متأكد أنك تريد حذف هذا الصنف من المخزون؟')) {
      setInventory(inventory.filter(item => item.id !== itemId));
    }
  };

  const filteredInventory = useMemo(() =>
    inventory.filter(item =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
    ), [inventory, searchQuery]
  );
  
  const totalInventoryValue = useMemo(() => 
    inventory.reduce((total, item) => total + (item.quantity * item.averageCost), 0),
  [inventory]);

  return (
    <>
      <div className="mb-6">
        <StatCard 
            icon={<Archive className="text-blue-500" />}
            title="القيمة الإجمالية للمخزون"
            value={`﷼ ${totalInventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
        />
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">إدارة المخزون</h2>
          <div className="flex items-center space-x-2 space-x-reverse">
            <div className="relative">
              <input
                type="text"
                placeholder="بحث..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-2 pl-10 pr-4 text-gray-700 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="بحث في المخزون"
              />
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Search className="w-5 h-5 text-gray-400" />
              </span>
            </div>
            <button
              onClick={openAddModal}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <PlusCircle size={16} className="ml-2" />
              إضافة صنف جديد
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-right">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">رمز الصنف</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">اسم الصنف</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الفئة</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الكمية المتاحة</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الوحدة</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">متوسط التكلفة</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجمالي القيمة</th>
                <th scope="col" className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 border-b font-mono text-blue-600">{item.id}</td>
                  <td className="py-3 px-4 border-b">{item.name}</td>
                  <td className="py-3 px-4 border-b">{item.category}</td>
                  <td className="py-3 px-4 border-b font-medium text-center">{item.quantity.toLocaleString()}</td>
                  <td className="py-3 px-4 border-b text-center">{item.unit}</td>
                  <td className="py-3 px-4 border-b">﷼{item.averageCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-4 border-b font-semibold">﷼{(item.quantity * item.averageCost).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-4 border-b">
                    <div className="flex justify-center items-center space-x-2 space-x-reverse">
                      <button onClick={() => openEditModal(item)} className="text-blue-500 hover:text-blue-700 p-1" aria-label={`تعديل ${item.name}`}><Edit size={18} /></button>
                      <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 p-1" aria-label={`حذف ${item.name}`}><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingItem ? "تعديل بيانات الصنف" : "إضافة صنف جديد"}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">اسم الصنف</label>
              <input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
              <input type="text" name="category" id="category" value={formData.category} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">الكمية</label>
                <input type="number" name="quantity" id="quantity" value={formData.quantity} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-1">الوحدة</label>
                <input type="text" name="unit" id="unit" value={formData.unit} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="مثال: كيس، قطعة، متر" />
              </div>
            </div>
            <div>
              <label htmlFor="averageCost" className="block text-sm font-medium text-gray-700 mb-1">متوسط التكلفة (لل وحدة)</label>
              <input type="number" step="0.01" name="averageCost" id="averageCost" value={formData.averageCost} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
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

export default Inventory;
