import React, { useState } from 'react';
import { BarChart3, BookOpen, Briefcase, Printer, ArrowRight, Download, Users, Building } from 'lucide-react';
import type { Invoice, SupplierBill } from '../types';

// --- Mock Data ---
const pnlData = {
  revenue: [{ label: 'إيرادات المشاريع', amount: 750000 }], totalRevenue: 750000,
  costOfSales: [{ label: 'تكاليف مواد', amount: 220000 }, { label: 'تكاليف مقاولين بالباطن', amount: 150000 }], totalCostOfSales: 370000,
  grossProfit: 380000,
  operatingExpenses: [{ label: 'رواتب وأجور', amount: 85000 }, { label: 'مصاريف إدارية', amount: 35000 }], totalOperatingExpenses: 120000,
  netIncome: 260000,
};
const balanceSheetData = {
  assets: { current: [{ label: 'النقدية', amount: 150000 }, { label: 'الذمم المدينة (العملاء)', amount: 210000 }, { label: 'المخزون', amount: 95000 }], totalCurrent: 455000, nonCurrent: [{ label: 'المعدات والآلات', amount: 320000 }, { label: 'الأراضي والمباني', amount: 500000 }], totalNonCurrent: 820000, total: 1275000 },
  liabilitiesAndEquity: { liabilities: { current: [{ label: 'الذمم الدائنة (الموردون)', amount: 180000 }], totalCurrent: 180000 }, equity: { items: [{ label: 'رأس المال', amount: 1000000 }, { label: 'الأرباح المحتجزة', amount: 95000 }], total: 1095000 }, total: 1275000 }
};
const projectProfitabilityData = [
  { name: 'بناء برج الرياض', revenue: 450000, costs: 280000, profit: 170000 }, { name: 'تشييد مول جدة', revenue: 250000, costs: 180000, profit: 70000 }, { name: 'تطوير طريق الملك فهد', revenue: 500000, costs: 520000, profit: -20000 },
];
// --- NEW MOCK DATA ---
const mockInvoices: (Invoice & { clientName: string })[] = [
  { id: 'INV-2024-001', project: 'بناء برج الرياض', clientName: 'شركة المملكة القابضة', amount: 250000, status: 'paid', issueDate: '2024-05-01', dueDate: '2024-05-31' },
  { id: 'INV-2024-002', project: 'تشييد مول جدة', clientName: 'مجموعة الفطيم', amount: 150000, status: 'unpaid', issueDate: '2024-07-20', dueDate: '2024-08-20' }, // Current
  { id: 'INV-2024-004', project: 'بناء برج الرياض', clientName: 'شركة المملكة القابضة', amount: 120000, status: 'overdue', issueDate: '2024-06-15', dueDate: '2024-07-15' }, // 1-30 days
  { id: 'INV-2024-005', project: 'بناء برج الرياض', clientName: 'شركة المملكة القابضة', amount: 75000, status: 'overdue', issueDate: '2024-05-01', dueDate: '2024-06-01' }, // 61-90 days
  { id: 'INV-2024-006', project: 'تشييد مول جدة', clientName: 'مجموعة الفطيم', amount: 90000, status: 'overdue', issueDate: '2024-03-10', dueDate: '2024-04-10' }, // 91+ days
];
const mockSupplierBills: SupplierBill[] = [
  { id: 'BILL-001', supplierName: 'شركة مواد البناء المتحدة', projectName: 'بناء برج الرياض', amount: 80000, status: 'unpaid', issueDate: '2024-07-25', dueDate: '2024-08-25' }, // Current
  { id: 'BILL-002', supplierName: 'مقاولات الكهرباء الحديثة', projectName: 'تشييد مول جدة', amount: 45000, status: 'unpaid', issueDate: '2024-06-20', dueDate: '2024-07-20' }, // 1-30 days
  { id: 'BILL-003', supplierName: 'مؤسسة الرافعات الثقيلة', projectName: 'بناء برج الرياض', amount: 120000, status: 'paid', issueDate: '2024-05-20', dueDate: '2024-06-20' },
  { id: 'BILL-004', supplierName: 'رواد السباكة', projectName: 'تشييد مول جدة', amount: 22000, status: 'unpaid', issueDate: '2024-05-10', dueDate: '2024-06-10' }, // 61-90 days
];

// --- Report Components ---
const ReportHeader = ({ title, dates }: { title: string, dates: { start?: string, end: string } }) => (
    <div className="mb-6">
        <h2 className="text-2xl font-bold text-center">{title}</h2>
        <p className="text-center text-gray-500">
            {dates.start ? `للفترة من ${dates.start} إلى ${dates.end}` : `كما في تاريخ ${dates.end}`}
        </p>
    </div>
);

const AgingReport = ({ data, dates, title, groupByLabel }: { data: any, dates: { end: string }, title: string, groupByLabel: string }) => {
    const bucketLabels = ['الحالي', '1-30 يوم', '31-60 يوم', '61-90 يوم', '+91 يوم', 'الإجمالي'];
    const bucketKeys = ['current', 'd1_30', 'd31_60', 'd61_90', 'd91_plus', 'total'];
    return (
        <div className="bg-white p-6 sm:p-8 border rounded-lg">
            <ReportHeader title={title} dates={dates} />
            <table className="min-w-full bg-white text-right text-sm">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="py-3 px-2 border-b font-semibold text-gray-600">{groupByLabel}</th>
                        {bucketLabels.map(label => <th key={label} className="py-3 px-2 border-b font-semibold text-gray-600 text-center">{label}</th>)}
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {data.details.map((item: any) => (
                        <tr key={item.name} className="hover:bg-gray-50">
                            <td className="py-2 px-2 font-medium">{item.name}</td>
                            {bucketKeys.map(key => <td key={key} className="py-2 px-2 text-center">﷼{item[key].toLocaleString()}</td>)}
                        </tr>
                    ))}
                </tbody>
                <tfoot className="bg-gray-100 font-bold">
                    <tr>
                        <td className="py-3 px-2">الإجمالي</td>
                        {bucketKeys.map(key => <td key={key} className="py-3 px-2 text-center">﷼{data.totals[key].toLocaleString()}</td>)}
                    </tr>
                </tfoot>
            </table>
        </div>
    );
};

const PnLReport = ({ data, dates }: { data: typeof pnlData, dates: { start: string, end: string } }) => (
    <div className="bg-white p-6 sm:p-8 border rounded-lg">
        <ReportHeader title="قائمة الدخل" dates={dates} />
        <div className="overflow-x-auto">
            <table className="min-w-full text-right text-sm">
                <tbody>
                    <tr className="bg-gray-50 font-semibold"><td className="py-2 px-4" colSpan={2}>الإيرادات</td></tr>
                    {data.revenue.map(item => <tr key={item.label}><td className="py-2 px-8">{item.label}</td><td className="py-2 px-4 font-mono">﷼{item.amount.toLocaleString()}</td></tr>)}
                    <tr className="border-t"><td className="py-2 px-4 font-semibold">إجمالي الإيرادات</td><td className="py-2 px-4 font-semibold font-mono">﷼{data.totalRevenue.toLocaleString()}</td></tr>
                    
                    <tr className="bg-gray-50 font-semibold"><td className="py-2 px-4 mt-4" colSpan={2}>تكلفة المبيعات</td></tr>
                    {data.costOfSales.map(item => <tr key={item.label}><td className="py-2 px-8">{item.label}</td><td className="py-2 px-4 font-mono">﷼{item.amount.toLocaleString()}</td></tr>)}
                    <tr className="border-t"><td className="py-2 px-4 font-semibold">إجمالي تكلفة المبيعات</td><td className="py-2 px-4 font-semibold font-mono">﷼{data.totalCostOfSales.toLocaleString()}</td></tr>

                    <tr className="bg-blue-50 border-t-2 border-b-2 border-blue-200"><td className="py-3 px-4 font-bold text-blue-800 text-base">إجمالي الربح</td><td className="py-3 px-4 font-bold text-blue-800 font-mono text-base">﷼{data.grossProfit.toLocaleString()}</td></tr>

                    <tr className="bg-gray-50 font-semibold"><td className="py-2 px-4 mt-4" colSpan={2}>المصروفات التشغيلية</td></tr>
                    {data.operatingExpenses.map(item => <tr key={item.label}><td className="py-2 px-8">{item.label}</td><td className="py-2 px-4 font-mono">﷼{item.amount.toLocaleString()}</td></tr>)}
                    <tr className="border-t"><td className="py-2 px-4 font-semibold">إجمالي المصروفات التشغيلية</td><td className="py-2 px-4 font-semibold font-mono">﷼{data.totalOperatingExpenses.toLocaleString()}</td></tr>

                    <tr className="bg-green-50 border-t-2 border-b-2 border-green-200"><td className="py-3 px-4 font-bold text-green-800 text-base">صافي الدخل</td><td className="py-3 px-4 font-bold text-green-800 font-mono text-base">﷼{data.netIncome.toLocaleString()}</td></tr>
                </tbody>
            </table>
        </div>
    </div>
);

const BalanceSheetReport = ({ data, dates }: { data: typeof balanceSheetData, dates: { end: string } }) => (
    <div className="bg-white p-6 sm:p-8 border rounded-lg">
        <ReportHeader title="الميزانية العمومية" dates={dates} />
        <div className="overflow-x-auto">
            <table className="min-w-full text-right text-sm">
                <tbody>
                    {/* Assets */}
                    <tr className="bg-gray-100 font-bold text-base"><td className="py-3 px-4" colSpan={2}>الأصول</td></tr>
                    <tr className="bg-gray-50 font-semibold"><td className="py-2 px-6" colSpan={2}>الأصول المتداولة</td></tr>
                    {data.assets.current.map(item => <tr key={item.label}><td className="py-2 px-10">{item.label}</td><td className="py-2 px-4 font-mono">﷼{item.amount.toLocaleString()}</td></tr>)}
                    <tr className="border-t"><td className="py-2 px-6 font-semibold">إجمالي الأصول المتداولة</td><td className="py-2 px-4 font-semibold font-mono">﷼{data.assets.totalCurrent.toLocaleString()}</td></tr>
                    
                    <tr className="bg-gray-50 font-semibold"><td className="py-2 px-6 mt-4" colSpan={2}>الأصول غير المتداولة</td></tr>
                    {data.assets.nonCurrent.map(item => <tr key={item.label}><td className="py-2 px-10">{item.label}</td><td className="py-2 px-4 font-mono">﷼{item.amount.toLocaleString()}</td></tr>)}
                    <tr className="border-t"><td className="py-2 px-6 font-semibold">إجمالي الأصول غير المتداولة</td><td className="py-2 px-4 font-semibold font-mono">﷼{data.assets.totalNonCurrent.toLocaleString()}</td></tr>
                    
                    <tr className="bg-blue-50 border-t-2 border-b-2 border-blue-200"><td className="py-3 px-4 font-bold text-blue-800 text-base">إجمالي الأصول</td><td className="py-3 px-4 font-bold text-blue-800 font-mono text-base">﷼{data.assets.total.toLocaleString()}</td></tr>

                    {/* Liabilities & Equity */}
                    <tr className="bg-gray-100 font-bold text-base"><td className="py-3 px-4 mt-6" colSpan={2}>الخصوم وحقوق الملكية</td></tr>
                    <tr className="bg-gray-50 font-semibold"><td className="py-2 px-6" colSpan={2}>الخصوم المتداولة</td></tr>
                    {data.liabilitiesAndEquity.liabilities.current.map(item => <tr key={item.label}><td className="py-2 px-10">{item.label}</td><td className="py-2 px-4 font-mono">﷼{item.amount.toLocaleString()}</td></tr>)}
                    <tr className="border-t"><td className="py-2 px-6 font-semibold">إجمالي الخصوم المتداولة</td><td className="py-2 px-4 font-semibold font-mono">﷼{data.liabilitiesAndEquity.liabilities.totalCurrent.toLocaleString()}</td></tr>

                    <tr className="bg-gray-50 font-semibold"><td className="py-2 px-6 mt-4" colSpan={2}>حقوق الملكية</td></tr>
                    {data.liabilitiesAndEquity.equity.items.map(item => <tr key={item.label}><td className="py-2 px-10">{item.label}</td><td className="py-2 px-4 font-mono">﷼{item.amount.toLocaleString()}</td></tr>)}
                    <tr className="border-t"><td className="py-2 px-6 font-semibold">إجمالي حقوق الملكية</td><td className="py-2 px-4 font-semibold font-mono">﷼{data.liabilitiesAndEquity.equity.total.toLocaleString()}</td></tr>

                    <tr className="bg-blue-50 border-t-2 border-b-2 border-blue-200"><td className="py-3 px-4 font-bold text-blue-800 text-base">إجمالي الخصوم وحقوق الملكية</td><td className="py-3 px-4 font-bold text-blue-800 font-mono text-base">﷼{data.liabilitiesAndEquity.total.toLocaleString()}</td></tr>
                </tbody>
            </table>
        </div>
    </div>
);

const ProjectProfitabilityReport = ({ data, dates }: { data: typeof projectProfitabilityData, dates: { start: string, end: string } }) => (
    <div className="bg-white p-6 sm:p-8 border rounded-lg">
        <ReportHeader title="تقرير ربحية المشاريع" dates={dates} />
        <table className="min-w-full bg-white text-right text-sm">
            <thead className="bg-gray-50">
                <tr>
                    <th className="py-3 px-4 border-b font-semibold text-gray-600">اسم المشروع</th>
                    <th className="py-3 px-4 border-b font-semibold text-gray-600 text-center">الإيرادات</th>
                    <th className="py-3 px-4 border-b font-semibold text-gray-600 text-center">التكاليف</th>
                    <th className="py-3 px-4 border-b font-semibold text-gray-600 text-center">الربح / الخسارة</th>
                </tr>
            </thead>
            <tbody className="divide-y">
                {data.map(item => (
                    <tr key={item.name} className="hover:bg-gray-50">
                        <td className="py-2 px-4 font-medium">{item.name}</td>
                        <td className="py-2 px-4 text-center">﷼{item.revenue.toLocaleString()}</td>
                        <td className="py-2 px-4 text-center">﷼{item.costs.toLocaleString()}</td>
                        <td className={`py-2 px-4 text-center font-bold ${item.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>﷼{item.profit.toLocaleString()}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);


const Reports: React.FC = () => {
    const [selectedReport, setSelectedReport] = useState<string | null>(null);
    const [reportData, setReportData] = useState<any>(null);
    
    const today = new Date();
    const firstDayOfYear = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
    const todayStr = today.toISOString().split('T')[0];
    const [dateRange, setDateRange] = useState({ start: firstDayOfYear, end: todayStr });

    const calculateAging = <T extends Invoice | SupplierBill>(items: T[], endDateStr: string, groupByField: keyof T) => {
        const endDate = new Date(endDateStr);
        const bucketTemplate = { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d91_plus: 0, total: 0 };
        const details: { [key: string]: typeof bucketTemplate } = {};

        items.forEach(item => {
            if (item.status === 'paid') return;
            
            const dueDate = new Date(item.dueDate);
            const daysOverdue = Math.floor((endDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));

            let bucketKey: keyof typeof bucketTemplate = 'current';
            if (daysOverdue > 90) bucketKey = 'd91_plus';
            else if (daysOverdue > 60) bucketKey = 'd61_90';
            else if (daysOverdue > 30) bucketKey = 'd31_60';
            else if (daysOverdue > 0) bucketKey = 'd1_30';

            const groupName = item[groupByField] as string || 'N/A';
            if (!details[groupName]) {
                details[groupName] = { ...bucketTemplate };
            }
            details[groupName][bucketKey] += item.amount;
            details[groupName].total += item.amount;
        });

        const totals = Object.values(details).reduce((acc, current) => {
            Object.keys(acc).forEach(key => { acc[key as keyof typeof bucketTemplate] += current[key as keyof typeof bucketTemplate]; });
            return acc;
        }, { ...bucketTemplate });
        
        const sortedDetails = Object.entries(details)
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.total - a.total);

        return { details: sortedDetails, totals };
    }

    const handleGenerateReport = (reportType: string) => {
        let data;
        switch(reportType) {
            case 'pnl': data = pnlData; break;
            case 'balance-sheet': data = balanceSheetData; break;
            case 'project-profitability': data = projectProfitabilityData; break;
            case 'ar-aging': data = calculateAging(mockInvoices, dateRange.end, 'clientName'); break;
            case 'ap-aging': data = calculateAging(mockSupplierBills, dateRange.end, 'supplierName'); break;
            default: data = null;
        }
        setReportData(data);
        setSelectedReport(reportType);
    };

    const handlePrint = () => window.print();

    const handleExportCSV = () => {
        if (!selectedReport || !reportData) return;

        let headers: string[] = [];
        let rows: string[][] = [];

        if (['ar-aging', 'ap-aging'].includes(selectedReport)) {
            const groupByLabel = selectedReport === 'ar-aging' ? 'العميل' : 'المورد';
            headers = [groupByLabel, 'الحالي', '1-30 يوم', '31-60 يوم', '61-90 يوم', '+91 يوم', 'الإجمالي'];
            rows = reportData.details.map((item: any) => [
                item.name, item.current, item.d1_30, item.d31_60, item.d61_90, item.d91_plus, item.total
            ]);
            rows.push(['الإجمالي', reportData.totals.current, reportData.totals.d1_30, reportData.totals.d31_60, reportData.totals.d91_90, reportData.totals.d91_plus, reportData.totals.total]);
        }
        // Add other report export logic here if needed

        const csvContent = "data:text/csv;charset=utf-8," 
            + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        
        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", `${selectedReport}_report.csv`);
        link.click();
    };

    const reportCards = [
        { id: 'pnl', title: 'قائمة الدخل', description: 'عرض الإيرادات والمصروفات وصافي الربح خلال فترة محددة.', icon: BarChart3 },
        { id: 'balance-sheet', title: 'الميزانية العمومية', description: 'لقطة مالية لأصول الشركة وخصومها وحقوق الملكية في تاريخ معين.', icon: BookOpen },
        { id: 'project-profitability', title: 'ربحية المشاريع', description: 'تحليل أداء المشاريع من حيث الإيرادات والتكاليف والربحية.', icon: Briefcase },
        { id: 'ar-aging', title: 'أعمار الذمم المدينة', description: 'تصنيف مستحقات العملاء حسب فترة تأخرها للمساعدة في التحصيل.', icon: Users },
        { id: 'ap-aging', title: 'أعمار الذمم الدائنة', description: 'تصنيف التزامات الموردين حسب تاريخ استحقاقها لإدارة المدفوعات.', icon: Building },
    ];
    
    const getReportComponent = () => {
        if (!selectedReport || !reportData) return null;
        switch(selectedReport) {
            case 'pnl': return <PnLReport data={reportData} dates={dateRange} />;
            case 'balance-sheet': return <BalanceSheetReport data={reportData} dates={{ end: dateRange.end }} />;
            case 'project-profitability': return <ProjectProfitabilityReport data={reportData} dates={dateRange} />;
            case 'ar-aging': return <AgingReport data={reportData} dates={{end: dateRange.end}} title="تقرير أعمار الذمم المدينة" groupByLabel="العميل" />;
            case 'ap-aging': return <AgingReport data={reportData} dates={{end: dateRange.end}} title="تقرير أعمار الذمم الدائنة" groupByLabel="المورد" />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            {!selectedReport ? (
                <>
                    <h1 className="text-2xl font-bold text-gray-800">التقارير المالية</h1>
                    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 flex items-center gap-4 flex-wrap">
                        <label className="font-medium text-gray-700">تحديد الفترة:</label>
                        <input type="date" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} className="px-3 py-2 border border-gray-300 rounded-md" aria-label="تاريخ البدء"/>
                        <span>إلى</span>
                        <input type="date" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} className="px-3 py-2 border border-gray-300 rounded-md" aria-label="تاريخ الانتهاء"/>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {reportCards.map(card => (
                            <div key={card.id} className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex flex-col hover:shadow-lg transition-shadow duration-300">
                                <card.icon className="w-10 h-10 text-blue-600 mb-4" />
                                <h3 className="text-lg font-semibold text-gray-800 mb-2">{card.title}</h3>
                                <p className="text-sm text-gray-600 flex-grow">{card.description}</p>
                                <button onClick={() => handleGenerateReport(card.id)} className="mt-6 w-full flex items-center justify-center px-4 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                                    إعداد التقرير
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="space-y-4">
                    <div className="bg-white p-4 rounded-lg shadow-sm border flex justify-between items-center">
                         <button onClick={() => setSelectedReport(null)} className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900">
                            <ArrowRight size={16} className="ml-2"/>
                            العودة إلى التقارير
                        </button>
                        <div className="flex items-center space-x-2 space-x-reverse">
                            <button onClick={handleExportCSV} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">
                                <Download size={16} className="ml-2"/>
                                تصدير CSV
                            </button>
                            <button onClick={handlePrint} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-gray-700 rounded-md hover:bg-gray-800">
                                <Printer size={16} className="ml-2"/>
                                طباعة
                            </button>
                        </div>
                    </div>
                    <div id="print-area">
                        {getReportComponent()}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reports;