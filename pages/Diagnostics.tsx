
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Server, ShieldCheck, FileWarning, CheckCircle, XCircle, AlertCircle, BrainCircuit, Loader2, CircleDot, KeyRound } from 'lucide-react';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useApiKey } from '../contexts/ApiKeyContext';

// --- Mock Data ---
const perfData = [
  { time: '10:00', ms: 120 }, { time: '10:05', ms: 150 }, { time: '10:10', ms: 130 },
  { time: '10:15', ms: 180 }, { time: '10:20', ms: 160 }, { time: '10:25', ms: 210 },
  { time: '10:30', ms: 190 },
];

const mockErrorLog = [
    { time: '2024-07-20 10:25:15', severity: 'ERROR', message: 'Failed to connect to payment gateway API.' },
    { time: '2024-07-20 09:15:30', severity: 'WARNING', message: 'Low disk space detected on server.' },
    { time: '2024-07-20 08:45:01', severity: 'INFO', message: 'System backup completed successfully.' },
];

const severityChip: Record<string, React.ReactNode> = {
    'ERROR': <span className="px-2 py-1 text-xs font-semibold text-red-800 bg-red-100 rounded-full">خطأ</span>,
    'WARNING': <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-100 rounded-full">تحذير</span>,
    'INFO': <span className="px-2 py-1 text-xs font-semibold text-blue-800 bg-blue-100 rounded-full">معلومات</span>,
};

type CheckStatus = 'pending' | 'running' | 'pass' | 'fail';
interface CheckResult {
    name: string;
    status: CheckStatus;
    message: string;
}

const checksToRun = [
    { name: 'اتصال قاعدة البيانات', pass: true, passMsg: 'الاتصال ناجح ومستقر.', failMsg: '' },
    { name: 'سلامة القيود اليومية', pass: true, passMsg: 'كل القيود اليومية المسجلة متوازنة.', failMsg: '' },
    { name: 'ربط المشاريع بالعملاء', pass: true, passMsg: 'كل المشاريع مرتبطة بعميل صالح.', failMsg: '' },
    { name: 'فحص الفواتير المكررة', pass: false, passMsg: '', failMsg: 'تم العثور على فاتورتين بنفس الرقم: INV-2024-001. قد يسبب هذا مشاكل في الحسابات.' },
    { name: 'صحة أرصدة المخزون', pass: true, passMsg: 'أرصدة المخزون دقيقة ومتوافقة مع الحركات.', failMsg: '' },
    { name: 'مزامنة بيانات الرواتب', pass: false, passMsg: '', failMsg: 'فشل مزامنة بيانات الرواتب لشهر يوليو 2024 مع السجلات المالية.' },
];


const Diagnostics: React.FC = () => {
    const [checkStatus, setCheckStatus] = useState<'idle' | 'checking' | 'complete'>('idle');
    const [checkResults, setCheckResults] = useState<CheckResult[]>([]);
    const { apiKey } = useApiKey();
    
    // State for AI Analysis Modal
    const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState('');
    const [currentErrorToAnalyze, setCurrentErrorToAnalyze] = useState<{name: string, message: string} | null>(null);

    const handleRunCheck = async () => {
        setCheckStatus('checking');
        setCheckResults(checksToRun.map(c => ({ name: c.name, status: 'pending', message: '' })));

        for (let i = 0; i < checksToRun.length; i++) {
            setCheckResults(prev => prev.map((r, idx) => idx === i ? { ...r, status: 'running' } : r));
            await new Promise(resolve => setTimeout(resolve, 700));

            const check = checksToRun[i];
            setCheckResults(prev => prev.map((r, idx) => idx === i ? {
                ...r,
                status: check.pass ? 'pass' : 'fail',
                message: check.pass ? check.passMsg : check.failMsg
            } : r));
        }
        setCheckStatus('complete');
    };

    const handleAiAnalysis = async (check: { name: string, message: string }) => {
        setCurrentErrorToAnalyze(check);
        setIsAnalysisModalOpen(true);
        setIsAnalyzing(true);
        setAnalysisResult('');
        
        if (!apiKey) {
            setAnalysisResult("عذراً، لا يمكن إجراء التحليل. الرجاء إدخال مفتاح Google AI API في صفحة الإعدادات أولاً.");
            setIsAnalyzing(false);
            return;
        }
        
        try {
            const ai = new GoogleGenAI({ apiKey });
            const prompt = `
                أنت خبير في تشخيص أنظمة المحاسبة لشركات المقاولات. 
                اشرح المشكلة التالية بأسلوب مبسط لمدير غير تقني.
                
                المشكلة: "${check.name}"
                تفاصيل الخطأ: "${check.message}"

                قم بتنظيم إجابتك في ثلاثة أقسام واضحة باستخدام العناوين التالية بالضبط:
                ### شرح المشكلة
                ### الأسباب المحتملة
                ### خطوات الحل المقترحة
                
                استخدم اللغة العربية الفصحى والواضحة وقدم خطوات عملية وقابلة للتنفيذ.
            `;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            setAnalysisResult(response.text);
        } catch (error) {
            console.error("Error analyzing with Gemini:", error);
            setAnalysisResult("عذراً، حدث خطأ أثناء محاولة تحليل المشكلة. يرجى التحقق من اتصالك بالإنترنت أو مفتاح API والمحاولة مرة أخرى.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const closeAnalysisModal = () => {
        setIsAnalysisModalOpen(false);
        setCurrentErrorToAnalyze(null);
        setAnalysisResult('');
    };
    
    const renderCheckIcon = (status: CheckStatus) => {
        switch (status) {
            case 'pass': return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'fail': return <AlertCircle className="w-5 h-5 text-red-500" />;
            case 'running': return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
            case 'pending': return <CircleDot className="w-5 h-5 text-gray-400" />;
        }
    }

    return (
        <>
            <div className="space-y-6">
                <h1 className="text-2xl font-bold text-gray-800">تشخيص النظام</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card title="حالة النظام" className="lg:col-span-1">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between"><span className="flex items-center text-gray-700"><Server size={18} className="ml-2 text-gray-500"/> خدمة API</span><span className="flex items-center font-semibold text-green-600"><CheckCircle size={16} className="ml-1"/> متصل</span></div>
                            <div className="flex items-center justify-between"><span className="flex items-center text-gray-700"><ShieldCheck size={18} className="ml-2 text-gray-500"/> قاعدة البيانات</span><span className="flex items-center font-semibold text-green-600"><CheckCircle size={16} className="ml-1"/> آمن</span></div>
                            <div className="flex items-center justify-between"><span className="flex items-center text-gray-700"><FileWarning size={18} className="ml-2 text-gray-500"/> خدمة الإشعارات</span><span className="flex items-center font-semibold text-red-600"><XCircle size={16} className="ml-1"/> غير متصل</span></div>
                        </div>
                    </Card>
                    
                    <Card title="أداء النظام (آخر 30 دقيقة)" className="lg:col-span-2">
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={perfData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="time" />
                                    <YAxis unit="ms" />
                                    <Tooltip />
                                    <Line type="monotone" dataKey="ms" stroke="#3B82F6" strokeWidth={2} name="وقت الاستجابة"/>
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                <Card title="فحص سلامة البيانات">
                    <div className="flex items-start gap-6">
                        <div className="w-1/3">
                            <p className="text-sm text-gray-600 mb-4">قم بإجراء فحص شامل للنظام للبحث عن أي تناقضات أو مشاكل في البيانات. يمكن تحليل الأخطاء المكتشفة باستخدام الذكاء الاصطناعي.</p>
                            <button onClick={handleRunCheck} disabled={checkStatus === 'checking'} className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-wait">
                                {checkStatus === 'checking' && <Loader2 className="ml-2 h-4 w-4 animate-spin"/>}
                                {checkStatus === 'checking' ? 'جاري الفحص...' : 'بدء الفحص'}
                            </button>
                        </div>
                        <div className="flex-1">
                            {checkStatus === 'idle' && <div className="text-center text-gray-500 p-4 bg-gray-50 rounded-md">لم يتم إجراء الفحص بعد.</div>}
                            {(checkStatus === 'checking' || checkStatus === 'complete') && (
                                <ul className="space-y-3">
                                    {checkResults.map((result) => (
                                        <li key={result.name} className="flex items-start p-3 rounded-md border">
                                            <div className="ml-3 flex-shrink-0 mt-1">{renderCheckIcon(result.status)}</div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-gray-800">{result.name}</p>
                                                {result.message && <p className="text-sm text-gray-600">{result.message}</p>}
                                            </div>
                                            {result.status === 'fail' && (
                                                <button 
                                                    onClick={() => handleAiAnalysis(result)} 
                                                    className="flex items-center text-xs text-blue-600 hover:text-blue-800 font-semibold p-1 rounded-md hover:bg-blue-50 mr-auto disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                                                    title={!apiKey ? "الرجاء إضافة مفتاح API في الإعدادات" : "تحليل المشكلة"}
                                                    disabled={!apiKey}
                                                >
                                                    {apiKey ? <BrainCircuit size={14} className="ml-1" /> : <KeyRound size={14} className="ml-1" />}
                                                    تحليل المشكلة
                                                </button>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </Card>
            </div>
            
            <Modal isOpen={isAnalysisModalOpen} onClose={closeAnalysisModal} title="تحليل المشكلة بالذكاء الاصطناعي">
                {isAnalyzing ? (
                    <div className="flex flex-col items-center justify-center h-48">
                        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
                        <p className="text-gray-600">...جاري تحليل المشكلة باستخدام Gemini AI</p>
                    </div>
                ) : (
                    <div className="space-y-4 text-sm max-h-[60vh] overflow-y-auto pr-2">
                        <div className="p-3 bg-gray-50 rounded-md border">
                            <p><strong>المشكلة:</strong> {currentErrorToAnalyze?.name}</p>
                            <p><strong>التفاصيل:</strong> {currentErrorToAnalyze?.message}</p>
                        </div>
                        <div 
                            className="prose prose-sm max-w-none" 
                            dangerouslySetInnerHTML={{ __html: analysisResult.replace(/### (.*?)\n/g, '<h3 class="font-bold text-gray-800 mt-3 mb-1">$1</h3>').replace(/\n/g, '<br />') }}
                        />
                    </div>
                )}
            </Modal>
        </>
    );
};

export default Diagnostics;
