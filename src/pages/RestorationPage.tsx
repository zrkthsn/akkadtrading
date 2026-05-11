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
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/restoration-hero.png" 
            alt="Japanese Restoration Hero" 
            className="w-full h-full object-cover opacity-60 scale-105 animate-slow-zoom"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
        </div>

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/20 border border-brand-orange/30 text-brand-orange text-xs font-bold tracking-[0.2em] uppercase mb-8 animate-fade-in">
            <History className="w-4 h-4" />
            <span>Japanese Heritage</span>
          </div>
          <h1 className="font-display text-5xl sm:text-6xl md:text-8xl font-black mb-8 leading-tight animate-slide-up">
            {t('restoration.hero.title' as any)}
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed mb-10 animate-slide-up delay-200">
            {t('restoration.hero.subtitle' as any)}
          </p>
          <div className="animate-slide-up delay-300">
            <button 
              onClick={openWhatsApp}
              className="group relative px-8 py-4 bg-brand-orange text-black font-black uppercase tracking-widest text-sm hover:bg-white transition-all duration-500 rounded-sm flex items-center gap-3 mx-auto"
            >
              <span>{t('restoration.cta.button' as any)}</span>
              <Phone className="w-4 h-4 group-hover:rotate-12 transition-transform" />
            </button>
          </div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-500 animate-bounce">
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold">Scroll</span>
            <div className="w-px h-10 bg-gradient-to-b from-brand-orange to-transparent"></div>
        </div>
      </section>

      {/* The Concept Section */}
      <section className="py-24 md:py-32 px-6 bg-white text-black relative">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1">
              <div className="relative rounded-sm overflow-hidden shadow-2xl group">
                <img 
                  src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=2070&auto=format&fit=crop" 
                  alt="Motorcycle Restoration" 
                  className="w-full h-[500px] object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-brand-orange/10 mix-blend-multiply"></div>
              </div>
            </div>
            
            <div className="order-1 lg:order-2 space-y-8">
              <h2 className="font-display text-4xl md:text-6xl font-black uppercase leading-tight italic">
                {t('restoration.concept.title' as any)}
              </h2>
              <div className="w-20 h-2 bg-brand-orange"></div>
              <p className="text-xl text-gray-600 leading-relaxed">
                {t('restoration.concept.desc' as any)}
              </p>
              
              <ul className="space-y-4">
                {[
                  "Chassis (Shese) structural integrity check",
                  "Original engine complete rebuild",
                  "Authentic bodywork & paint",
                  "Premium Japanese performance upgrades"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-brand-orange shrink-0 mt-1" />
                    <span className="text-lg font-bold text-gray-800">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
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
          
          <div className="relative aspect-video rounded-sm overflow-hidden border border-white/10 shadow-2xl bg-gray-900 group">
             {/* Placeholder for Video */}
             <video 
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500" 
                controls 
                poster="/restoration-hero.png"
                src="/videos/SIPERCARBIKE.mp4"
             >
               Your browser does not support the video tag.
             </video>
             
             <div className="absolute inset-0 pointer-events-none border-[20px] border-black/20"></div>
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

      {/* Gallery Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             {[
               "https://images.unsplash.com/photo-1591495143384-cd64f32923b0?q=80&w=2070&auto=format&fit=crop",
               "https://images.unsplash.com/photo-1629807569199-afbb3987da4a?q=80&w=2070&auto=format&fit=crop",
               "https://images.unsplash.com/photo-1558981359-219d6364c9c8?q=80&w=2070&auto=format&fit=crop",
               "https://images.unsplash.com/photo-1558981285-6f0c94958bb6?q=80&w=2070&auto=format&fit=crop"
             ].map((url, i) => (
               <div key={i} className="aspect-square rounded-sm overflow-hidden grayscale hover:grayscale-0 transition-all duration-700 cursor-pointer">
                 <img src={url} alt={`Restoration gallery ${i}`} className="w-full h-full object-cover hover:scale-110 transition-transform duration-700" />
               </div>
             ))}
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
