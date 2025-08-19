import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
    LayoutDashboard, Briefcase, Users, User, Building, FileText, ShoppingCart, Warehouse, Book, 
    Contact, DollarSign, Repeat, HandCoins, Receipt, UserCog, HeartPulse, Settings, FileSpreadsheet
} from 'lucide-react';

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const NavItem: React.FC<NavItemProps> = ({ to, icon, label }) => {
  const activeClass = 'bg-blue-600 text-white';
  const inactiveClass = 'text-gray-300 hover:bg-gray-700 hover:text-white';
  
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex items-center px-4 py-2 mt-2 text-sm font-medium rounded-md transition-colors duration-200 ${
          isActive ? activeClass : inactiveClass
        }`
      }
    >
      {icon}
      <span className="mr-3">{label}</span>
    </NavLink>
  );
};

const Sidebar: React.FC = () => {
  const navItems = [
    { to: '/', icon: <LayoutDashboard size={20} />, label: 'لوحة التحكم' },
    { to: '/clients', icon: <Users size={20} />, label: 'العملاء' },
    { to: '/suppliers', icon: <Building size={20} />, label: 'الموردون' },
    { to: '/projects', icon: <Briefcase size={20} />, label: 'المشاريع' },
    { to: '/chart-of-accounts', icon: <Book size={20} />, label: 'دليل الحسابات' },
    { to: '/purchase-orders', icon: <ShoppingCart size={20} />, label: 'أوامر الشراء' },
    { to: '/invoices', icon: <FileText size={20} />, label: 'الفواتير' },
    { to: '/inventory', icon: <Warehouse size={20} />, label: 'المخزون' },
    { to: '/journal-vouchers', icon: <Book size={20} />, label: 'القيود اليومية' },
    { to: '/reports', icon: <FileSpreadsheet size={20} />, label: 'التقارير' },
    { to: '/employees', icon: <Contact size={20} />, label: 'الموظفون' },
    { to: '/payroll', icon: <DollarSign size={20} />, label: 'الرواتب' },
    { to: '/change-orders', icon: <Repeat size={20} />, label: 'تغيير الطلبات' },
    { to: '/custody', icon: <HandCoins size={20} />, label: 'العهدة' },
    { to: '/vouchers', icon: <Receipt size={20} />, label: 'السندات' },
    { to: '/users', icon: <UserCog size={20} />, label: 'المستخدمون' },
    { to: '/diagnostics', icon: <HeartPulse size={20} />, label: 'التشخيص' },
    { to: '/settings', icon: <Settings size={20} />, label: 'الإعدادات' },
  ];

  return (
    <div className="flex flex-col w-64 bg-gray-800 text-white">
      <div className="flex items-center justify-center h-20 border-b border-gray-700">
        <User size={24} className="text-blue-400" />
        <h1 className="text-xl font-bold mr-2">محاسبة المقاولات</h1>
      </div>
      <nav className="flex-1 px-2 py-4 overflow-y-auto">
        {navItems.map((item) => (
          <NavItem key={item.to} to={item.to} icon={item.icon} label={item.label} />
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
