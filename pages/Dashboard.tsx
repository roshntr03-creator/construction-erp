
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { DollarSign, Briefcase, Users, FileText, ShoppingCart, Book, BrainCircuit, Loader2, KeyRound } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Card from '../components/ui/Card';
import StatCard from '../components/ui/StatCard';
import { useApiKey } from '../contexts/ApiKeyContext';

const revenueData = [
  { name: 'يناير', revenue: 4000 },
  { name: 'فبراير', revenue: 3000 },
  { name: 'مارس', revenue: 5000 },
  { name: 'أبريل', revenue: 4500 },
  { name: 'مايو', revenue: 6000 },
  { name: 'يونيو', revenue: 5500 },
];

const projectStatusData = [
  { name: 'نشط', value: 12 },
  { name: 'مكتمل', value: 8 },
  { name: 'متوقف', value: 2 },
];

const COLORS = ['#3B82F6', '#10B981', '#F59E0B'];

const recentActivities = [
  { type: 'invoice', description: 'تم إصدار الفاتورة INV-2024-002', time: 'قبل ساعة', icon: <FileText className="w-5 h-5 text-yellow-500" /> },
  { type: 'po', description: 'تم اعتماد أمر الشراء PO-2024-001', time: 'قبل 3 ساعات', icon: <ShoppingCart className="w-5 h-5 text-green-500" /> },
  { type: 'jv', description: 'تم ترحيل القيد اليومي JV-2024-002', time: 'قبل 5 ساعات', icon: <Book className="w-5 h-5 text-blue-500" /> },
  { type: 'client', description: 'تمت إضافة العميل "شركة سابك"', time: 'أمس', icon: <Users className="w-5 h-5 text-indigo-500" /> },
  { type: 'project', description: 'تم إكمال مشروع "تطوير طريق الملك فهد"', time: 'أمس', icon: <Briefcase className="w-5 h-5 text-gray-500" /> },
];

const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState('');
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const { apiKey } = useApiKey();

  const handleGenerateSummary = async () => {
      setIsLoadingSummary(true);
      setSummaryError('');
      setSummary('');

      if (!apiKey) {
          setSummaryError("الرجاء إضافة مفتاح Google AI API الخاص بك في صفحة الإعدادات لتفعيل هذه الميزة.");
          setIsLoadingSummary(false);
          return;
      }

      const dataForAI = {
          totalRevenue: "1,250,000 SAR",
          revenueChange: "+5.2% this month",
          activeProjects: 12,
          newClients: 5,
          dueInvoicesAmount: "85,300 SAR",
          monthlyRevenue: revenueData,
          projectStatusBreakdown: projectStatusData,
      };

      try {
          const ai = new GoogleGenAI({ apiKey });
          const prompt = `
          أنت مستشار مالي استراتيجي (CFO) لشركة مقاولات في المملكة العربية السعودية. مهمتك هي تحليل البيانات المالية التالية وكتابة ملخص تنفيذي موجز ومؤثر لمدير الشركة.

          يجب أن يكون الملخص منظمًا في ثلاثة أقسام باستخدام هذه العناوين الدقيقة:
          ### أهم الإنجازات
          ### نقاط تتطلب الانتباه
          ### توصيات استراتيجية

          تحت كل عنوان، قدم 2-3 نقاط رئيسية على شكل قائمة تبدأ بـ *. يجب أن تكون لغة الخطاب احترافية، ثاقبة، وموجهة نحو اتخاذ إجراءات. استخدم عملة "ريال سعودي" أو "﷼".

          إليك البيانات لتحليلها:
          ${JSON.stringify(dataForAI, null, 2)}
          `;

          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
          });

          setSummary(response.text);

      } catch (error) {
          console.error("Error generating summary:", error);
          setSummaryError("عذراً، حدث خطأ أثناء إنشاء الملخص. يرجى المحاولة مرة أخرى.");
      } finally {
          setIsLoadingSummary(false);
      }
  };
  
  const formatSummary = (text: string) => {
    return text
      .replace(/### (.*?)\n/g, '<h3 class="font-bold text-gray-800 mt-4 mb-2 text-md">$1</h3>')
      .replace(/\* (.*?)\n/g, '<div class="flex items-start mb-2"><span class="mr-2 mt-1">•</span><p class="text-gray-700">$1</p></div>')
      .replace(/\n/g, '<br />');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<DollarSign className="text-blue-500" />} 
          title="إجمالي الإيرادات" 
          value="﷼ 1,250,000" 
          change="+5.2% هذا الشهر"
          changeType="increase"
        />
        <StatCard 
          icon={<Briefcase className="text-green-500" />} 
          title="المشاريع النشطة" 
          value="12" 
        />
        <StatCard 
          icon={<Users className="text-indigo-500" />} 
          title="عملاء جدد" 
          value="5" 
          change="+2 هذا الشهر"
          changeType="increase"
        />
        <StatCard 
          icon={<FileText className="text-red-500" />} 
          title="فواتير مستحقة" 
          value="﷼ 85,300" 
          change="-1.5% هذا الشهر"
          changeType="decrease"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="نظرة عامة على الإيرادات (آخر 6 أشهر)" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => `﷼${value / 1000}k`} />
              <Tooltip formatter={(value: number) => `﷼${value.toLocaleString()}`} />
              <Legend />
              <Bar dataKey="revenue" fill="#3B82F6" name="الإيرادات" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        
        <Card title="حالة المشاريع">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={projectStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {projectStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="الملخص التنفيذي الذكي" className="lg:col-span-2">
          {isLoadingSummary && (
              <div className="flex flex-col items-center justify-center h-48">
                  <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
                  <p className="text-gray-600">...جاري تحليل البيانات وإعداد الملخص</p>
              </div>
          )}
          {summaryError && <div className="text-center text-red-600 p-4 bg-red-50 rounded-md">{summaryError}</div>}
          {summary && <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: formatSummary(summary) }} />}
          {!summary && !isLoadingSummary && !summaryError && (
              <div className="text-center p-8 flex flex-col items-center">
                  <BrainCircuit className="w-12 h-12 text-gray-400 mb-4" />
                  <h4 className="font-semibold text-lg text-gray-700">تحليلات ذكية لأدائك</h4>
                  <p className="text-gray-500 my-2 max-w-md">احصل على ملخص تنفيذي فوري لأهم مؤشرات الأداء، مع توصيات استراتيجية لتحسين أعمالك، مقدمة من Gemini AI.</p>
                  {apiKey ? (
                    <button onClick={handleGenerateSummary} className="mt-4 inline-flex items-center px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 shadow-sm transition-all">
                        <BrainCircuit size={16} className="ml-2" />
                        توليد الملخص الآن
                    </button>
                  ) : (
                    <div className="mt-4 text-center p-4 bg-yellow-50 text-yellow-800 rounded-md border border-yellow-200">
                        <KeyRound size={20} className="mx-auto mb-2" />
                        <p className="font-semibold">مفتاح API غير موجود</p>
                        <p className="text-xs">الرجاء الذهاب إلى <a href="#/settings" className="underline font-bold">الإعدادات</a> لإضافة مفتاح Google AI API.</p>
                    </div>
                  )}
              </div>
          )}
        </Card>

        <Card title="الأنشطة الأخيرة">
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center justify-between pb-2 border-b last:border-b-0">
                <div className="flex items-center">
                  <div className="p-2 bg-gray-100 rounded-full ml-3">
                      {activity.icon}
                  </div>
                  <p className="text-sm text-gray-700">{activity.description}</p>
                </div>
                <p className="text-xs text-gray-500">{activity.time}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
