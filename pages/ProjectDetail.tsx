import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Briefcase, Calendar, User, DollarSign, ArrowLeft, PlusCircle, Edit, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import Card from '../components/ui/Card';
import Tabs from '../components/ui/Tabs';
import Modal from '../components/ui/Modal';
import type { Project, Invoice, PurchaseOrder, ChangeOrder, Custody, BudgetLine } from '../types';

// In a real app, this data would be fetched from an API based on the project ID
// For this mock, we import all data and filter it.
// --- MOCK DATA START ---
const mockProjects: Project[] = [
  { id: 'PROJ-001', name: 'بناء برج الرياض', client: 'شركة المملكة القابضة', budget: 5000000, spent: 2300000, status: 'active', startDate: '2023-01-15', endDate: '2025-06-30' },
  { id: 'PROJ-002', name: 'تطوير طريق الملك فهد', client: 'وزارة النقل', budget: 12000000, spent: 11500000, status: 'completed', startDate: '2022-03-01', endDate: '2023-12-20' },
  { id: 'PROJ-003', name: 'تشييد مول جدة', client: 'مجموعة الفطيم', budget: 8500000, spent: 4000000, status: 'active', startDate: '2023-05-20', endDate: '2026-01-10' },
  { id: 'PROJ-004', name: 'صيانة شبكة المياه بالدمام', client: 'الهيئة الملكية', budget: 2000000, spent: 2100000, status: 'on_hold', startDate: '2023-08-01', endDate: '2024-05-01' },
];

const mockInvoices: Invoice[] = [
  { id: 'INV-2024-001', project: 'بناء برج الرياض', amount: 250000, status: 'paid', issueDate: '2024-05-01', dueDate: '2024-05-31' },
  { id: 'INV-2024-002', project: 'تشييد مول جدة', amount: 150000, status: 'unpaid', issueDate: '2024-06-10', dueDate: '2024-07-10' },
  { id: 'INV-2024-004', project: 'بناء برج الرياض', amount: 120000, status: 'overdue', issueDate: '2024-04-15', dueDate: '2024-05-15' },
];

const mockPurchaseOrders: PurchaseOrder[] = [
  { id: 'PO-2024-001', supplierName: 'شركة مواد البناء المتحدة', projectName: 'بناء برج الرياض', date: '2024-06-25', status: 'approved', lines: [{ description: 'أسمنت', quantity: 200, unitPrice: 25 }] },
  { id: 'PO-2024-002', supplierName: 'مقاولات الكهرباء الحديثة', projectName: 'تشييد مول جدة', date: '2024-07-02', status: 'submitted', lines: [{ description: 'كابلات', quantity: 5, unitPrice: 500 }] },
];

const mockChangeOrders: ChangeOrder[] = [
  { id: 'CO-001', projectName: 'بناء برج الرياض', date: '2024-03-15', description: 'إضافة دور إضافي', amount: 150000, status: 'approved' },
  { id: 'CO-003', projectName: 'بناء برج الرياض', date: '2024-05-20', description: 'تعديل تصميم التكييف', amount: 45000, status: 'pending' },
];

const mockCustodies: Custody[] = [
  { id: 'CUST-001', employeeId: 'EMP-002', employeeName: 'مريم الغامدي', projectId: 'PROJ-003', projectName: 'تشييد مول جدة', date: '2024-06-20', description: 'مصاريف نثرية للمشروع', amount: 5000, settledAmount: 3500, status: 'open' },
];

const mockBudgetLines: BudgetLine[] = [
    { id: 'BL-01', projectId: 'PROJ-001', category: 'مواد بناء', budgetItem: 'أسمنت وحديد', budgetAmount: 800000, actualAmount: 950000 },
    { id: 'BL-02', projectId: 'PROJ-001', category: 'أجور العمال', budgetItem: 'رواتب العمال والفنيين', budgetAmount: 600000, actualAmount: 550000 },
    { id: 'BL-03', projectId: 'PROJ-001', category: 'مقاولين بالباطن', budgetItem: 'أعمال الكهرباء والسباكة', budgetAmount: 700000, actualAmount: 650000 },
    { id: 'BL-04', projectId: 'PROJ-001', category: 'معدات', budgetItem: 'إيجار رافعات ومعدات', budgetAmount: 200000, actualAmount: 150000 },
    { id: 'BL-05', projectId: 'PROJ-003', category: 'مواد بناء', budgetItem: 'خرسانة جاهزة', budgetAmount: 2500000, actualAmount: 2300000 },
    { id: 'BL-06', projectId: 'PROJ-003', category: 'مقاولين بالباطن', budgetItem: 'أعمال التكييف', budgetAmount: 1500000, actualAmount: 1700000 },
];

// --- MOCK DATA END ---

const getStatusChip = (status: 'active' | 'completed' | 'on_hold') => {
  switch (status) {
    case 'active': return <span className="px-3 py-1 text-sm font-semibold text-blue-800 bg-blue-100 rounded-full">نشط</span>;
    case 'completed': return <span className="px-3 py-1 text-sm font-semibold text-green-800 bg-green-100 rounded-full">مكتمل</span>;
    case 'on_hold': return <span className="px-3 py-1 text-sm font-semibold text-yellow-800 bg-yellow-100 rounded-full">متوقف</span>;
  }
};

const BudgetTabContent: React.FC<{ initialLines: BudgetLine[]; onBudgetUpdate: (lines: BudgetLine[]) => void; }> = ({ initialLines, onBudgetUpdate }) => {
    const [lines, setLines] = useState(initialLines);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLine, setEditingLine] = useState<BudgetLine | null>(null);

    const initialFormState: Omit<BudgetLine, 'id' | 'projectId'> = { category: 'مواد بناء', budgetItem: '', budgetAmount: 0, actualAmount: 0 };
    const [formData, setFormData] = useState(initialFormState);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: ['budgetAmount', 'actualAmount'].includes(name) ? Number(value) : value }));
    };

    const openAddModal = () => {
        setEditingLine(null);
        setFormData(initialFormState);
        setIsModalOpen(true);
    };

    const openEditModal = (line: BudgetLine) => {
        setEditingLine(line);
        setFormData({ category: line.category, budgetItem: line.budgetItem, budgetAmount: line.budgetAmount, actualAmount: line.actualAmount });
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleSave = () => {
        let newLines;
        if (editingLine) {
            newLines = lines.map(l => l.id === editingLine.id ? { ...editingLine, ...formData } : l);
        } else {
            const newLine: BudgetLine = { ...formData, id: `BL-${Date.now()}`, projectId: initialLines[0]?.projectId || '' };
            newLines = [...lines, newLine];
        }
        setLines(newLines);
        onBudgetUpdate(newLines);
        closeModal();
    };

    const handleDelete = (lineId: string) => {
        if (window.confirm('هل أنت متأكد من حذف هذا البند؟')) {
            const newLines = lines.filter(l => l.id !== lineId);
            setLines(newLines);
            onBudgetUpdate(newLines);
        }
    };

    const { totals, chartData } = useMemo(() => {
        const totals = lines.reduce((acc, line) => {
            acc.budget += line.budgetAmount;
            acc.actual += line.actualAmount;
            return acc;
        }, { budget: 0, actual: 0 });

        const groupedByCategory = lines.reduce<{[key: string]: { budgetAmount: number, actualAmount: number }}>((acc, line) => {
            if (!acc[line.category]) {
                acc[line.category] = { budgetAmount: 0, actualAmount: 0 };
            }
            acc[line.category].budgetAmount += line.budgetAmount;
            acc[line.category].actualAmount += line.actualAmount;
            return acc;
        }, {});

        const chartData = Object.entries(groupedByCategory).map(([name, values]) => ({ name, ...values }));

        return { totals, chartData };
    }, [lines]);

    return (
        <div>
            <div className="flex justify-end mb-4">
                <button onClick={openAddModal} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                    <PlusCircle size={16} className="ml-2" /> إضافة بند جديد
                </button>
            </div>

            {chartData.length > 0 && <div className="mb-8 h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" tickFormatter={(value) => `﷼${(value as number / 1000)}k`}/>
                        <YAxis type="category" dataKey="name" width={100} />
                        <Tooltip formatter={(value: number) => `﷼${value.toLocaleString()}`} />
                        <Legend />
                        <Bar dataKey="budgetAmount" fill="#8884d8" name="الميزانية" />
                        <Bar dataKey="actualAmount" fill="#82ca9d" name="الفعلي" />
                    </BarChart>
                </ResponsiveContainer>
            </div>}
            
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white text-right text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 border-b">الفئة</th>
                            <th className="p-3 border-b">البند</th>
                            <th className="p-3 border-b">الميزانية المعتمدة</th>
                            <th className="p-3 border-b">المصروفات الفعلية</th>
                            <th className="p-3 border-b">المتبقي</th>
                            <th className="p-3 border-b">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lines.map(line => {
                            const remaining = line.budgetAmount - line.actualAmount;
                            return (
                                <tr key={line.id}>
                                    <td className="p-3 border-b">{line.category}</td>
                                    <td className="p-3 border-b">{line.budgetItem}</td>
                                    <td className="p-3 border-b">﷼{line.budgetAmount.toLocaleString()}</td>
                                    <td className="p-3 border-b">﷼{line.actualAmount.toLocaleString()}</td>
                                    <td className={`p-3 border-b font-semibold ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>﷼{remaining.toLocaleString()}</td>
                                    <td className="p-3 border-b">
                                        <div className="flex items-center space-x-2 space-x-reverse">
                                            <button onClick={() => openEditModal(line)} className="text-blue-500 hover:text-blue-700 p-1"><Edit size={16} /></button>
                                            <button onClick={() => handleDelete(line.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot className="bg-gray-100 font-bold">
                        <tr>
                            <td className="p-3" colSpan={2}>الإجمالي</td>
                            <td className="p-3">﷼{totals.budget.toLocaleString()}</td>
                            <td className="p-3">﷼{totals.actual.toLocaleString()}</td>
                            <td className={`p-3 ${totals.budget - totals.actual >= 0 ? 'text-green-700' : 'text-red-700'}`}>﷼{(totals.budget - totals.actual).toLocaleString()}</td>
                            <td className="p-3"></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
             <Modal isOpen={isModalOpen} onClose={closeModal} title={editingLine ? "تعديل بند الميزانية" : "إضافة بند جديد للميزانية"}>
                <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                    <div className="space-y-4">
                         <div>
                            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
                            <select name="category" id="category" value={formData.category} onChange={handleInputChange} className="w-full px-3 py-2 border bg-white border-gray-300 rounded-md">
                                <option>مواد بناء</option>
                                <option>أجور العمال</option>
                                <option>مقاولين بالباطن</option>
                                <option>معدات</option>
                                <option>مصاريف إدارية</option>
                                <option>أخرى</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="budgetItem" className="block text-sm font-medium text-gray-700 mb-1">وصف البند</label>
                            <input type="text" name="budgetItem" id="budgetItem" value={formData.budgetItem} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="budgetAmount" className="block text-sm font-medium text-gray-700 mb-1">المبلغ المعتمد</label>
                                <input type="number" name="budgetAmount" id="budgetAmount" value={formData.budgetAmount} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                            </div>
                            <div>
                                <label htmlFor="actualAmount" className="block text-sm font-medium text-gray-700 mb-1">المبلغ الفعلي</label>
                                <input type="number" name="actualAmount" id="actualAmount" value={formData.actualAmount} onChange={handleInputChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
                        <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">إلغاء</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">حفظ</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [projectBudgetLines, setProjectBudgetLines] = useState(() => mockBudgetLines.filter(p => p.projectId === id));
  
  const project = mockProjects.find(p => p.id === id);

  const detailedProject = useMemo(() => {
    if (!project) return null;
    if (projectBudgetLines.length === 0) return project;

    const totalBudget = projectBudgetLines.reduce((sum, item) => sum + item.budgetAmount, 0);
    const totalSpent = projectBudgetLines.reduce((sum, item) => sum + item.actualAmount, 0);

    return { ...project, budget: totalBudget, spent: totalSpent };
  }, [project, projectBudgetLines]);


  if (!detailedProject) {
    return (
      <div className="text-center p-10">
        <h2 className="text-2xl font-bold text-red-600">المشروع غير موجود</h2>
        <Link to="/projects" className="text-blue-600 hover:underline mt-4 inline-block">العودة إلى قائمة المشاريع</Link>
      </div>
    );
  }
  
  const projectInvoices = mockInvoices.filter(i => i.project === detailedProject.name);
  const projectPOs = mockPurchaseOrders.filter(po => po.projectName === detailedProject.name);
  const projectCOs = mockChangeOrders.filter(co => co.projectName === detailedProject.name);
  const projectCustodies = mockCustodies.filter(c => c.projectName === detailedProject.name);
  
  const totalInvoiced = projectInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const profitability = totalInvoiced - detailedProject.spent;
  const progress = detailedProject.budget > 0 ? Math.min(Math.round((detailedProject.spent / detailedProject.budget) * 100), 100) : 0;
  const remainingBudget = Math.max(0, detailedProject.budget - detailedProject.spent);
  
  const financialBreakdownData = [
    { name: 'المصروفات', value: detailedProject.spent },
    { name: 'المتبقي من الميزانية', value: remainingBudget },
  ];
  const COLORS = ['#EF4444', '#22C55E'];

  const tabs = [
    { id: 'budget', label: `الميزانية التفصيلية (${projectBudgetLines.length})`, content: (
        <BudgetTabContent initialLines={projectBudgetLines} onBudgetUpdate={setProjectBudgetLines} />
    )},
    { id: 'invoices', label: `الفواتير (${projectInvoices.length})`, content: (
        <table className="min-w-full bg-white text-right text-sm">
            <thead className="bg-gray-50"><tr><th className="p-2 border-b">الرقم</th><th className="p-2 border-b">المبلغ</th><th className="p-2 border-b">تاريخ الإصدار</th><th className="p-2 border-b">الحالة</th></tr></thead>
            <tbody>{projectInvoices.length > 0 ? projectInvoices.map(i => <tr key={i.id}><td className="p-2 border-b">{i.id}</td><td className="p-2 border-b">﷼{i.amount.toLocaleString()}</td><td className="p-2 border-b">{i.issueDate}</td><td className="p-2 border-b">{i.status}</td></tr>) : <tr><td colSpan={4} className="text-center p-4 text-gray-500">لا توجد فواتير لهذا المشروع.</td></tr>}</tbody>
        </table>
    )},
    { id: 'pos', label: `أوامر الشراء (${projectPOs.length})`, content: (
         <table className="min-w-full bg-white text-right text-sm">
            <thead className="bg-gray-50"><tr><th className="p-2 border-b">الرقم</th><th className="p-2 border-b">المورد</th><th className="p-2 border-b">التاريخ</th><th className="p-2 border-b">الحالة</th></tr></thead>
            <tbody>{projectPOs.length > 0 ? projectPOs.map(po => <tr key={po.id}><td className="p-2 border-b">{po.id}</td><td className="p-2 border-b">{po.supplierName}</td><td className="p-2 border-b">{po.date}</td><td className="p-2 border-b">{po.status}</td></tr>) : <tr><td colSpan={4} className="text-center p-4 text-gray-500">لا توجد أوامر شراء لهذا المشروع.</td></tr>}</tbody>
        </table>
    )},
    { id: 'cos', label: `أوامر التغيير (${projectCOs.length})`, content: (
        <table className="min-w-full bg-white text-right text-sm">
            <thead className="bg-gray-50"><tr><th className="p-2 border-b">الرقم</th><th className="p-2 border-b">الوصف</th><th className="p-2 border-b">المبلغ</th><th className="p-2 border-b">الحالة</th></tr></thead>
            <tbody>{projectCOs.length > 0 ? projectCOs.map(co => <tr key={co.id}><td className="p-2 border-b">{co.id}</td><td className="p-2 border-b">{co.description}</td><td className="p-2 border-b">﷼{co.amount.toLocaleString()}</td><td className="p-2 border-b">{co.status}</td></tr>) : <tr><td colSpan={4} className="text-center p-4 text-gray-500">لا توجد أوامر تغيير لهذا المشروع.</td></tr>}</tbody>
        </table>
    )},
    { id: 'custodies', label: `العهد (${projectCustodies.length})`, content: (
        <table className="min-w-full bg-white text-right text-sm">
            <thead className="bg-gray-50"><tr><th className="p-2 border-b">الرقم</th><th className="p-2 border-b">الموظف</th><th className="p-2 border-b">المبلغ</th><th className="p-2 border-b">المتبقي</th><th className="p-2 border-b">الحالة</th></tr></thead>
            <tbody>{projectCustodies.length > 0 ? projectCustodies.map(c => <tr key={c.id}><td className="p-2 border-b">{c.id}</td><td className="p-2 border-b">{c.employeeName}</td><td className="p-2 border-b">﷼{c.amount.toLocaleString()}</td><td className="p-2 border-b">﷼{(c.amount - c.settledAmount).toLocaleString()}</td><td className="p-2 border-b">{c.status}</td></tr>) : <tr><td colSpan={5} className="text-center p-4 text-gray-500">لا توجد عهد لهذا المشروع.</td></tr>}</tbody>
        </table>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">
          تفاصيل المشروع: <span className="text-blue-600">{detailedProject.name}</span>
        </h1>
        <Link to="/projects" className="flex items-center px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 border rounded-md hover:bg-gray-200">
          <ArrowLeft size={16} className="ml-2" />
          العودة للمشاريع
        </Link>
      </div>

      <Card title="ملخص المشروع">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-gray-700">
          <div className="flex items-center"><User size={16} className="ml-2 text-gray-500" /> <strong>العميل:</strong> <span className="mr-2">{detailedProject.client}</span></div>
          <div className="flex items-center"><Calendar size={16} className="ml-2 text-gray-500" /> <strong>تاريخ البدء:</strong> <span className="mr-2">{detailedProject.startDate}</span></div>
          <div className="flex items-center"><Calendar size={16} className="ml-2 text-gray-500" /> <strong>تاريخ الانتهاء:</strong> <span className="mr-2">{detailedProject.endDate}</span></div>
          <div className="flex items-center"><strong>الحالة:</strong> <span className="mr-2">{getStatusChip(detailedProject.status)}</span></div>
        </div>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="التقدم المالي" className="lg:col-span-2">
            <div className="mb-4">
                <div className="flex justify-between mb-1">
                    <span className="text-base font-medium text-blue-700">تقدم المشروع</span>
                    <span className="text-sm font-medium text-blue-700">{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                    <div className="bg-blue-600 h-4 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div><p className="text-sm text-gray-500">الميزانية</p><p className="text-xl font-bold">﷼{detailedProject.budget.toLocaleString()}</p></div>
                <div><p className="text-sm text-gray-500">المصروفات</p><p className="text-xl font-bold text-red-600">﷼{detailedProject.spent.toLocaleString()}</p></div>
                <div><p className="text-sm text-gray-500">المتبقي</p><p className="text-xl font-bold text-green-600">﷼{remainingBudget.toLocaleString()}</p></div>
                <div><p className="text-sm text-gray-500">الربحية</p><p className={`text-xl font-bold ${profitability >= 0 ? 'text-green-600' : 'text-red-600'}`}>﷼{profitability.toLocaleString()}</p></div>
            </div>
        </Card>

        <Card title="توزيع الميزانية">
            <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                    <Pie data={financialBreakdownData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} label>
                        {financialBreakdownData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `﷼${value.toLocaleString()}`} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </Card>
      </div>

      <Card title="البيانات المرتبطة بالمشروع">
        <Tabs tabs={tabs} initialTabId="budget" />
      </Card>
    </div>
  );
};

export default ProjectDetail;