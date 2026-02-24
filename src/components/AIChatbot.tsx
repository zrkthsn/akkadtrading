import React, { useState, useEffect, useRef } from 'react';
import { X, Bot, User, RefreshCw, Send } from 'lucide-react';
import { automotiveService, accessoryService, partService, leadService } from '../lib/supabase';

// --- Types ---
type Language = 'en' | 'ar' | 'ja' | 'de';

interface Message {
    id: string;
    role: 'bot' | 'user';
    text: string;
    options?: string[];
    requiresInput?: boolean;
}

interface LeadData {
    name: string;
    phone: string;
    email: string;
}

interface Preferences {
    category: string;
    experience: string;
    brand: string;
    accessoryType: string;
    partType: string;
}

// --- Translations ---
type TranslationValue = string | string[] | ((...args: unknown[]) => string);
const TRANSLATIONS: Record<Language, Record<string, TranslationValue>> = {
    en: {
        welcome: "Hello! Welcome to Mantash Automotive. How can I help you today?",
        categories: ['Bikes', 'Accessories', 'Parts'],
        askName: "Nice choice! To get started, what is your name?",
        askPhone: (name: string) => `Nice to meet you, ${name}! Could we get your phone number?`,
        askEmail: "Thanks! And your email address?",
        askExperience: "Perfect! Now, are you a beginner or experienced?",
        experienceOptions: ['Beginner', 'Experienced'],
        askBrand: "Brand preference?",
        brandOptions: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'BMW', 'No Preference'],
        askGear: "Perfect! What gear are you looking for?",
        gearOptions: ['Helmets', 'Jackets', 'Gloves'],
        askParts: "Perfect! What kind of parts?",
        partsOptions: ['Exhaust', 'Brakes', 'Tires'],
        scanning: "Scanning Real-Time Inventory",
        notFound: "I couldn't find an exact match today, but our team can help! Would you like to connect with them on WhatsApp?",
        connectBtn: "CONNECT WITH TEAM",
        headerTitle: "MANTASH CONCIERGE",
        headerStatus: "Inventory Connected",
        inputPlaceholder: "Type your answer...",
        scanComplete: (name: string, tag: string) =>
            `SEARCH COMPLETE: I found the perfect match in our live inventory!\n\nI recommend the **${name}**. It's ${tag} and matches your profile perfectly. Would you like to connect with our team on WhatsApp to see it?`,
    },
    ar: {
        welcome: "مرحباً! أهلاً بك في منتش للسيارات. كيف يمكنني مساعدتك اليوم؟",
        categories: ['دراجات', 'ملحقات', 'قطع غيار'],
        askName: "اختيار رائع! للبدء، ما اسمك؟",
        askPhone: (name: string) => `تشرفنا بمعرفتك يا ${name}! هل يمكنك إعطاؤنا رقم هاتفك؟`,
        askEmail: "شكراً! وما هو بريدك الإلكتروني؟",
        askExperience: "ممتاز! هل أنت مبتدئ أم محترف؟",
        experienceOptions: ['مبتدئ', 'محترف'],
        askBrand: "ما تفضيلك للعلامة التجارية؟",
        brandOptions: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'BMW', 'لا تفضيل'],
        askGear: "ممتاز! ما التجهيزات التي تبحث عنها؟",
        gearOptions: ['خوذات', 'جاكيتات', 'قفازات'],
        askParts: "ممتاز! ما نوع القطع التي تحتاجها؟",
        partsOptions: ['عادم', 'فرامل', 'إطارات'],
        scanning: "فحص المخزون الفوري",
        notFound: "لم أجد تطابقاً دقيقاً اليوم، لكن فريقنا يمكنه المساعدة! هل تود التواصل معهم عبر واتساب؟",
        connectBtn: "تواصل مع الفريق",
        headerTitle: "كونسيرج منتش",
        headerStatus: "متصل بالمخزون",
        inputPlaceholder: "اكتب إجابتك...",
        scanComplete: (name: string, tag: string) =>
            `اكتمل البحث: وجدت التطابق المثالي في مخزوننا الفوري!\n\nأوصي بـ **${name}**. إنه ${tag} ويتطابق مع ملفك تماماً. هل تود التواصل مع فريقنا عبر واتساب لرؤيته؟`,
    },
    ja: {
        welcome: "こんにちは！Mantash Automotiveへようこそ。本日はどのようにお手伝いできますか？",
        categories: ['バイク', 'アクセサリー', 'パーツ'],
        askName: "素晴らしい選択です！まず、お名前を教えてください。",
        askPhone: (name: string) => `${name}様、はじめまして！お電話番号を教えていただけますか？`,
        askEmail: "ありがとうございます！メールアドレスは？",
        askExperience: "完璧です！初心者ですか、それとも経験者ですか？",
        experienceOptions: ['初心者', '経験者'],
        askBrand: "ブランドの好みは？",
        brandOptions: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'BMW', 'こだわらない'],
        askGear: "完璧です！どんなギアをお探しですか？",
        gearOptions: ['ヘルメット', 'ジャケット', 'グローブ'],
        askParts: "完璧です！どんなパーツをお探しですか？",
        partsOptions: ['エキゾースト', 'ブレーキ', 'タイヤ'],
        scanning: "リアルタイム在庫をスキャン中",
        notFound: "本日は完全一致が見つかりませんでしたが、チームがお手伝いできます！WhatsAppで連絡しますか？",
        connectBtn: "チームに連絡する",
        headerTitle: "MANTASHコンシェルジュ",
        headerStatus: "在庫に接続済み",
        inputPlaceholder: "回答を入力...",
        scanComplete: (name: string, tag: string) =>
            `検索完了：当社のリアルタイム在庫で最適な一致を見つけました！\n\n**${name}**をお勧めします。${tag}で、あなたのプロフィールに完璧に合います。WhatsAppでチームに連絡してご覧になりませんか？`,
    },
    de: {
        welcome: "Hallo! Willkommen bei Mantash Automotive. Wie kann ich Ihnen heute helfen?",
        categories: ['Motorräder', 'Zubehör', 'Teile'],
        askName: "Tolle Wahl! Zum Einstieg – wie heißen Sie?",
        askPhone: (name: string) => `Freut mich, ${name}! Dürfen wir Ihre Telefonnummer?`,
        askEmail: "Danke! Und Ihre E-Mail-Adresse?",
        askExperience: "Perfekt! Sind Sie Anfänger oder erfahrener Fahrer?",
        experienceOptions: ['Anfänger', 'Erfahren'],
        askBrand: "Markenvorliebe?",
        brandOptions: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'BMW', 'Keine Präferenz'],
        askGear: "Perfekt! Welche Ausrüstung suchen Sie?",
        gearOptions: ['Helme', 'Jacken', 'Handschuhe'],
        askParts: "Perfekt! Welche Art von Teilen?",
        partsOptions: ['Auspuff', 'Bremsen', 'Reifen'],
        scanning: "Echtzeit-Lagerbestand wird gescannt",
        notFound: "Ich konnte heute keine genaue Übereinstimmung finden, aber unser Team kann helfen! Möchten Sie über WhatsApp Kontakt aufnehmen?",
        connectBtn: "MIT TEAM VERBINDEN",
        headerTitle: "MANTASH CONCIERGE",
        headerStatus: "Lager verbunden",
        inputPlaceholder: "Antwort eingeben...",
        scanComplete: (name: string, tag: string) =>
            `SUCHE ABGESCHLOSSEN: Ich habe die perfekte Übereinstimmung in unserem Live-Inventar gefunden!\n\nIch empfehle den **${name}**. Er ist ${tag} und passt perfekt zu Ihrem Profil. Möchten Sie unser Team über WhatsApp kontaktieren?`,
    },
};

const LANG_FLAGS: Record<Language, string> = {
    en: '🇬🇧',
    ar: '🇸🇦',
    ja: '🇯🇵',
    de: '🇩🇪',
};

// --- Category mapping for DB queries ---
const CATEGORY_MAP: Record<Language, Record<string, string>> = {
    en: { Bikes: 'Bikes', Accessories: 'Accessories', Parts: 'Parts' },
    ar: { 'دراجات': 'Bikes', 'ملحقات': 'Accessories', 'قطع غيار': 'Parts' },
    ja: { 'バイク': 'Bikes', 'アクセサリー': 'Accessories', 'パーツ': 'Parts' },
    de: { 'Motorräder': 'Bikes', 'Zubehör': 'Accessories', 'Teile': 'Parts' },
};

export const AIChatbot: React.FC = () => {
    const [language, setLanguage] = useState<Language>('en');
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [isScanning, setIsScanning] = useState(false);

    const [lead, setLead] = useState<LeadData>({ name: '', phone: '', email: '' });
    const [preferences, setPreferences] = useState<Preferences>({
        category: '', experience: '', brand: '', accessoryType: '', partType: ''
    });

    const [step, setStep] = useState(0);
    const [inputText, setInputText] = useState('');
    const [recommendedItem, setRecommendedItem] = useState<{ name: string; tag: string } | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const t = (key: string, ...args: string[]) => {
        const val = TRANSLATIONS[language][key];
        if (typeof val === 'function') return (val as (...a: string[]) => string)(...args);
        if (Array.isArray(val)) return val;
        return val ?? key;
    };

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
    }, [messages, isTyping, isScanning]);

    const handleLanguageChange = (lang: Language) => {
        setLanguage(lang);
        // Reset conversation in new language
        setMessages([getInitialMessage(lang)]);
        setStep(0);
        setLead({ name: '', phone: '', email: '' });
        setPreferences({ category: '', experience: '', brand: '', accessoryType: '', partType: '' });
        setRecommendedItem(null);
    };

    const toggleLanguage = () => {
        const langs: Language[] = ['en', 'ar', 'ja', 'de'];
        const currentIndex = langs.indexOf(language);
        const nextIndex = (currentIndex + 1) % langs.length;
        handleLanguageChange(langs[nextIndex]);
    };

    const fetchRecommendation = async (prefs: Preferences, leadData: LeadData): Promise<{ name: string; tag: string } | null> => {
        const catKey = CATEGORY_MAP[language][prefs.category] || prefs.category;

        try {
            // Save lead to Supabase
            try {
                await leadService.create({
                    full_name: leadData.name,
                    phone: leadData.phone,
                    email: leadData.email || null,
                    location: null,
                    product_id: null,
                    product_name: null,
                    product_type: catKey === 'Bikes' ? 'automotive' : catKey === 'Accessories' ? 'accessory' : 'part',
                });
            } catch {
                // Lead save failure is non-blocking
            }

            if (catKey === 'Bikes') {
                const items = await automotiveService.getAll();
                const available = items.filter(i => i.availability === 'In Stock' || !i.sold_at);
                const brandOptions = TRANSLATIONS[language].brandOptions as string[];
                const brandMatch = prefs.brand && prefs.brand !== 'No Preference' && prefs.brand !== brandOptions?.[5]
                    ? available.filter(i => i.brand.toLowerCase().includes(prefs.brand.toLowerCase()))
                    : available;
                const item = brandMatch[0] || available[0] || items[0];
                if (!item) return null;
                return { name: `${item.brand} ${item.model}`, tag: item.availability || 'In Stock' };
            } else if (catKey === 'Accessories') {
                const items = await accessoryService.getAll();
                const inStock = items.filter(i => i.in_stock);
                const item = inStock[0] || items[0];
                if (!item) return null;
                return { name: item.name, tag: item.in_stock ? 'In Stock' : 'Available Soon' };
            } else {
                const items = await partService.getAll();
                const inStock = items.filter(i => i.in_stock);
                const item = inStock[0] || items[0];
                if (!item) return null;
                return { name: item.name, tag: item.in_stock ? 'In Stock' : 'Available Soon' };
            }
        } catch {
            return null;
        }
    };

    const handleUserInput = (text: string) => {
        if (!text.trim()) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
        setMessages(prev => [...prev, userMsg]);
        setIsTyping(true);
        setInputText('');

        setTimeout(() => {
            let nextMsg: Message | null = null;
            const currentLead = { ...lead };
            const currentPrefs = { ...preferences };

            if (step === 0) {
                currentPrefs.category = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: t('askName') as string, requiresInput: true };
                setStep(1);
            } else if (step === 1) {
                currentLead.name = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: (t('askPhone', text) as string), requiresInput: true };
                setStep(2);
            } else if (step === 2) {
                currentLead.phone = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: t('askEmail') as string, requiresInput: true };
                setStep(3);
            } else if (step === 3) {
                currentLead.email = text;
                const catKey = CATEGORY_MAP[language][currentPrefs.category] || currentPrefs.category;
                if (catKey === 'Bikes') {
                    nextMsg = { id: Date.now().toString(), role: 'bot', text: t('askExperience') as string, options: t('experienceOptions') as string[] };
                    setStep(4);
                } else if (catKey === 'Accessories') {
                    nextMsg = { id: Date.now().toString(), role: 'bot', text: t('askGear') as string, options: t('gearOptions') as string[] };
                    setStep(10);
                } else {
                    nextMsg = { id: Date.now().toString(), role: 'bot', text: t('askParts') as string, options: t('partsOptions') as string[] };
                    setStep(20);
                }
            } else if (step === 4) {
                currentPrefs.experience = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: t('askBrand') as string, options: t('brandOptions') as string[] };
                setStep(5);
            } else if (step === 5) {
                currentPrefs.brand = text;
                // Trigger scan
                setStep(99);
            } else if (step === 10) {
                currentPrefs.accessoryType = text;
                setStep(99);
            } else if (step === 20) {
                currentPrefs.partType = text;
                setStep(99);
            }

            setLead(currentLead);
            setPreferences(currentPrefs);

            // If we hit the scan step
            if (step === 5 || step === 10 || step === 20) {
                const finalPrefs = { ...currentPrefs };
                const finalLead = { ...currentLead };

                setIsTyping(false);
                setIsScanning(true);

                fetchRecommendation(finalPrefs, finalLead).then(item => {
                    setIsScanning(false);
                    setIsTyping(true);

                    let resultMsg: Message;
                    if (item) {
                        setRecommendedItem(item);
                        resultMsg = {
                            id: Date.now().toString(),
                            role: 'bot',
                            text: t('scanComplete', item.name, item.tag) as string,
                        };
                    } else {
                        resultMsg = {
                            id: Date.now().toString(),
                            role: 'bot',
                            text: t('notFound') as string,
                        };
                    }

                    setMessages(prev => [...prev, resultMsg]);
                    setIsTyping(false);
                    setStep(100);
                });

                return;
            }

            if (nextMsg) setMessages(prev => [...prev, nextMsg!]);
            setIsTyping(false);
        }, 800);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleUserInput(inputText);
    };

    const handleReset = () => {
        setMessages([getInitialMessage(language)]);
        setStep(0);
        setLead({ name: '', phone: '', email: '' });
        setPreferences({ category: '', experience: '', brand: '', accessoryType: '', partType: '' });
        setRecommendedItem(null);
    };

    const connectWhatsApp = () => {
        const itemName = recommendedItem?.name ?? 'your selected item';
        let message = `Hi team! I'm ${lead.name} (${lead.phone}). Used the Concierge.\n`;
        message += `Interested in: ${itemName} (${CATEGORY_MAP[language][preferences.category] || preferences.category})\n`;
        if (lead.email) message += `Email: ${lead.email}`;

        const encodedMessage = encodeURIComponent(message);
        window.open(`https://wa.me/96170994538?text=${encodedMessage}`, '_blank');
    };

    const isRtl = language === 'ar';
    const lastMessage = messages[messages.length - 1];
    const currentRequiresInput = lastMessage?.role === 'bot' && lastMessage?.requiresInput && !isTyping && !isScanning;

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
                            {/* Toggleable Language Switcher */}
                            <button
                                onClick={toggleLanguage}
                                title={`${language.toUpperCase()} - Click to change`}
                                className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 transition-all border border-white/10 text-lg mr-1 group shadow-inner"
                            >
                                <span className="group-hover:scale-125 transition-transform duration-300">
                                    {LANG_FLAGS[language]}
                                </span>
                            </button>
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

                        {isScanning && (
                            <div className="flex flex-col items-center justify-center py-6 space-y-3 animate-pulse">
                                <div className="relative w-14 h-14">
                                    <div className="absolute inset-0 border-4 border-brand-orange/20 rounded-full"></div>
                                    <div className="absolute inset-0 border-4 border-brand-orange rounded-full border-t-transparent animate-spin"></div>
                                </div>
                                <div className="text-xs font-bold text-gray-500 tracking-widest uppercase flex items-center gap-2">
                                    <span className="animate-bounce">{t('scanning') as string}</span>
                                </div>
                                <div className="w-40 h-1 bg-gray-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-brand-orange animate-progress-fast"></div>
                                </div>
                            </div>
                        )}

                        {lastMessage?.role === 'bot' && lastMessage?.options && !isTyping && !isScanning && (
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
                    {step === 100 && !isTyping && !isScanning && (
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
