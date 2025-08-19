import React, { useState, useMemo } from 'react';
import type { User } from '../types';
import { PlusCircle, Search, Edit, Trash2, Filter } from 'lucide-react';
import Modal from '../components/ui/Modal';

const mockUsers: User[] = [
  { id: 'USR-001', name: 'أحمد محمود', email: 'ahmed.mahmoud@company.com', role: 'admin', status: 'active', avatarUrl: 'https://picsum.photos/100/100?random=1' },
  { id: 'USR-002', name: 'فاطمة الزهراء', email: 'fatima.zahra@company.com', role: 'accountant', status: 'active', avatarUrl: 'https://picsum.photos/100/100?random=2' },
  { id: 'USR-003', name: 'علي حسن', email: 'ali.hassan@company.com', role: 'project_manager', status: 'active', avatarUrl: 'https://picsum.photos/100/100?random=3' },
  { id: 'USR-004', name: 'سارة عبدالله', email: 'sara.abdullah@company.com', role: 'viewer', status: 'inactive', avatarUrl: 'https://picsum.photos/100/100?random=4' },
];

const roleMap: Record<User['role'], string> = {
  admin: 'مدير',
  accountant: 'محاسب',
  project_manager: 'مدير مشروع',
  viewer: 'مُشاهد'
};

const getStatusChip = (status: User['status']) => {
  return status === 'active' 
    ? <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">نشط</span>
    : <span className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 rounded-full">غير نشط</span>;
};

const getRoleChip = (role: User['role']) => {
    const styles = {
        admin: 'bg-red-100 text-red-800',
        accountant: 'bg-blue-100 text-blue-800',
        project_manager: 'bg-yellow-100 text-yellow-800',
        viewer: 'bg-indigo-100 text-indigo-800',
    }
    return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[role]}`}>{roleMap[role]}</span>
}

const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({ role: 'all', status: 'all' });

  type FormData = Omit<User, 'id' | 'avatarUrl'> & { password?: string };
  const initialFormState: FormData = { name: '', email: '', role: 'viewer', status: 'active', password: '' };
  const [formData, setFormData] = useState<FormData>(initialFormState);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openAddModal = () => {
    setEditingUser(null);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    const { id, avatarUrl, ...rest } = user;
    setFormData({ ...rest, password: '' });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const handleSave = () => {
    if (editingUser) {
      setUsers(users.map(u => u.id === editingUser.id ? { ...editingUser, ...formData } : u));
    } else {
      const newUser: User = {
        ...formData,
        id: `USR-00${users.length + 1}`,
        avatarUrl: `https://picsum.photos/100/100?random=${users.length + 1}`,
      };
      setUsers([...users, newUser]);
    }
    closeModal();
  };

  const handleDelete = (userId: string) => {
    if (window.confirm('هل أنت متأكد أنك تريد حذف هذا المستخدم؟')) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  const filteredUsers = useMemo(() =>
    users.filter(user =>
      (user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (filters.role === 'all' || user.role === filters.role) &&
      (filters.status === 'all' || user.status === filters.status)
    ), [users, searchQuery, filters]
  );

  return (
    <>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">إدارة المستخدمين</h2>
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
              إضافة مستخدم
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-4 space-x-reverse mb-6 border-t pt-4">
            <Filter size={16} className="text-gray-600"/>
            <div>
              <label htmlFor="roleFilter" className="text-sm font-medium text-gray-700 mr-2">الدور:</label>
              <select id="roleFilter" value={filters.role} onChange={e => setFilters({...filters, role: e.target.value})} className="px-3 py-1 border border-gray-300 rounded-md bg-white">
                <option value="all">الكل</option>
                {Object.entries(roleMap).map(([key, value]) => (
                  <option key={key} value={key}>{value}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="statusFilter" className="text-sm font-medium text-gray-700 mr-2">الحالة:</label>
              <select id="statusFilter" value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})} className="px-3 py-1 border border-gray-300 rounded-md bg-white">
                <option value="all">الكل</option>
                <option value="active">نشط</option>
                <option value="inactive">غير نشط</option>
              </select>
            </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">المستخدم</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">البريد الإلكتروني</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الدور</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الحالة</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="py-3 px-4 border-b">
                    <div className="flex items-center">
                      <img src={user.avatarUrl || `https://picsum.photos/100/100?random=${user.id}`} alt={user.name} className="w-10 h-10 rounded-full ml-3" />
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 border-b">{user.email}</td>
                  <td className="py-3 px-4 border-b">{getRoleChip(user.role)}</td>
                  <td className="py-3 px-4 border-b">{getStatusChip(user.status)}</td>
                  <td className="py-3 px-4 border-b">
                    <div className="flex justify-center items-center space-x-2 space-x-reverse">
                      <button onClick={() => openEditModal(user)} className="text-blue-500 hover:text-blue-700 p-1"><Edit size={18} /></button>
                      <button onClick={() => handleDelete(user.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingUser ? "تعديل مستخدم" : "إضافة مستخدم جديد"}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">الاسم الكامل</label>
              <input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
              <input type="email" name="email" id="email" value={formData.email} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
              <input type="password" name="password" id="password" value={formData.password} onChange={handleInputChange} required={!editingUser} className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder={editingUser ? "اتركه فارغاً لعدم التغيير" : ""} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">الدور</label>
                <select name="role" id="role" value={formData.role} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white">
                  {Object.entries(roleMap).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
                <select name="status" id="status" value={formData.status} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white">
                  <option value="active">نشط</option>
                  <option value="inactive">غير نشط</option>
                </select>
              </div>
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

export default Users;
