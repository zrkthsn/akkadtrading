import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { User, Phone, MessageSquare, Wrench, ShieldCheck, Clock, Send } from 'lucide-react';
import SEO from '../components/SEO';
import { useLanguage } from '../contexts/LanguageContext';
import { toast } from 'react-hot-toast';

const PartsPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const [searchParams] = useSearchParams();

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bike, setBike] = useState('');
  const [partDetails, setPartDetails] = useState('');

  // Prefill Part Details if redirecting from a homepage search query
  useEffect(() => {
    const query = searchParams.get('search');
    if (query) {
      setPartDetails(query);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic Validation
    if (!name.trim() || !phone.trim() || !bike.trim() || !partDetails.trim()) {
      toast.error(isRtl ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill in all required fields');
      return;
    }

    // Format WhatsApp Message
    const message = `Hello Mantash Automotive,

I am looking for a motorcycle part:

👤 *Name:* ${name}
📞 *WhatsApp:* ${phone}
🏍️ *Bike Details:* ${bike}
⚙️ *Part Needed:* ${partDetails}

Please check availability and get back to me. Thank you!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;

    toast.success(isRtl ? 'جاري تحويلك إلى واتساب...' : 'Redirecting to WhatsApp...');
    
    // Open in a new tab
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 1000);
  };

  const motorcycleBrands = [
    { name: 'Honda', logo: '/brands/honda.png' },
    { name: 'Yamaha', logo: '/brands/yamaha.png' },
    { name: 'Suzuki', logo: '/brands/suzuki.png' },
    { name: 'Kawasaki', logo: '/brands/kawasaki.png' },
    { name: 'KTM', logo: '/brands/ktm.png' },
    { name: 'BMW', logo: '/brands/bmw.png' },
    { name: 'Ducati', logo: '/brands/ducati.png' },
  ];

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20 flex flex-col">
      <SEO
        title="Motorcycle Parts & Spares Sourcing"
        description="We source brand new and premium performance parts for all motorcycle brands in Lebanon. Inquire now via WhatsApp."
        url="/parts"
      />

      {/* Hero Section */}
      <section className="relative bg-black py-20 px-6 overflow-hidden">
        {/* Dark theme overlay matching Homepage design */}
        <div className="absolute inset-0">
          <img
            src="/hero-bg.jpg"
            alt="Mantash Motorcycles Garage"
            className="w-full h-full object-cover opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/80"></div>
          <div className="absolute inset-0 bg-industrial-noise pointer-events-none opacity-10"></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto text-center text-white pt-8">
          <span className="inline-block bg-brand-orange text-white text-[10px] md:text-xs font-black uppercase tracking-widest px-4 py-1.5 mb-6 diagonal-cut">
            {isRtl ? 'قسم قطع الغيار' : 'PARTS DEPARTMENT'}
          </span>
          <h1 className="font-heading font-black text-3xl sm:text-5xl md:text-7xl tracking-tighter uppercase mb-6 text-glow leading-none">
            {t('parts.title')}
          </h1>
          <p className="max-w-3xl mx-auto text-base sm:text-lg md:text-xl text-gray-300 font-medium leading-relaxed">
            {t('parts.subtitle')}
          </p>
        </div>
      </section>

      {/* Three Pillars Features */}
      <section className="py-12 md:py-16 px-6 bg-gray-50 border-b border-gray-200">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 border border-gray-200 shadow-sm transition-all duration-300 hover:border-brand-orange/50 hover:shadow-md flex items-start gap-4">
            <div className="bg-brand-orange/10 p-3 text-brand-orange flex-shrink-0">
              <Wrench className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                {isRtl ? 'جميع أنواع الدراجات' : 'For All Motorcycles'}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                {isRtl 
                  ? 'نوفر ونؤمن قطع غيار لجميع الماركات العالمية والموديلات، الكلاسيكية منها والحديثة.'
                  : 'We source high-performance and standard parts for Honda, Yamaha, Suzuki, Kawasaki, KTM, Ducati, BMW, and more.'
                }
              </p>
            </div>
          </div>

          <div className="bg-white p-8 border border-gray-200 shadow-sm transition-all duration-300 hover:border-brand-orange/50 hover:shadow-md flex items-start gap-4">
            <div className="bg-brand-orange/10 p-3 text-brand-orange flex-shrink-0">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                {isRtl ? 'قطع جديدة وموثوقة' : t('parts.features.newParts') || 'Brand New & Genuine'}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                {isRtl 
                  ? 'جميع القطع التي نؤمنها جديدة، وتطابق المواصفات العالمية والمصنعية لتضمن أداء دراجتك.'
                  : 'Only brand new, premium quality components are imported to guarantee peak mechanical performance and longevity.'
                }
              </p>
            </div>
          </div>

          <div className="bg-white p-8 border border-gray-200 shadow-sm transition-all duration-300 hover:border-brand-orange/50 hover:shadow-md flex items-start gap-4">
            <div className="bg-brand-orange/10 p-3 text-brand-orange flex-shrink-0">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                {isRtl ? 'تأمين واستيراد سريع' : t('parts.features.fastSourcing') || 'Fast Global Sourcing'}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                {isRtl 
                  ? 'شبكتنا العالمية تتيح لنا استيراد وتأمين أي قطعة غيار غير متوفرة في السوق اللبناني بسرعة قياسية.'
                  : 'If a part is not in our warehouse, we quickly import it through our trusted suppliers in Japan, Europe, and USA.'
                }
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Form and Content Area */}
      <section className="py-16 md:py-24 px-6 bg-white flex-1">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            
            {/* Left side: Information and Brand Badges */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <h2 className="font-heading font-black text-2xl md:text-4xl text-gray-900 uppercase tracking-tight mb-4 leading-tight">
                  {isRtl ? 'لا تجد القطعة المطلوبة؟' : t('parts.customRequestTitle')}
                </h2>
                <p className="text-gray-600 font-medium text-base leading-relaxed">
                  {isRtl
                    ? 'املأ النموذج بالمعلومات المطلوبة وتفاصيل القطعة التي تبحث عنها. سيقوم فريقنا بالبحث الفوري والتواصل معك مباشرة عبر واتساب لتأكيد السعر وموعد التسليم.'
                    : 'Fill out the form with your motorcycle specifications and the exact part you need. Our professional procurement team will verify availability and contact you on WhatsApp with a quote.'
                  }
                </p>
              </div>

              {/* Supported Brands list */}
              <div className="border-t border-gray-100 pt-8">
                <h4 className="font-bold text-xs uppercase tracking-widest text-gray-400 mb-6 font-heading">
                  {isRtl ? 'الماركات المدعومة تشمل' : 'Supported Brands Include'}
                </h4>
                <div className="flex flex-wrap gap-3">
                  {motorcycleBrands.map((brand) => (
                    <span 
                      key={brand.name} 
                      className="px-4 py-2 bg-gray-50 border border-gray-200 text-gray-800 text-xs md:text-sm font-bold uppercase rounded-sm hover:border-brand-orange hover:bg-white hover:text-brand-orange transition-all duration-300"
                    >
                      {brand.name}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-4 italic">
                  {isRtl ? '* وأي ماركة دراجات نارية أخرى متوفرة عالمياً.' : '* And all other major motorcycle makes and models.'}
                </p>
              </div>
            </div>

            {/* Right side: Sleek Sourcing Request Form */}
            <div className="lg:col-span-7">
              <div className="bg-white border-2 border-gray-200 p-6 sm:p-10 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-brand-orange"></div>
                
                <h3 className="font-heading font-black text-xl md:text-2xl text-gray-900 uppercase tracking-wider mb-6 flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-brand-orange" />
                  <span>{t('parts.form.title')}</span>
                </h3>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Name Input */}
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 font-black mb-2 font-heading">
                      {t('parts.form.name')} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <User className={`absolute ${isRtl ? 'right-4' : 'left-4'} h-5 w-5 text-gray-400`} />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t('parts.form.placeholder.name')}
                        className={`w-full bg-gray-50 border border-gray-200 text-gray-900 ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-3.5 outline-none focus:border-brand-orange focus:bg-white transition-all font-medium rounded-sm text-sm`}
                      />
                    </div>
                  </div>

                  {/* Phone Input */}
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 font-black mb-2 font-heading">
                      {t('parts.form.phone')} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <Phone className={`absolute ${isRtl ? 'right-4' : 'left-4'} h-5 w-5 text-gray-400`} />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t('parts.form.placeholder.phone')}
                        className={`w-full bg-gray-50 border border-gray-200 text-gray-900 ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-3.5 outline-none focus:border-brand-orange focus:bg-white transition-all font-medium rounded-sm text-sm`}
                      />
                    </div>
                  </div>

                  {/* Motorcycle Details Input */}
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 font-black mb-2 font-heading">
                      {t('parts.form.bike')} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className={`absolute ${isRtl ? 'right-4' : 'left-4'} text-gray-400 font-bold text-xs uppercase font-heading`}>
                        {isRtl ? 'دراجة' : 'Bike'}
                      </span>
                      <input
                        type="text"
                        required
                        value={bike}
                        onChange={(e) => setBike(e.target.value)}
                        placeholder={t('parts.form.placeholder.bike')}
                        className={`w-full bg-gray-50 border border-gray-200 text-gray-900 ${isRtl ? 'pr-14 pl-4' : 'pl-14 pr-4'} py-3.5 outline-none focus:border-brand-orange focus:bg-white transition-all font-medium rounded-sm text-sm`}
                      />
                    </div>
                  </div>

                  {/* Part Details Textarea */}
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 font-black mb-2 font-heading">
                      {t('parts.form.partDetails')} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative flex items-start">
                      <MessageSquare className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-4 h-5 w-5 text-gray-400`} />
                      <textarea
                        required
                        rows={4}
                        value={partDetails}
                        onChange={(e) => setPartDetails(e.target.value)}
                        placeholder={t('parts.form.placeholder.partDetails')}
                        className={`w-full bg-gray-50 border border-gray-200 text-gray-900 ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-3.5 outline-none focus:border-brand-orange focus:bg-white transition-all font-medium rounded-sm text-sm resize-none`}
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full bg-brand-orange text-white font-black py-4 flex items-center justify-center gap-3 hover:bg-black hover:text-white transition-all duration-300 font-heading tracking-widest uppercase hover:scale-[1.01] shadow-md hover:shadow-lg rounded-sm"
                  >
                    {/* Inline WhatsApp Logo SVG */}
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.787" />
                    </svg>
                    <span>{t('parts.form.submit')}</span>
                  </button>
                </form>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
};

export default PartsPage;
