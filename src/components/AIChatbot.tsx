import React, { useState, useEffect, useRef } from 'react';
import { X, Bot, User, RefreshCw, Send } from 'lucide-react';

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
    cc: string;
    color: string;
    accessoryType: string;
    partType: string;
}

const INITIAL_MESSAGE: Message = {
    id: 'welcome',
    role: 'bot',
    text: "Hello! Welcome to Mantash Automotive. How can I help you today?",
    options: ['Bikes', 'Accessories', 'Parts']
};

const MOCK_DATABASE = {
    bikes: [
        { name: "Honda CBR600RR", brand: "Honda", cc: "500cc - 700cc", experience: "Experienced", colors: ["Red", "Black"], tags: ["In Stock", "High Performance"] },
        { name: "Yamaha MT-03", brand: "Yamaha", cc: "250cc - 400cc", experience: "Beginner", colors: ["Blue", "Black", "White"], tags: ["Best for Beginners", "In Stock"] },
        { name: "Kawasaki Ninja 400", brand: "Kawasaki", cc: "250cc - 400cc", experience: "Beginner", colors: ["Green", "Black"], tags: ["Popular Choice", "New Arrival"] },
        { name: "Suzuki Hayabusa", brand: "Suzuki", cc: "1000cc+", experience: "Experienced", colors: ["White", "Black", "Blue"], tags: ["Iconic", "In Stock"] },
        { name: "BMW S1000RR", brand: "BMW", cc: "1000cc+", experience: "Experienced", colors: ["White", "Red"], tags: ["Premium", "Track Ready"] },
        { name: "Honda CB300R", brand: "Honda", cc: "250cc - 400cc", experience: "Beginner", colors: ["Red", "Black"], tags: ["Lightweight"] },
    ],
    accessories: [
        { name: "Shoei RF-1400 Helmet", type: "Helmets", tags: ["Premium Safety"] },
        { name: "Alpinestars GP Plus Jacket", type: "Jackets", tags: ["Leather", "Professional"] },
        { name: "Dainese Carbon 3 Gloves", type: "Gloves", tags: ["Carbon Fiber", "Summer"] },
    ],
    parts: [
        { name: "Akrapovič Slip-On Exhaust", type: "Exhaust", tags: ["Carbon Fiber", "Performance Boost"] },
        { name: "Brembo Z04 Brake Pads", type: "Brakes", tags: ["Racing Grade", "High Bite"] },
        { name: "Michelin Road 6 Tires", type: "Tires", tags: ["All-Weather", "Long Lasting"] },
    ]
};

export const AIChatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
    const [isTyping, setIsTyping] = useState(false);
    const [isScanning, setIsScanning] = useState(false);

    const [lead, setLead] = useState<LeadData>({ name: '', phone: '', email: '' });
    const [preferences, setPreferences] = useState<Preferences>({
        category: '',
        experience: '',
        brand: '',
        cc: '',
        color: '',
        accessoryType: '',
        partType: ''
    });

    const [step, setStep] = useState(0);
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping, isScanning]);

    const getRecommendation = (prefs: Preferences) => {
        if (prefs.category === 'Bikes') {
            const matches = MOCK_DATABASE.bikes.filter(b =>
                (prefs.brand === 'No Preference' || b.brand === prefs.brand) &&
                (b.cc === prefs.cc || prefs.cc === 'Not sure') &&
                (b.colors.includes(prefs.color))
            );
            return matches.length > 0 ? matches[0] : MOCK_DATABASE.bikes[0];
        } else if (prefs.category === 'Accessories') {
            const matches = MOCK_DATABASE.accessories.filter(a => a.type === prefs.accessoryType);
            return matches.length > 0 ? matches[0] : MOCK_DATABASE.accessories[0];
        } else {
            const matches = MOCK_DATABASE.parts.filter(p => p.type === prefs.partType);
            return matches.length > 0 ? matches[0] : MOCK_DATABASE.parts[0];
        }
    };

    const handleUserInput = (text: string) => {
        if (!text.trim()) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            text: text
        };
        setMessages(prev => [...prev, userMsg]);
        setIsTyping(true);
        setInputText('');

        setTimeout(() => {
            let nextMsg: Message | null = null;
            const currentLead = { ...lead };
            const currentPrefs = { ...preferences };

            if (step === 0) {
                currentPrefs.category = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: "Nice choice! To get started, what is your name?", requiresInput: true };
                setStep(1);
            } else if (step === 1) {
                currentLead.name = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: `Nice to meet you, ${text}! Could we get your phone number?`, requiresInput: true };
                setStep(2);
            } else if (step === 2) {
                currentLead.phone = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: "Thanks! And your email address?", requiresInput: true };
                setStep(3);
            } else if (step === 3) {
                currentLead.email = text;
                const category = currentPrefs.category;
                if (category === 'Bikes') {
                    nextMsg = { id: Date.now().toString(), role: 'bot', text: "Perfect! Now, are you a beginner or experienced?", options: ['Beginner', 'Experienced'] };
                    setStep(4);
                } else if (category === 'Accessories') {
                    nextMsg = { id: Date.now().toString(), role: 'bot', text: "Perfect! What gear are you looking for?", options: ['Helmets', 'Jackets', 'Gloves'] };
                    setStep(10);
                } else {
                    nextMsg = { id: Date.now().toString(), role: 'bot', text: "Perfect! What kind of parts?", options: ['Exhaust', 'Brakes', 'Tires'] };
                    setStep(20);
                }
            } else if (step === 4) {
                currentPrefs.experience = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: "Brand preference?", options: ['Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'BMW', 'No Preference'] };
                setStep(5);
            } else if (step === 5) {
                currentPrefs.brand = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: "Engine size?", options: ['250cc - 400cc', '500cc - 700cc', '1000cc+', 'Not sure'] };
                setStep(6);
            } else if (step === 6) {
                currentPrefs.cc = text;
                nextMsg = { id: Date.now().toString(), role: 'bot', text: "Color preference?", options: ['Black', 'Red', 'Blue', 'White'] };
                setStep(7);
            } else if (step === 7 || step === 10 || step === 20) {
                if (step === 7) currentPrefs.color = text;
                if (step === 10) currentPrefs.accessoryType = text;
                if (step === 20) currentPrefs.partType = text;

                setIsTyping(false);
                setIsScanning(true);

                setTimeout(() => {
                    setIsScanning(false);
                    setIsTyping(true);

                    const item = getRecommendation(currentPrefs);
                    nextMsg = {
                        id: Date.now().toString(),
                        role: 'bot',
                        text: `SEARCH COMPLETE: I found the perfect ${currentPrefs.category.slice(0, -1)} for you! \n\nI recommend the **${item.name}**. It's currently ${item.tags?.[0]} and matches your profile perfectly. Would you like to connect with our team on WhatsApp to see it?`
                    };
                    setMessages(prev => [...prev, nextMsg!]);
                    setIsTyping(false);
                    setStep(100);
                }, 2000);

                setLead(currentLead);
                setPreferences(currentPrefs);
                return;
            }

            setLead(currentLead);
            setPreferences(currentPrefs);
            if (nextMsg) setMessages(prev => [...prev, nextMsg!]);
            setIsTyping(false);
        }, 800);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleUserInput(inputText);
    };

    const handleReset = () => {
        setMessages([INITIAL_MESSAGE]);
        setStep(0);
        setLead({ name: '', phone: '', email: '' });
        setPreferences({ category: '', experience: '', brand: '', cc: '', color: '', accessoryType: '', partType: '' });
    };

    const connectWhatsApp = () => {
        const item = getRecommendation(preferences);
        let message = `Hi team! I'm ${lead.name} (${lead.phone}). Used the Concierge.\n`;
        message += `Interested in: ${item.name} (${preferences.category})\n`;
        message += `Profile: ${preferences.experience} rider, prefers ${preferences.color} ${preferences.brand}.`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;
        window.open(whatsappUrl, '_blank');
    };

    const lastMessage = messages[messages.length - 1];
    const currentRequiresInput = lastMessage?.role === 'bot' && lastMessage?.requiresInput && !isTyping && !isScanning;

    return (
        <div className="fixed bottom-6 right-6 z-50 pointer-events-none [&>*]:pointer-events-auto">
            {isOpen && (
                <div className="absolute bottom-0 right-0 w-80 sm:w-96 bg-white border border-gray-200 shadow-2xl rounded-2xl overflow-hidden animate-slide-up flex flex-col h-[500px]">
                    <div className="flex items-center justify-between p-4 bg-black text-white relative overflow-hidden">
                        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                        <div className="flex items-center space-x-3 relative z-10">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center p-1 border-2 border-brand-orange">
                                <img src="/logo.jpg" alt="Logo" className="w-full h-full object-contain mix-blend-multiply" />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm tracking-wide">MANTASH CONCIERGE</h3>
                                <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold tracking-tighter uppercase">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                                    Inventory Connected
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2 relative z-10">
                            <button onClick={handleReset} className="p-2 hover:bg-white/10 rounded-full transition-colors"><RefreshCw className="w-4 h-4" /></button>
                            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X className="h-5 w-5" /></button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                                <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'bot' ? 'bg-black text-white border border-gray-800' : 'bg-brand-orange text-white'}`}>
                                        {msg.role === 'bot' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                                    </div>
                                    <div className={`px-4 py-3 rounded-2xl text-sm shadow-sm leading-relaxed ${msg.role === 'user' ? 'bg-brand-orange text-white rounded-br-sm' : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm'}`}>
                                        {msg.text.split('\n').map((line, i) => <div key={i}>{line}</div>)}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {isScanning && (
                            <div className="flex flex-col items-center justify-center py-6 space-y-4 animate-pulse">
                                <div className="relative w-16 h-16">
                                    <div className="absolute inset-0 border-4 border-brand-orange/20 rounded-full"></div>
                                    <div className="absolute inset-0 border-4 border-brand-orange rounded-full border-t-transparent animate-spin"></div>
                                </div>
                                <div className="text-xs font-bold text-gray-500 tracking-widest uppercase flex items-center gap-2">
                                    <span className="animate-bounce">Scanning</span>
                                    <span>Real-Time Inventory</span>
                                </div>
                                <div className="w-48 h-1 bg-gray-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-brand-orange animate-progress-fast"></div>
                                </div>
                            </div>
                        )}

                        {lastMessage.role === 'bot' && lastMessage.options && !isTyping && !isScanning && (
                            <div className="flex flex-wrap gap-2 pl-10 mt-2">
                                {lastMessage.options?.map((opt, i) => (
                                    <button key={i} onClick={() => handleUserInput(opt)} className="px-4 py-2 bg-white text-xs font-bold border-2 border-gray-100 text-gray-700 rounded-lg hover:border-brand-orange hover:text-brand-orange transition-all duration-200 uppercase tracking-wider">{opt}</button>
                                ))}
                            </div>
                        )}

                        {isTyping && (
                            <div className="flex justify-start animate-fade-in pl-10">
                                <div className="bg-gray-200/50 px-4 py-2 rounded-full flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {currentRequiresInput && (
                        <div className="p-3 bg-white border-t border-gray-200">
                            <form onSubmit={handleSubmit} className="flex items-center gap-2">
                                <input type="text" value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Type your answer..." className="flex-1 bg-gray-50 border border-gray-200 text-gray-800 text-sm rounded-lg px-4 py-3 outline-none focus:border-brand-orange" autoFocus />
                                <button type="submit" disabled={!inputText.trim()} className="w-12 h-12 bg-black text-white rounded-lg flex items-center justify-center hover:bg-brand-orange transition-colors disabled:opacity-50"><Send className="w-5 h-5" /></button>
                            </form>
                        </div>
                    )}

                    {step === 100 && !isTyping && !isScanning && (
                        <div className="p-4 bg-white border-t border-gray-100">
                            <button onClick={connectWhatsApp} className="w-full bg-black text-white font-bold py-4 rounded-lg flex items-center justify-center gap-3 hover:bg-brand-orange transition-all group">
                                <span className="bg-white/20 p-1.5 rounded-full"><Bot className="w-4 h-4" /></span>
                                CONNECT WITH TEAM
                            </button>
                        </div>
                    )}
                </div>
            )}

            <button onClick={() => setIsOpen(!isOpen)} className={`group relative transition-all duration-300 transform hover:scale-110 ${isOpen ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`}>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-2 border-2 border-brand-orange shadow-2xl overflow-hidden relative">
                    <img src="/logo.jpg" alt="Chat" className="w-full h-full object-contain mix-blend-multiply scale-110" />
                </div>
                <div className="absolute -top-1 -right-1 flex h-5 w-5 z-10">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-5 w-5 bg-brand-orange border-2 border-white"></span>
                </div>
            </button>
        </div>
    );
};
