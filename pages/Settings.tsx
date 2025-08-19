
import React, { useState } from 'react';
import { Building, Settings as SettingsIcon, Banknote, Bell, Shield, KeyRound } from 'lucide-react';
import type { User } from '../types';
import ApiKeyManager from '../components/settings/ApiKeyManager';

// --- Types for Permissions ---
type PermissionAction = 'view' | 'create' | 'edit' | 'delete';
type ModulePermissions = {
  [action in PermissionAction]?: boolean;
};
type RolePermissions = {
  [module: string]: ModulePermissions;
};
type AllRolesPermissions = {
  [role in User['role']]: RolePermissions;
};

// --- Component Configuration ---
const settingsTabs = [
  { id: 'company', label: 'بيانات الشركة', icon: Building },
  { id: 'general', label: 'إعدادات عامة', icon: SettingsIcon },
  { id: 'financial', label: 'إعدادات مالية', icon: Banknote },
  { id: 'notifications', label: 'الإشعارات', icon: Bell },
  { id: 'roles', label: 'الأدوار والصلاحيات', icon: Shield },
  { id: 'api_key', label: 'مفتاح API', icon: KeyRound },
];

const roleMap: Record<User['role'], string> = {
  admin: 'مدير',
  accountant: 'محاسب',
  project_manager: 'مدير مشروع',
  viewer: 'مُشاهد'
};

const permissionConfig: { [module: string]: { label: string; actions: { key: PermissionAction, label: string }[] } } = {
    clients: { label: 'العملاء', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    suppliers: { label: 'الموردون', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    projects: { label: 'المشاريع', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    chartOfAccounts: { label: 'دليل الحسابات', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    purchaseOrders: { label: 'أوامر الشراء', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    invoices: { label: 'الفواتير', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    inventory: { label: 'المخزون', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    journalVouchers: { label: 'القيود اليومية', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    reports: { label: 'التقارير', actions: [{key: 'view', label: 'عرض'}] },
    employees: { label: 'الموظفون', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    payroll: { label: 'الرواتب', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    changeOrders: { label: 'أوامر التغيير', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    custody: { label: 'العهدة', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    vouchers: { label: 'السندات', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    users: { label: 'المستخدمون', actions: [{key: 'view', label: 'عرض'}, {key: 'create', label: 'إنشاء'}, {key: 'edit', label: 'تعديل'}, {key: 'delete', label: 'حذف'}] },
    diagnostics: { label: 'التشخيص', actions: [{key: 'view', label: 'عرض'}] },
    settings: { label: 'الإعدادات', actions: [{key: 'view', label: 'عرض'}, {key: 'edit', label: 'تعديل'}] },
};


// --- Initial Data ---
const initialSettings = {
  companyName: 'شركة المقاولات الحديثة',
  companyAddress: '1234 طريق الملك فهد، الرياض، المملكة العربية السعودية',
  vatNumber: '300123456700003',
  logoUrl: '',
  language: 'ar',
  theme: 'light',
  dateFormat: 'DD/MM/YYYY',
  currency: 'SAR',
  fiscalYearStart: '01-01',
  invoicePrefix: 'INV-',
  overdueInvoiceAlerts: true,
  lowInventoryAlerts: false,
};
type SettingsData = typeof initialSettings;

const initialPermissions: AllRolesPermissions = {
    admin: {
        clients: { view: true, create: true, edit: true, delete: true },
        suppliers: { view: true, create: true, edit: true, delete: true },
        projects: { view: true, create: true, edit: true, delete: true },
        chartOfAccounts: { view: true, create: true, edit: true, delete: true },
        purchaseOrders: { view: true, create: true, edit: true, delete: true },
        invoices: { view: true, create: true, edit: true, delete: true },
        inventory: { view: true, create: true, edit: true, delete: true },
        journalVouchers: { view: true, create: true, edit: true, delete: true },
        reports: { view: true },
        employees: { view: true, create: true, edit: true, delete: true },
        payroll: { view: true, create: true, edit: true, delete: true },
        changeOrders: { view: true, create: true, edit: true, delete: true },
        custody: { view: true, create: true, edit: true, delete: true },
        vouchers: { view: true, create: true, edit: true, delete: true },
        users: { view: true, create: true, edit: true, delete: true },
        diagnostics: { view: true },
        settings: { view: true, edit: true },
    },
    accountant: {
        clients: { view: true, create: true, edit: true, delete: true },
        suppliers: { view: true, create: true, edit: true, delete: true },
        projects: { view: true, create: false, edit: false, delete: false },
        chartOfAccounts: { view: true, create: true, edit: true, delete: true },
        purchaseOrders: { view: true, create: true, edit: true, delete: false },
        invoices: { view: true, create: true, edit: true, delete: false },
        inventory: { view: true, create: true, edit: true, delete: true },
        journalVouchers: { view: true, create: true, edit: true, delete: true },
        reports: { view: true },
        employees: { view: true, create: false, edit: false, delete: false },
        payroll: { view: true, create: true, edit: true, delete: false },
        changeOrders: { view: true, create: true, edit: true, delete: false },
        custody: { view: true, create: true, edit: true, delete: true },
        vouchers: { view: true, create: true, edit: true, delete: true },
        users: { view: false, create: false, edit: false, delete: false },
        diagnostics: { view: false },
        settings: { view: true, edit: true },
    },
    project_manager: {
        clients: { view: true, create: false, edit: false, delete: false },
        suppliers: { view: true, create: false, edit: false, delete: false },
        projects: { view: true, create: true, edit: true, delete: false },
        chartOfAccounts: { view: true, create: false, edit: false, delete: false },
        purchaseOrders: { view: true, create: true, edit: true, delete: false },
        invoices: { view: true, create: false, edit: false, delete: false },
        inventory: { view: true, create: false, edit: false, delete: false },
        journalVouchers: { view: false, create: false, edit: false, delete: false },
        reports: { view: true },
        employees: { view: true, create: false, edit: false, delete: false },
        payroll: { view: false, create: false, edit: false, delete: false },
        changeOrders: { view: true, create: true, edit: true, delete: false },
        custody: { view: true, create: true, edit: true, delete: false },
        vouchers: { view: false, create: false, edit: false, delete: false },
        users: { view: false, create: false, edit: false, delete: false },
        diagnostics: { view: false },
        settings: { view: false, edit: false },
    },
    viewer: {
        clients: { view: true, create: false, edit: false, delete: false },
        suppliers: { view: true, create: false, edit: false, delete: false },
        projects: { view: true, create: false, edit: false, delete: false },
        chartOfAccounts: { view: true, create: false, edit: false, delete: false },
        purchaseOrders: { view: true, create: false, edit: false, delete: false },
        invoices: { view: true, create: false, edit: false, delete: false },
        inventory: { view: true, create: false, edit: false, delete: false },
        journalVouchers: { view: true, create: false, edit: false, delete: false },
        reports: { view: true },
        employees: { view: true, create: false, edit: false, delete: false },
        payroll: { view: true, create: false, edit: false, delete: false },
        changeOrders: { view: true, create: false, edit: false, delete: false },
        custody: { view: true, create: false, edit: false, delete: false },
        vouchers: { view: true, create: false, edit: false, delete: false },
        users: { view: false, create: false, edit: false, delete: false },
        diagnostics: { view: false },
        settings: { view: false, edit: false },
    },
};

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('company');
  const [settings, setSettings] = useState<SettingsData>(initialSettings);
  const [permissions, setPermissions] = useState<AllRolesPermissions>(initialPermissions);
  const [selectedRole, setSelectedRole] = useState<User['role']>('accountant');
  const [isDirty, setIsDirty] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    const inputValue = isCheckbox ? (e.target as HTMLInputElement).checked : value;
    
    setSettings(prev => ({ ...prev, [name]: inputValue }));
    if (!isDirty) setIsDirty(true);
  };

  const handlePermissionChange = (module: string, action: PermissionAction, value: boolean) => {
    setPermissions(prev => ({
        ...prev,
        [selectedRole]: {
            ...prev[selectedRole],
            [module]: {
                ...prev[selectedRole][module],
                [action]: value
            }
        }
    }));
    if(!isDirty) setIsDirty(true);
  };

  const handleSelectAll = (moduleKey: string, isSelected: boolean) => {
    const moduleActions = permissionConfig[moduleKey].actions.map(a => a.key);
    
    setPermissions(prev => {
        const newRolePermissions = { ...prev[selectedRole] };
        const newModulePermissions = { ...(newRolePermissions[moduleKey] || {}) };
        
        for (const action of moduleActions) {
            newModulePermissions[action] = isSelected;
        }
        
        newRolePermissions[moduleKey] = newModulePermissions;
        
        return {
            ...prev,
            [selectedRole]: newRolePermissions
        };
    });
    
    if (!isDirty) setIsDirty(true);
};


  const handleSave = () => {
    console.log('Saving settings:', settings);
    console.log('Saving permissions:', permissions);
    // Here you would typically make an API call to save the settings
    alert('تم حفظ الإعدادات بنجاح!');
    setIsDirty(false);
  };
  
  const renderContent = () => {
    switch (activeTab) {
      case 'company':
        return (
          <div className="space-y-6">
            <div>
              <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">اسم الشركة</label>
              <input type="text" id="companyName" name="companyName" value={settings.companyName} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="vatNumber" className="block text-sm font-medium text-gray-700 mb-1">الرقم الضريبي</label>
              <input type="text" id="vatNumber" name="vatNumber" value={settings.vatNumber} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="companyAddress" className="block text-sm font-medium text-gray-700 mb-1">عنوان الشركة</label>
              <textarea id="companyAddress" name="companyAddress" value={settings.companyAddress} onChange={(e) => { setSettings({...settings, companyAddress: e.target.value}); setIsDirty(true); }} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md"></textarea>
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">شعار الشركة</label>
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="w-16 h-16 bg-gray-200 rounded-md flex items-center justify-center text-gray-400">شعار</div>
                <input type="file" className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
              </div>
            </div>
          </div>
        );
      case 'general':
        return (
          <div className="space-y-6">
            <div>
                <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-1">لغة النظام</label>
                <select id="language" name="language" value={settings.language} onChange={handleInputChange} className="w-full px-3 py-2 border bg-white border-gray-300 rounded-md">
                    <option value="ar">العربية</option>
                    <option value="en" disabled>English (Coming Soon)</option>
                </select>
            </div>
            <div>
                <label htmlFor="dateFormat" className="block text-sm font-medium text-gray-700 mb-1">تنسيق التاريخ</label>
                <select id="dateFormat" name="dateFormat" value={settings.dateFormat} onChange={handleInputChange} className="w-full px-3 py-2 border bg-white border-gray-300 rounded-md">
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
            </div>
          </div>
        );
      case 'financial':
            return (
                <div className="space-y-6">
                    <div>
                        <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-1">العملة الافتراضية</label>
                        <select id="currency" name="currency" value={settings.currency} onChange={handleInputChange} className="w-full px-3 py-2 border bg-white border-gray-300 rounded-md">
                            <option value="SAR">ريال سعودي (SAR)</option>
                            <option value="USD" disabled>دولار أمريكي (USD)</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="invoicePrefix" className="block text-sm font-medium text-gray-700 mb-1">بادئة ترقيم الفواتير</label>
                        <input type="text" id="invoicePrefix" name="invoicePrefix" value={settings.invoicePrefix} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
            );
      case 'notifications':
            return (
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <label htmlFor="overdueInvoiceAlerts" className="text-sm font-medium text-gray-700">إرسال إشعارات بالفواتير المتأخرة</label>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" id="overdueInvoiceAlerts" name="overdueInvoiceAlerts" checked={settings.overdueInvoiceAlerts} onChange={handleInputChange} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <label htmlFor="lowInventoryAlerts" className="text-sm font-medium text-gray-700">إشعارات انخفاض المخزون</label>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" id="lowInventoryAlerts" name="lowInventoryAlerts" checked={settings.lowInventoryAlerts} onChange={handleInputChange} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                </div>
            );
        case 'roles':
            const allPermissionActions: PermissionAction[] = ['view', 'create', 'edit', 'delete'];
            return (
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Role List */}
                    <div className="md:w-1/4">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">الأدوار</h3>
                        <ul className="space-y-1">
                            {Object.keys(roleMap).map(roleKey => (
                                <li key={roleKey}>
                                    <button
                                        onClick={() => setSelectedRole(roleKey as User['role'])}
                                        className={`w-full text-right p-2 rounded-md text-sm transition-colors ${selectedRole === roleKey ? 'bg-blue-600 text-white font-semibold' : 'hover:bg-gray-100 text-gray-700'}`}
                                    >
                                        {roleMap[roleKey as User['role']]}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    {/* Permissions Table */}
                    <div className="flex-1 md:w-3/4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-800">صلاحيات دور: <span className="text-blue-600">{roleMap[selectedRole]}</span></h3>
                            <button
                                onClick={() => {
                                    if(window.confirm(`هل أنت متأكد من إعادة تعيين صلاحيات دور "${roleMap[selectedRole]}" إلى الإعدادات الافتراضية؟`)){
                                        setPermissions(prev => ({
                                            ...prev,
                                            [selectedRole]: initialPermissions[selectedRole]
                                        }));
                                        setIsDirty(true);
                                    }
                                }}
                                disabled={selectedRole === 'admin'}
                                className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                إعادة تعيين
                            </button>
                        </div>
                        {selectedRole === 'admin' && (
                            <div className="p-4 mb-4 text-sm text-yellow-800 bg-yellow-50 rounded-lg" role="alert">
                                لا يمكن تعديل صلاحيات دور المدير.
                            </div>
                        )}
                        <div className="border rounded-md overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">الوحدة</th>
                                        <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">عرض</th>
                                        <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">إنشاء</th>
                                        <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">تعديل</th>
                                        <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">حذف</th>
                                        <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">الكل</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {Object.entries(permissionConfig).map(([moduleKey, module]) => {
                                        const currentPermissions = permissions[selectedRole]?.[moduleKey] || {};
                                        const isAllSelected = module.actions.every(action => currentPermissions[action.key]);
                                        const isIndeterminate = !isAllSelected && module.actions.some(action => currentPermissions[action.key]);

                                        return (
                                            <tr key={moduleKey} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{module.label}</td>
                                                {allPermissionActions.map(action => {
                                                    const actionExists = module.actions.some(a => a.key === action);
                                                    return (
                                                        <td key={action} className="px-4 py-4 whitespace-nowrap text-center">
                                                            {actionExists && (
                                                                <input 
                                                                    type="checkbox" 
                                                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                                                    checked={currentPermissions[action] || false}
                                                                    disabled={selectedRole === 'admin'}
                                                                    onChange={e => handlePermissionChange(moduleKey, action, e.target.checked)}
                                                                />
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                                <td className="px-4 py-4 whitespace-nowrap text-center">
                                                    <input
                                                        type="checkbox"
                                                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        checked={isAllSelected}
                                                        ref={el => {
                                                          if (el) {
                                                            el.indeterminate = isIndeterminate;
                                                          }
                                                        }}
                                                        disabled={selectedRole === 'admin'}
                                                        onChange={e => handleSelectAll(moduleKey, e.target.checked)}
                                                    />
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            );
        case 'api_key':
            return <ApiKeyManager />;
      default:
        return null;
    }
  };

  const isRolesTab = activeTab === 'roles';

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-800">الإعدادات</h2>
        <button
          onClick={handleSave}
          disabled={!isDirty}
          className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors"
        >
          حفظ التغييرات
        </button>
      </div>
      
      <div className="flex flex-col md:flex-row gap-8">
        <nav className="md:w-1/4">
          <ul className="space-y-1">
            {settingsTabs.map(tab => (
              <li key={tab.id}>
                <button
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center p-3 text-sm font-medium rounded-md text-right transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <tab.icon className="ml-3 h-5 w-5" />
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className={`flex-1 md:w-3/4 ${isRolesTab ? 'md:w-full' : ''}`}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Settings;
