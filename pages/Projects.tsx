
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Project } from '../types';
import { PlusCircle, Filter, Edit, Trash2 } from 'lucide-react';
import Modal from '../components/ui/Modal';

const mockProjects: Project[] = [
  { id: 'PROJ-001', name: 'بناء برج الرياض', client: 'شركة المملكة القابضة', budget: 5000000, spent: 2300000, status: 'active', startDate: '2023-01-15', endDate: '2025-06-30' },
  { id: 'PROJ-002', name: 'تطوير طريق الملك فهد', client: 'وزارة النقل', budget: 12000000, spent: 11500000, status: 'completed', startDate: '2022-03-01', endDate: '2023-12-20' },
  { id: 'PROJ-003', name: 'تشييد مول جدة', client: 'مجموعة الفطيم', budget: 8500000, spent: 4000000, status: 'active', startDate: '2023-05-20', endDate: '2026-01-10' },
  { id: 'PROJ-004', name: 'صيانة شبكة المياه بالدمام', client: 'الهيئة الملكية', budget: 2000000, spent: 2100000, status: 'on_hold', startDate: '2023-08-01', endDate: '2024-05-01' },
];

const getStatusChip = (status: 'active' | 'completed' | 'on_hold') => {
  switch (status) {
    case 'active':
      return <span className="px-2 py-1 text-xs font-semibold text-blue-800 bg-blue-100 rounded-full">نشط</span>;
    case 'completed':
      return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">مكتمل</span>;
    case 'on_hold':
      return <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-100 rounded-full">متوقف</span>;
  }
};

const Projects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | Project['status']>('all');

  const initialFormState: Omit<Project, 'id' | 'spent' | 'status'> = {
    name: '',
    client: '',
    budget: 0,
    startDate: '',
    endDate: ''
  };
  const [formData, setFormData] = useState(initialFormState);

  const filteredProjects = useMemo(() => {
    if (statusFilter === 'all') {
      return projects;
    }
    return projects.filter(p => p.status === statusFilter);
  }, [projects, statusFilter]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'budget' ? Number(value) : value });
  };

  const openAddModal = () => {
    setEditingProject(null);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      client: project.client,
      budget: project.budget,
      startDate: project.startDate,
      endDate: project.endDate,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleSave = () => {
    if (editingProject) {
      setProjects(projects.map(p => p.id === editingProject.id ? { ...editingProject, ...formData } : p));
    } else {
      const newProject: Project = { 
        ...formData, 
        id: `PROJ-00${projects.length + 1}`,
        spent: 0, // New projects start with 0 spent
        status: 'active' // New projects are active by default
      };
      setProjects([...projects, newProject]);
    }
    closeModal();
  };

  const handleDelete = (projectId: string) => {
    if (window.confirm('هل أنت متأكد أنك تريد حذف هذا المشروع؟')) {
        setProjects(projects.filter(p => p.id !== projectId));
    }
  };
  
  return (
    <>
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">إدارة المشاريع</h2>
          <div className="flex items-center space-x-2 space-x-reverse">
              <button 
                onClick={openAddModal}
                className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                  <PlusCircle size={16} className="ml-2"/>
                  إضافة مشروع جديد
              </button>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 space-x-reverse mb-6 border-t pt-4">
          <Filter size={16} className="text-gray-600"/>
          <span className="text-sm font-medium text-gray-700">تصفية حسب الحالة:</span>
          <button onClick={() => setStatusFilter('all')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>الكل</button>
          <button onClick={() => setStatusFilter('active')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'active' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>نشط</button>
          <button onClick={() => setStatusFilter('completed')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'completed' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>مكتمل</button>
          <button onClick={() => setStatusFilter('on_hold')} className={`px-3 py-1 text-sm rounded-full ${statusFilter === 'on_hold' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>متوقف</button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">اسم المشروع</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">العميل</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الميزانية</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">المصروفات</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">التقدم</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">الحالة</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">تاريخ البدء</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">تاريخ الانتهاء</th>
                <th className="py-3 px-4 border-b text-sm font-semibold text-gray-600">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.map((project) => {
                const progress = project.budget > 0 ? Math.min(Math.round((project.spent / project.budget) * 100), 100) : 0;
                return (
                  <tr key={project.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 border-b">
                       <Link to={`/projects/${project.id}`} className="text-blue-600 hover:underline font-semibold">
                        {project.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4 border-b">{project.client}</td>
                    <td className="py-3 px-4 border-b">﷼{project.budget.toLocaleString()}</td>
                    <td className="py-3 px-4 border-b">﷼{project.spent.toLocaleString()}</td>
                    <td className="py-3 px-4 border-b">
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                      </div>
                      <span className="text-xs">{progress}%</span>
                    </td>
                    <td className="py-3 px-4 border-b">{getStatusChip(project.status)}</td>
                    <td className="py-3 px-4 border-b">{project.startDate}</td>
                    <td className="py-3 px-4 border-b">{project.endDate}</td>
                    <td className="py-3 px-4 border-b">
                      <div className="flex justify-center items-center space-x-2 space-x-reverse">
                          <button onClick={() => openEditModal(project)} className="text-blue-500 hover:text-blue-700 p-1" aria-label={`تعديل ${project.name}`}><Edit size={18}/></button>
                          <button onClick={() => handleDelete(project.id)} className="text-red-500 hover:text-red-700 p-1" aria-label={`حذف ${project.name}`}><Trash2 size={18}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingProject ? "تعديل بيانات المشروع" : "إضافة مشروع جديد"}>
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">اسم المشروع</label>
              <input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="client" className="block text-sm font-medium text-gray-700 mb-1">العميل</label>
              <input type="text" name="client" id="client" value={formData.client} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-1">الميزانية (﷼)</label>
              <input type="number" name="budget" id="budget" value={formData.budget} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">تاريخ البدء</label>
              <input type="date" name="startDate" id="startDate" value={formData.startDate} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">تاريخ الانتهاء المتوقع</label>
              <input type="date" name="endDate" id="endDate" value={formData.endDate} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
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

export default Projects;
