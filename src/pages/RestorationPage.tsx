import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import SEO from '../components/SEO';
import { Phone, CheckCircle2, Cog, ShieldCheck, History } from 'lucide-react';

const RestorationPage: React.FC = () => {
  const { t } = useLanguage();

  const openWhatsApp = () => {
    const message = "Hi! I'm interested in your Japanese restoration services. I have a bike I'd like to restore.";
    window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="bg-black text-white min-h-screen pt-20">
      <SEO
        title="Japanese Restoration"
        description="Transforming used and damaged motorcycles into legendary machines with original Japanese imported parts."
        url="/restoration"
      />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white">
        
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto py-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 border border-brand-orange/30 text-brand-orange text-xs font-bold tracking-[0.2em] uppercase mb-10 animate-fade-in">
            <History className="w-4 h-4" />
            <span>Japanese Heritage</span>
          </div>

          <div className="mb-10 animate-slide-up flex justify-center">
            <img 
              src="/restoration-hero.png" 
              alt="Made in Japan" 
              className="w-64 sm:w-80 md:w-96 object-contain"
            />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-7xl font-black mb-6 leading-tight animate-slide-up delay-200 text-gray-900">
            {t('restoration.hero.title' as any)}
          </h1>
          <p className="text-lg md:text-2xl text-gray-500 max-w-3xl mx-auto leading-relaxed mb-10 animate-slide-up delay-300">
            {t('restoration.hero.subtitle' as any)}
          </p>
          <div className="animate-slide-up delay-500">
            <button 
              onClick={openWhatsApp}
              className="group relative px-8 py-4 bg-brand-orange text-white font-black uppercase tracking-widest text-sm hover:bg-black transition-all duration-500 rounded-sm flex items-center gap-3 mx-auto"
            >
              <span>{t('restoration.cta.button' as any)}</span>
              <Phone className="w-4 h-4 group-hover:rotate-12 transition-transform" />
            </button>
          </div>
        </div>
        
      </section>


      {/* Video Section */}
      <section className="py-24 bg-black relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-black uppercase mb-6 italic tracking-tight">
              Watch The Transformation
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Experience the precision and care that goes into every restoration project at Mantash.
            </p>
          </div>
          
          <div className="flex justify-center">
            <div className="relative w-full max-w-[500px] rounded-sm overflow-hidden border border-white/10 shadow-2xl bg-gray-900">
              <iframe
                src="https://www.instagram.com/reel/DYQC-TXCech/embed/"
                className="w-full border-0"
                style={{ minHeight: '700px' }}
                allowFullScreen
                scrolling="no"
                title="Mantash Restoration Video"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Parts & Excellence Section */}
      <section className="py-24 md:py-32 px-6 bg-gray-50 text-black">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="p-10 bg-white border border-gray-100 shadow-sm rounded-sm hover:border-brand-orange transition-colors group">
              <div className="w-16 h-16 bg-brand-orange/10 text-brand-orange flex items-center justify-center rounded-sm mb-8 group-hover:bg-brand-orange group-hover:text-black transition-all">
                <Cog className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-black uppercase mb-4 italic">
                {t('restoration.parts.title' as any)}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t('restoration.parts.desc' as any)}
              </p>
            </div>

            <div className="p-10 bg-white border border-gray-100 shadow-sm rounded-sm hover:border-brand-orange transition-colors group">
              <div className="w-16 h-16 bg-brand-orange/10 text-brand-orange flex items-center justify-center rounded-sm mb-8 group-hover:bg-brand-orange group-hover:text-black transition-all">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-black uppercase mb-4 italic">
                Quality Guaranteed
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Every restored machine undergoes rigorous testing to meet our high standards of safety and performance.
              </p>
            </div>

            <div className="p-10 bg-white border border-gray-100 shadow-sm rounded-sm hover:border-brand-orange transition-colors group">
              <div className="w-16 h-16 bg-brand-orange/10 text-brand-orange flex items-center justify-center rounded-sm mb-8 group-hover:bg-brand-orange group-hover:text-black transition-all">
                <History className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-black uppercase mb-4 italic">
                Preserving Soul
              </h3>
              <p className="text-gray-600 leading-relaxed">
                We respect the history of each bike, preserving its character while giving it a second life.
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* CTA Section */}
      <section className="py-24 md:py-32 px-6 bg-brand-orange text-black relative overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-white/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-black/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-4xl mx-auto text-center z-10">
          <h2 className="font-display text-4xl md:text-7xl font-black uppercase leading-tight italic mb-10">
            {t('restoration.cta.title' as any)}
          </h2>
          <button 
            onClick={openWhatsApp}
            className="group relative px-12 py-6 bg-black text-white font-black uppercase tracking-[0.2em] text-lg hover:bg-white hover:text-black transition-all duration-500 rounded-sm shadow-2xl flex items-center gap-4 mx-auto"
          >
            <span>{t('restoration.cta.button' as any)}</span>
            <Phone className="w-6 h-6 group-hover:scale-125 transition-transform" />
          </button>
        </div>
      </section>
    </div>
  );
};

export default RestorationPage;
