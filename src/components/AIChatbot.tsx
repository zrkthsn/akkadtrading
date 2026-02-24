import React, { useState, useEffect, useRef } from 'react';
import { X, Bot, User, RefreshCw, Send } from 'lucide-react';
import { automotiveService, accessoryService, partService, leadService } from '../lib/supabase';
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
type TranslationValue = string | string[] | ((...args: string[]) => string);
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
        notFound: (brand?: string) => brand && brand !== 'No Preference'
            ? `I'm sorry, we don't have any ${brand} bikes in our live inventory at the moment. However, our team can help you source one or suggest similar alternatives! Would you like to connect with them on WhatsApp?`
            : "I couldn't find an exact match in our inventory today, but our team can help! Would you like to connect with them on WhatsApp?",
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
        notFound: (brand?: string) => brand && brand !== 'لا تفضيل'
            ? `عذراً، لا يوجد لدينا دراجات من نوع ${brand} في مخزوننا الحالي. ومع ذلك، يمكن لفريقنا مساعدتك في تأمين واحدة أو اقتراح بدائل مشابهة! هل تود التواصل معهم عبر واتساب؟`
            : "لم أجد تطابقاً دقيقاً في مخزوننا اليوم، لكن فريقنا يمكنه المساعدة! هل تود التواصل معهم عبر واتساب؟",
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
        notFound: (brand?: string) => brand && brand !== 'こだわらない'
            ? `申し訳ありません。現在、在庫に${brand}のバイクはございません。しかし、チームが調達をお手伝いしたり、同様の代替案を提案したりすることができます！WhatsAppでチームに連絡しますか？`
            : "本日は完全一致が見つかりませんでしたが、チームがお手伝いできます！WhatsAppで連絡しますか？",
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
        notFound: (brand?: string) => brand && brand !== 'Keine Präferenz'
            ? `Es tut mir leid, wir haben momentan keine ${brand}-Motorräder in unserem Live-Inventar. Unser Team kann Ihnen jedoch helfen, eines zu finden oder ähnliche Alternativen vorschlagen! Möchten Sie über WhatsApp Kontakt aufnehmen?`
            : "Ich konnte heute keine genaue Übereinstimmung in unserem Inventar finden, aber unser Team kann helfen! Möchten Sie über WhatsApp Kontakt aufnehmen?",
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
    const [currentLeadId, setCurrentLeadId] = useState<string | null>(null);
    const [preferences, setPreferences] = useState<Preferences>({
        category: '', experience: '', brand: '', accessoryType: '', partType: ''
    });

    const [step, setStep] = useState(0);
    const [inputText, setInputText] = useState('');
    const [recommendedItem, setRecommendedItem] = useState<{ name: string; tag: string } | null>(null);
    const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const langMenuRef = useRef<HTMLDivElement>(null);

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
        setLead({ name: '', phone: '', email: '' });
        setPreferences({ category: '', experience: '', brand: '', accessoryType: '', partType: '' });
        setRecommendedItem(null);
    };


    const fetchRecommendation = async (prefs: Preferences, leadId: string | null): Promise<{ name: string; tag: string } | null> => {
        const catKey = CATEGORY_MAP[language][prefs.category] || prefs.category;
        let recommended: { name: string; tag: string } | null = null;

        try {
            if (catKey === 'Bikes') {
                const items = await automotiveService.getAll();
                const isAvailable = (item: any) => {
                    const status = (item.availability || '').toLowerCase();
                    return status.includes('in stock') || status.includes('available') || status.includes('ready');
                };

                const available = items.filter(isAvailable);
                const hasBrandPref = prefs.brand && prefs.brand !== (TRANSLATIONS[language].brandOptions as string[]).slice(-1)[0];

                let item = null;
                if (hasBrandPref) {
                    const brandLower = prefs.brand.toLowerCase();
                    const brandMatch = available.filter(i =>
                        i.brand.toLowerCase().includes(brandLower) ||
                        brandLower.includes(i.brand.toLowerCase())
                    );
                    if (brandMatch.length > 0) item = brandMatch[0];
                }

                if (!item) item = available[0] || items[0];

                if (item) {
                    recommended = { name: `${item.brand} ${item.model}`, tag: item.availability || 'In Stock' };
                }
            } else if (catKey === 'Accessories') {
                const items = await accessoryService.getAll();
                const available = items.filter(i => i.stock_quantity > 0);
                const item = available[0] || items[0];
                if (item) {
                    recommended = { name: item.name, tag: item.stock_quantity > 0 ? 'In Stock' : 'Available Soon' };
                }
            } else {
                const items = await partService.getAll();
                const item = items[0];
                if (item) {
                    recommended = { name: item.name, tag: 'In Stock' };
                }
            }

            // Update lead with final result
            if (leadId && recommended) {
                try {
                    await leadService.updateLead(leadId, {
                        product_name: recommended.name,
                        product_type: catKey === 'Bikes' ? 'vehicle' : catKey === 'Accessories' ? 'accessory' : 'part',
                        notes: `Recommendations provided: ${recommended.name}. Preferences: ${JSON.stringify(prefs)}`,
                    });
                } catch (error) {
                    console.error('Failed to update lead with result:', error);
                }
            }

            return recommended;
        } catch (error) {
            console.error('Recommendation fetch failed:', error);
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

            // "Smart" extraction: Try to pick up phone/email if not already present
            const phoneMatch = text.match(/(\+?\d{7,15})/);
            const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);

            if (phoneMatch && !currentLead.phone) {
                currentLead.phone = phoneMatch[0];
                if (currentLeadId) leadService.updateLead(currentLeadId, { phone: phoneMatch[0] }).catch(() => { });
            }
            if (emailMatch && !currentLead.email) {
                currentLead.email = emailMatch[0];
                if (currentLeadId) leadService.updateLead(currentLeadId, { email: emailMatch[0] }).catch(() => { });
            }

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
                // Create lead now that we have both name and phone (required by DB)
                const catKey = CATEGORY_MAP[language][currentPrefs.category] || currentPrefs.category;
                leadService.submitLead({
                    full_name: currentLead.name,
                    email: null,
                    phone: text,
                    product_id: null,
                    product_name: null,
                    product_type: catKey === 'Bikes' ? 'vehicle' : catKey === 'Accessories' ? 'accessory' : 'part',
                    notes: `Chat started. Interested in ${catKey}`,
                }).then(id => {
                    setCurrentLeadId(id);
                }).catch(err => {
                    console.error('Initial lead creation failed:', err);
                });

                nextMsg = { id: Date.now().toString(), role: 'bot', text: t('askEmail') as string, requiresInput: true };
                setStep(3);
            } else if (step === 3) {
                currentLead.email = text;
                // Update lead with email
                if (currentLeadId) {
                    leadService.updateLead(currentLeadId, { email: text })
                        .catch(err => console.error('Lead email update failed:', err));
                }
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
                const finalLeadId = currentLeadId;

                setIsTyping(false);
                setIsScanning(true);

                fetchRecommendation(finalPrefs, finalLeadId).then(item => {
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
                        const brandPref = finalPrefs.category === (TRANSLATIONS[language].categories as string[])[0]
                            ? finalPrefs.brand : (finalPrefs.category === (TRANSLATIONS[language].categories as string[])[1]
                                ? finalPrefs.accessoryType : finalPrefs.partType);

                        resultMsg = {
                            id: Date.now().toString(),
                            role: 'bot',
                            text: t('notFound', brandPref) as string,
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
        setCurrentLeadId(null);
        setPreferences({ category: '', experience: '', brand: '', accessoryType: '', partType: '' });
        setRecommendedItem(null);
    };

    const connectWhatsApp = () => {
        const itemName = recommendedItem?.name ?? 'your selected item';
        let message = `Hi team! I'm ${lead.name} (${lead.phone}). Used the Concierge.\n`;
        message += `Interested in: ${itemName} (${CATEGORY_MAP[language][preferences.category] || preferences.category})\n`;
        if (lead.email) message += `Email: ${lead.email}`;

        toast.success("Connecting you to WhatsApp...");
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
