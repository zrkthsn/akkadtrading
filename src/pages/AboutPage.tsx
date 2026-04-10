import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import SEO from '../components/SEO';

const AboutPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <SEO
        title="About Us"
        description="Learn about MANTASH AUTOMOTIVES, Lebanon's leading importer of premium motorcycles and gear."
        url="/about"
      />
      {/* Hero Section */}
      <section className="py-32 px-6 text-center relative overflow-hidden bg-white geometric-bg">
        <div className="relative max-w-6xl mx-auto">
          <div className="animate-slide-up">
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 md:mb-8 leading-tight text-gray-900">
              {t('about.heroTitle1')}
              <br />
              {t('about.heroTitle2')}
            </h1>
          </div>
          <div className="animate-slide-up delay-300">
            <p className="text-lg md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              {t('about.heroSubtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="w-full h-px bg-gray-200"></div>

      {/* Story Section */}
      <section className="py-32 px-6 text-gray-900 bg-gray-50 geometric-bg border-y border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 animate-slide-left">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                  {t('about.journeyTitle')}
                </h2>
                <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
                  <p>{t('about.journey1')}</p>
                  <p>{t('about.journey2')}</p>
                  <p>{t('about.journey3')}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="border border-gray-200 bg-white p-6 text-center group hover:shadow-md hover:border-brand-orange transition-all duration-300 rounded-sm">
                  <div className="text-3xl font-bold mb-2 group-hover:scale-110 transition-transform text-gray-900">{t('about.stat1.value')}</div>
                  <div className="text-gray-500 font-semibold uppercase tracking-widest text-xs">{t('about.stat1.label')}</div>
                </div>
                <div className="border border-gray-200 bg-white p-6 text-center group hover:shadow-md hover:border-brand-orange transition-all duration-300 rounded-sm">
                  <div className="text-3xl font-bold mb-2 group-hover:scale-110 transition-transform text-gray-900">{t('about.stat2.value')}</div>
                  <div className="text-gray-500 font-semibold uppercase tracking-widest text-xs">{t('about.stat2.label')}</div>
                </div>
              </div>
            </div>

            <div className="animate-slide-right">
              <div className="flex justify-center lg:justify-start lg:ml-32">
                <video autoPlay muted loop playsInline className="w-full portrait-video object-cover rounded-sm shadow-xl" src="/videos/blackpantherabout.mp4" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="w-full h-px bg-gray-200"></div>

      {/* Call to Action */}
      <section className="py-20 md:py-32 px-6 bg-white relative overflow-hidden geometric-bg">
        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 md:mb-8 text-gray-900">
            {t('about.ctaTitle')}
          </h2>
          <p className="text-xl md:text-2xl mb-12 text-gray-600 leading-relaxed">
            {t('about.ctaSubtitle')}
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button className="btn-primary shadow-lg">{t('about.visitShowroom')}</button>
            <button
              onClick={() => {
                const message = "Hi! I'd like to learn more about your automotive collection.";
                window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
              }}
              className="btn-secondary hover:scale-105 transition-all duration-300"
            >
              {t('about.getInTouch')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;