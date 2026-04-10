import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { X, Bot, User, RefreshCw, Send } from 'lucide-react';
import { getChatResponse } from '../lib/openai';
import toast from 'react-hot-toast';

// --- Types ---
type Language = 'en' | 'ar' | 'ja' | 'de';

interface Message {
    id: string;
    role: 'bot' | 'user';
    text: string;
    options?: string[];
    requiresInput?: boolean;
}

// --- Translations ---
type TranslationValue = string | string[] | ((...args: string[]) => string);
const TRANSLATIONS: Record<Language, Record<string, TranslationValue>> = {
    en: {
        welcome: "Hello! Welcome to Mantash Automotive. How can I help you today?",
        categories: ['Bikes', 'Accessories', 'Parts', 'Oils & Lubricants', 'Book Service', 'Request Vehicle'],
        askName: "I'd love to help you with that! To get started, what is your name?",
        askNameBooking: "I can help you get your service booked! To get started, what is your name?",
        askNameRequest: "I'd love to help you request a vehicle! To get started, what is your name?",
        askPhone: (name: string) => `Nice to meet you, ${name}! Could we get your phone number?`,
        askEmail: "Thanks! And your email address?",
        askService: "Great! Please describe the service you need.",
        askDate: "What date would you prefer? (Please use YYYY-MM-DD format)",
        askTime: "What time would you prefer? (Please enter an hour, e.g., 10:00 or 14:00)",
        askReqBrand: "What brand are you looking for in particular?",
        askReqModel: "And which model?",
        askReqYear: "Any specific year, color, or condition you'd like us to keep in mind? (Enter 'No' if none)",
        reqSuccess: (brand: string, model: string) => `Awesome! I've noted down your request for a ${brand} ${model}. Would you like to connect with our team on WhatsApp to go over the details?`,
        bookingConflict: "I'm sorry, that time is already booked. Please choose another time.",
        bookingSuccess: (date: string, time: string) => `Awesome! I've scheduled your service request for ${date} at ${time}. Would you like to confirm and connect with our team on WhatsApp?`,
        askExperience: "Perfect! Now, are you a beginner or experienced?",
        experienceOptions: ['Beginner', 'Experienced'],
        askBrand: "Brand preference?",
        brandOptions: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'BMW', 'No Preference'],
        askGear: "Perfect! What gear are you looking for?",
        gearOptions: ['Helmets', 'Jackets', 'Gloves'],
        askParts: "Perfect! What kind of parts?",
        partsOptions: ['Exhaust', 'Brakes', 'Tires'],
        askOil: "Excellent! What type of oil or lubricant are you looking for?",
        oilOptions: ['Engine Oil', 'Chain Lube', 'Brake Fluid', 'Coolant', 'Other'],
        scanning: "Scanning Real-Time Inventory",
        notFound: (brand?: string) => brand && brand !== 'No Preference'
            ? `I'm sorry, we don't have any ${brand} bikes in our live inventory at the moment. However, our team can help you source one or suggest similar alternatives! Would you like to connect with them on WhatsApp?`
            : "I couldn't find an exact match in our inventory today, but our team can help! Would you like to connect with them on WhatsApp?",
        connectBtn: "CONNECT WITH TEAM",
        headerTitle: "MANTASH CONCIERGE",
        headerStatus: "Inventory Connected",
        inputPlaceholder: "Type your answer...",
        scanComplete: (name: string, tag: string) =>
            `SEARCH COMPLETE: I found the perfect match in our live inventory!\n\nI recommend the **${name}**. It's ${tag} and matches your profile perfectly. Would you like to connect with our team on WhatsApp to see it?`,
        checkingAvailability: "Checking Appointment Availability",
        askBikeModel: "And for which bike do you need this? (Brand and Model, or 'None' if not applicable)",
    },
    ar: {
        welcome: "مرحباً! أهلاً بك في منتش أوتوموتيف. كيف يمكنني مساعدتك اليوم؟",
        categories: ['دراجات', 'ملحقات', 'قطع غيار', 'زيوت وتشحيم', 'حجز صيانة', 'اطلب مركبة'],
        askName: "يسعدني مساعدتك في ذلك! للبدء، ما هو اسمك؟",
        askNameBooking: "يمكنني مساعدتك في حجز صيانتك! للبدء، ما هو اسمك؟",
        askNameRequest: "يسعدني مساعدتك في طلب مركبة! للبدء، ما اسمك؟",
        askPhone: (name: string) => `تشرفنا بمعرفتك يا ${name}! هل يمكنك إعطاؤنا رقم هاتفك؟`,
        askEmail: "شكراً! وما هو بريدك الإلكتروني؟",
        askService: "ممتاز! يرجى وصف الخدمة التي تحتاجها.",
        askDate: "ما هو التاريخ المفضل؟ (الرجاء استخدام صيغة YYYY-MM-DD)",
        askTime: "ما هو الوقت المفضل؟ (الرجاء إدخال ساعة، مثلاً 10:00 أو 14:00)",
        askReqBrand: "ما هي العلامة التجارية التي تبحث عنها بالتحديد؟",
        askReqModel: "وأي موديل؟",
        askReqYear: "هل هناك سنة معينة، أو لون، أو حالة معينة تود أن نضعها في اعتبارنا؟ (أدخل 'لا' إذا لم يوجد)",
        reqSuccess: (brand: string, model: string) => `رائع! لقد سجلت طلبك لـ ${brand} ${model}. هل تود التواصل مع فريقنا عبر واتساب لمراجعة التفاصيل؟`,
        bookingConflict: "عذراً، هذا الوقت محجوز مسبقاً. الرجاء اختيار وقت آخر.",
        bookingSuccess: (date: string, time: string) => `رائع! لقد قمت بجدولة طلب الصيانة الخاص بك في ${date} الساعة ${time}. هل تود التأكيد والتواصل مع فريقنا عبر واتساب؟`,
        askExperience: "ممتاز! هل أنت مبتدئ أم محترف؟",
        experienceOptions: ['مبتدئ', 'محترف'],
        askBrand: "ما تفضيلك للعلامة التجارية؟",
        brandOptions: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'BMW', 'لا تفضيل'],
        askGear: "ممتاز! ما التجهيزات التي تبحث عنها؟",
        gearOptions: ['خوذات', 'جاكيتات', 'قفازات'],
        askParts: "ممتاز! ما نوع القطع التي تحتاجها؟",
        partsOptions: ['عادم', 'فرامل', 'إطارات'],
        askOil: "ممتاز! ما نوع الزيت أو التشحيم الذي تبحث عنه؟",
        oilOptions: ['زيت محرك', 'تشحيم جنزير', 'زيت فرامل', 'سائل تبريد', 'أخرى'],
        scanning: "فحص المخزون الفوري",
        notFound: (brand?: string) => brand && brand !== 'لا تفضيل'
            ? `عذراً، لا يوجد لدينا دراجات من نوع ${brand} في مخزوننا الحالي. ومع ذلك، يمكن لفريقنا مساعدتك في تأمين واحدة أو اقتراح بدائل مشابهة! هل تود التواصل معهم عبر واتساب؟`
            : "لم أجد تطابقاً دقيقاً في مخزوننا اليوم، لكن فريقنا يمكنه المساعدة! هل تود التواصل معهم عبر واتساب؟",
        connectBtn: "تواصل مع الفريق",
        headerTitle: "كونسيرج منتش",
        headerStatus: "متصل بالمخزون",
        inputPlaceholder: "اكتب إجابتك...",
        scanComplete: (name: string, tag: string) =>
            `اكتمل البحث: وجدت التطابق المثالي في مخزوننا الفوري!\n\nأوصي بـ **${name}**. إنه ${tag} ويتطابق مع ملفك تماماً. هل تود التواصل مع فريقنا عبر واتساب لرؤيته؟`,
        checkingAvailability: "التحقق من توفر المواعيد",
        askBikeModel: "ولأي دراجة تحتاج هذا؟ (العلامة التجارية والموديل، أو 'لا يوجد' إذا لم يكن ذلك قابلاً للتطبيق)",
    },
    ja: {
        welcome: "こんにちは！Mantash Automotiveへようこそ。本日はどのようにお手伝いできますか？",
        categories: ['バイク', 'アクセサリー', 'パーツ', 'オイル＆潤滑油', 'サービス予約', '車両をリクエスト'],
        askName: "喜んでお手伝いいたします！まず、お名前を教えてください。",
        askNameBooking: "サービスの予約をお手伝いいたします！まず、お名前を教えてください。",
        askNameRequest: "車両のリクエストをお手伝いいたします！まず、お名前を教えてください。",
        askPhone: (name: string) => `${name}様、はじめまして！お電話番号を教えていただけますか？`,
        askEmail: "ありがとうございます！メールアドレスは？",
        askService: "素晴らしい！必要なサービスの内容を教えてください。",
        askDate: "ご希望の日付はいつですか？ (YYYY-MM-DD 形式で入力してください)",
        askTime: "ご希望の時間はいつですか？ (例: 10:00 または 14:00)",
        askReqBrand: "特にどのブランドをお探しですか？",
        askReqModel: "どのモデルですか？",
        askReqYear: "特定の年式、色、条件など希望はありますか？（ない場合は「なし」と入力してください）",
        reqSuccess: (brand: string, model: string) => `素晴らしい！${brand} ${model} のリクエストを記録しました。詳細についてWhatsAppでチームに連絡しますか？`,
        bookingConflict: "申し訳ありませんが、その時間はすでに予約されています。他の時間をお選びください。",
        bookingSuccess: (date: string, time: string) => `承知いたしました！サービス予約を ${date} の ${time} にスケジュールしました。確認のためにWhatsAppでチームに連絡しますか？`,
        askExperience: "完璧です！初心者ですか、それとも経験者ですか？",
        experienceOptions: ['初心者', '経験者'],
        askBrand: "ブランドの好みは？",
        brandOptions: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'BMW', 'こだわらない'],
        askGear: "完璧です！どんなギアをお探しですか？",
        gearOptions: ['ヘルメット', 'ジャケット', 'グローブ'],
        askParts: "完璧です！どんなパーツをお探しですか？",
        partsOptions: ['エキゾースト', 'ブレーキ', 'タイヤ'],
        askOil: "完璧です！どんなオイルや潤滑油をお探しですか？",
        oilOptions: ['エンジンオイル', 'チェーンルブ', 'ブレーキフルード', 'クーラント', 'その他'],
        scanning: "リアルタイム在庫をスキャン中",
        notFound: (brand?: string) => brand && brand !== 'こだわらない'
            ? `申し訳ありません。現在、在庫に${brand}のバイクはございません。しかし、チームが調達をお手伝いしたり、同様の代替案を提案したりすることができます！WhatsAppでチームに連絡しますか？`
            : "本日は完全一致が見つかりませんでしたが、チームがお手伝いできます！WhatsAppで連絡しますか？",
        connectBtn: "チームに連絡する",
        headerTitle: "MANTASHコンシェルジュ",
        headerStatus: "在庫に接続済み",
        inputPlaceholder: "回答を入力...",
        scanComplete: (name: string, tag: string) =>
            `検索完了：当社のリアルタイム在庫で最適な一致を見つけました！\n\n**${name}**をお勧めします。${tag}で、あなたのプロフィールに完璧に合います。WhatsAppでチームに連絡してご覧になりませんか？`,
        checkingAvailability: "予約状況を確認中",
        askBikeModel: "どのバイク用に必要ですか？（ブランドとモデル、または該当しない場合は「なし」）",
    },
    de: {
        welcome: "Hallo! Willkommen bei Mantash Automotive. Wie kann ich Ihnen heute helfen?",
        categories: ['Motorräder', 'Zubehör', 'Teile', 'Öle & Schmierstoffe', 'Service Buchen', 'Fahrzeug Anfragen'],
        askName: "Ich helfe Ihnen gerne dabei! Zum Einstieg – wie heißen Sie?",
        askNameBooking: "Ich helfe Ihnen gerne bei der Servicebuchung! Zum Einstieg – wie heißen Sie?",
        askNameRequest: "Ich helfe Ihnen gerne bei der Fahrzeuganfrage! Zum Einstieg – wie heißen Sie?",
        askPhone: (name: string) => `Freut mich, ${name}! Dürfen wir Ihre Telefonnummer?`,
        askEmail: "Danke! Und Ihre E-Mail-Adresse?",
        askService: "Großartig! Bitte beschreiben Sie den Service, den Sie benötigen.",
        askDate: "Welches Datum bevorzugen Sie? (Bitte YYYY-MM-DD Format verwenden)",
        askTime: "Welche Uhrzeit bevorzugen Sie? (Bitte eine Stunde eingeben, z.B. 10:00 oder 14:00)",
        askReqBrand: "Welche Marke suchen Sie genau?",
        askReqModel: "Und welches Modell?",
        askReqYear: "Haben Sie Wünsche bezüglich Baujahr, Farbe oder Zustand? (Bitte 'Nein' eingeben, falls nicht)",
        reqSuccess: (brand: string, model: string) => `Fantastisch! Ich habe Ihre Anfrage für ein ${brand} ${model} festgehalten. Möchten Sie sich über WhatsApp mit uns in Verbindung setzen, um Details zu besprechen?`,
        bookingConflict: "Es tut mir leid, diese Zeit ist bereits reserviert. Bitte wählen Sie eine andere Zeit.",
        bookingSuccess: (date: string, time: string) => `Fantastisch! Ich habe Ihre Serviceanfrage für den ${date} um ${time} geplant. Möchten Sie bestätigen und sich über WhatsApp mit unserem Team verbinden?`,
        askExperience: "Perfekt! Sind Sie Anfänger oder erfahrener Fahrer?",
        experienceOptions: ['Anfänger', 'Erfahren'],
        askBrand: "Markenvorliebe?",
        brandOptions: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'BMW', 'Keine Präferenz'],
        askGear: "Perfekt! Welche Ausrüstung suchen Sie?",
        gearOptions: ['Helme', 'Jacken', 'Handschuhe'],
        askParts: "Perfekt! Welche Art von Teilen?",
        partsOptions: ['Auspuff', 'Bremsen', 'Reifen'],
        askOil: "Exzellent! Welche Art von Öl oder Schmiermittel suchen Sie?",
        oilOptions: ['Motoröl', 'Kettenschmiermittel', 'Bremsflüssigkeit', 'Kühlmittel', 'Andere'],
        scanning: "Echtzeit-Lagerbestand wird gescannt",
        notFound: (brand?: string) => brand && brand !== 'Keine Präferenz'
            ? `Es tut mir leid, wir haben momentan keine ${brand}-Motorräder in unserem Live-Inventar. Unser Team kann Ihnen jedoch helfen, eines zu finden oder ähnliche Alternativen vorschlagen! Möchten Sie über WhatsApp Kontakt aufnehmen?`
            : "Ich konnte heute keine genaue Übereinstimmung in unserem Inventar finden, aber unser Team kann helfen! Möchten Sie über WhatsApp Kontakt aufnehmen?",
        connectBtn: "MIT TEAM VERBINDEN",
        headerTitle: "MANTASH CONCIERGE",
        headerStatus: "Lager verbunden",
        inputPlaceholder: "Antwort eingeben...",
        scanComplete: (name: string, tag: string) =>
            `SUCHE ABGESCHLOSSEN: Ich habe die perfekte Übereinstimmung in unserem Live-Inventar gefunden!\n\nIch empfehle den **${name}**. Er ist ${tag} und passt perfekt zu Ihrem Profil. Möchten Sie unser Team über WhatsApp kontaktieren?`,
        checkingAvailability: "Verfügbarkeit von Terminen prüfen",
        askBikeModel: "Und für welches Motorrad benötigen Sie das? (Marke und Modell, oder 'Keines', falls nicht zutreffend)",
    },
};

const LANG_FLAGS: Record<Language, string> = {
    en: '🇬🇧',
    ar: '🇸🇦',
    ja: '🇯🇵',
    de: '🇩🇪',
};

export const AIChatbot: React.FC = () => {
    const location = useLocation();
    const [language, setLanguage] = useState<Language>('en');
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isTyping, setIsTyping] = useState(false);

    const [step, setStep] = useState(0);
    const [inputText, setInputText] = useState('');
    const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const langMenuRef = useRef<HTMLDivElement>(null);

    const t = (key: string, ...args: string[]) => {
        const val = TRANSLATIONS[language][key];
        if (typeof val === 'function') return (val as (...a: string[]) => string)(...args);
        if (Array.isArray(val)) return val;
        return val ?? key;
    };

    // Only show on main pages
    const mainPages = ['/', '/inventory', '/accessories', '/parts', '/oils', '/booking', '/about', '/contact'];
    const isMainPage = mainPages.includes(location.pathname);

    if (!isMainPage) return null;

    const getInitialMessage = (lang: Language): Message => ({
        id: 'welcome',
        role: 'bot',
        text: TRANSLATIONS[lang].welcome as string,
        options: TRANSLATIONS[lang].categories as string[],
    });

    // Initialize messages on mount and when language changes (reset to welcome)
    const isFirstRender = useRef(true);
    useEffect(() => {
        if (isFirstRender.current) {
            setMessages([getInitialMessage(language)]);
            isFirstRender.current = false;
        }
    }, [language]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    // Close language menu on click away
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
                setIsLangMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLanguageChange = (lang: Language) => {
        setLanguage(lang);
        setIsLangMenuOpen(false);
        // Reset conversation in new language
        setMessages([getInitialMessage(lang)]);
        setStep(0);
    };


    const handleUserInput = async (text: string) => {
        if (!text.trim()) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
        setMessages(prev => [...prev, userMsg]);
        setInputText('');
        setIsTyping(true);

        // Convert exactly what the user sees to OpenAI format
        const aiMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [...messages, userMsg].map(m => ({
            role: m.role === 'bot' ? 'assistant' as const : 'user' as const,
            content: m.text
        }));

        const currentLangLabel = language === 'ar' ? 'Arabic' : language === 'ja' ? 'Japanese' : language === 'de' ? 'German' : 'English';
        aiMessages.unshift({ role: 'system', content: `The user's preferred language is ${currentLangLabel}. Please reply exclusively in ${currentLangLabel}. If you have answered their questions and they seem ready to proceed, you can tell them they can connect with us on WhatsApp by clicking the button below. Output the exact phrase [SHOW_WHATSAPP_BTN] to make the button appear.` });

        try {
            const responseText = await getChatResponse(aiMessages);

            let finalText = responseText || '';
            if (finalText.includes('[SHOW_WHATSAPP_BTN]')) {
                finalText = finalText.replace('[SHOW_WHATSAPP_BTN]', '').trim();
                setStep(100); // reuse existing step to show button
            }

            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'bot',
                text: finalText,
                requiresInput: true
            }]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'bot',
                text: "Sorry, I am experiencing temporary difficulties connecting to my brain.",
                requiresInput: true
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleUserInput(inputText);
    };

    const handleReset = () => {
        setMessages([getInitialMessage(language)]);
        setStep(0);
    };

    const connectWhatsApp = () => {
        toast.success("Connecting you to WhatsApp...");
        const message = "Hi! I'm reaching out from the Mantash Automotive Concierge AI.";
        const encodedMessage = encodeURIComponent(message);
        window.open(`https://wa.me/96170994538?text=${encodedMessage}`, '_blank');
    };

    const isRtl = language === 'ar';
    const lastMessage = messages[messages.length - 1];
    const currentRequiresInput = lastMessage?.role === 'bot' && lastMessage?.requiresInput && !isTyping;

    return (
        <div className="fixed bottom-6 right-6 z-50 pointer-events-none [&>*]:pointer-events-auto">
            {isOpen && (
                <div
                    className="absolute bottom-0 right-0 w-80 sm:w-96 bg-white border border-gray-200 shadow-2xl rounded-2xl overflow-hidden animate-slide-up flex flex-col h-[520px]"
                    dir={isRtl ? 'rtl' : 'ltr'}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-3 bg-black text-white relative overflow-hidden flex-shrink-0">
                        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                        <div className={`flex items-center space-x-3 relative z-10 ${isRtl ? 'flex-row-reverse space-x-reverse' : ''}`}>
                            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center p-1 border-2 border-brand-orange flex-shrink-0">
                                <img src="/logo.jpg" alt="Logo" className="w-full h-full object-contain mix-blend-multiply" />
                            </div>
                            <div>
                                <h3 className="font-bold text-xs tracking-wide">{t('headerTitle') as string}</h3>
                                <div className="flex items-center gap-1.5 text-[9px] text-gray-400 font-bold tracking-tighter uppercase">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                                    {t('headerStatus') as string}
                                </div>
                            </div>
                        </div>
                        <div className={`flex items-center gap-1 relative z-10 ${isRtl ? 'flex-row-reverse' : ''}`}>
                            {/* Dropdown Language Switcher */}
                            <div className="relative" ref={langMenuRef}>
                                <button
                                    onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                                    title={language.toUpperCase()}
                                    className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 transition-all border border-white/10 text-lg mr-1 shadow-inner relative z-20"
                                >
                                    <span>{LANG_FLAGS[language]}</span>
                                </button>

                                {isLangMenuOpen && (
                                    <div className={`absolute top-full mt-2 w-32 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-30 animate-scale-in origin-top-right ${isRtl ? 'left-0' : 'right-0'}`}>
                                        {(Object.keys(LANG_FLAGS) as Language[]).map((lang) => (
                                            <button
                                                key={lang}
                                                onClick={() => handleLanguageChange(lang)}
                                                className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-sm font-bold ${language === lang ? 'text-brand-orange bg-orange-50/50' : 'text-gray-700'}`}
                                            >
                                                <span className="text-base">{LANG_FLAGS[lang]}</span>
                                                <span className="uppercase">{lang}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <button onClick={handleReset} className="p-1.5 hover:bg-white/10 rounded-full transition-colors"><RefreshCw className="w-3.5 h-3.5" /></button>
                            <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/10 rounded-full transition-colors"><X className="w-4 h-4" /></button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? (isRtl ? 'justify-start' : 'justify-end') : (isRtl ? 'justify-end' : 'justify-start')} animate-fade-in`}>
                                <div className={`flex max-w-[85%] ${msg.role === 'user' ? (isRtl ? 'flex-row' : 'flex-row-reverse') : (isRtl ? 'flex-row-reverse' : 'flex-row')} items-end gap-2`}>
                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'bot' ? 'bg-black text-white border border-gray-800' : 'bg-brand-orange text-white'}`}>
                                        {msg.role === 'bot' ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                                    </div>
                                    <div className={`px-3 py-2.5 rounded-2xl text-sm shadow-sm leading-relaxed ${msg.role === 'user' ? 'bg-brand-orange text-white rounded-br-sm' : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm'}`}>
                                        {msg.text.split('\n').map((line, i) => <div key={i}>{line}</div>)}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {lastMessage?.role === 'bot' && lastMessage?.options && !isTyping && (
                            <div className={`flex flex-wrap gap-2 mt-2 ${isRtl ? 'pr-9 justify-end' : 'pl-9'}`}>
                                {lastMessage.options.map((opt, i) => (
                                    <button key={i} onClick={() => handleUserInput(opt)} className="px-3 py-1.5 bg-white text-xs font-bold border-2 border-gray-100 text-gray-700 rounded-lg hover:border-brand-orange hover:text-brand-orange transition-all duration-200 uppercase tracking-wider">{opt}</button>
                                ))}
                            </div>
                        )}

                        {isTyping && (
                            <div className={`flex justify-start animate-fade-in ${isRtl ? 'pr-9' : 'pl-9'}`}>
                                <div className="bg-gray-200/50 px-4 py-2 rounded-full flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    {currentRequiresInput && (
                        <div className="p-3 bg-white border-t border-gray-200 flex-shrink-0">
                            <form onSubmit={handleSubmit} className={`flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}>
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    placeholder={t('inputPlaceholder') as string}
                                    className="flex-1 bg-gray-50 border border-gray-200 text-gray-800 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-brand-orange"
                                    dir={isRtl ? 'rtl' : 'ltr'}
                                    autoFocus
                                />
                                <button type="submit" disabled={!inputText.trim()} className="w-10 h-10 bg-black text-white rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors disabled:opacity-50">
                                    <Send className="w-4 h-4" />
                                </button>
                            </form>
                        </div>
                    )}

                    {/* WhatsApp Button */}
                    {step === 100 && !isTyping && (
                        <div className="p-3 bg-white border-t border-gray-100 flex-shrink-0">
                            <button onClick={connectWhatsApp} className="w-full bg-black text-white font-bold py-3 rounded-lg flex items-center justify-center gap-3 hover:bg-brand-orange transition-all text-sm">
                                <span className="bg-white/20 p-1 rounded-full"><Bot className="w-4 h-4" /></span>
                                {t('connectBtn') as string}
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Toggle Button */}
            <button onClick={() => setIsOpen(!isOpen)} className={`group relative transition-all duration-300 transform hover:scale-110 ${isOpen ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`}>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-2 border-2 border-brand-orange shadow-2xl overflow-hidden relative">
                    <img src="/logo.jpg" alt="Chat" className="w-full h-full object-contain mix-blend-multiply scale-110" />
                </div>
                <div className="absolute -top-1 -right-1 flex h-4 w-4 z-10">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-brand-orange border-2 border-white"></span>
                </div>
            </button>
        </div>
    );
};
