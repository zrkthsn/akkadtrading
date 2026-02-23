import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';
import { automotiveService, accessoryService, type AutomotiveItem, type Accessory } from '../lib/supabase';
import { getImageUrl } from '../lib/imageUtils';
import SEO from '../components/SEO';
import LeadCaptureModal from '../components/LeadCaptureModal';
import { useLanguage } from '../contexts/LanguageContext';


const HomePage: React.FC = () => {
  const { t } = useLanguage();

  // JSON-LD Structured Data for LocalBusiness
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "name": "MANTASH AUTOMOTIVES",
    "image": "https://mantashautomotives.com/logo.jpg",
    "url": "https://mantashautomotives.com/",
    "telephone": "+96170994538",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Haret Hreik",
      "addressLocality": "Beirut",
      "addressCountry": "LB"
    },
    "areaServed": [
      {
        "@type": "Country",
        "name": "Lebanon"
      },
      {
        "@type": "Country",
        "name": "Worldwide"
      }
    ],
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 33.8497,
      "longitude": 35.5126
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        "opens": "09:00",
        "closes": "18:00"
      },
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": "Saturday",
        "opens": "09:00",
        "closes": "14:00"
      }
    ],
    "sameAs": [
      "https://www.instagram.com/mantash_motorcycles/"
    ]
  };

  const [featuredVehicles, setFeaturedVehicles] = useState<AutomotiveItem[]>([]);
  const [featuredAccessories, setFeaturedAccessories] = useState<Accessory[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    id: string;
    name: string;
    type: 'accessory' | 'automotive' | 'part';
    brand: string;
  } | null>(null);
  const newsRef = useRef<HTMLElement>(null);

  const scrollToNews = () => {
    newsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };



  useEffect(() => {
    let isMounted = true;

    const loadFeaturedData = async () => {
      try {
        let vehicles = await automotiveService.getFeatured();

        if (vehicles.length === 0) {
          const allVehicles = await automotiveService.getAll();
          vehicles = allVehicles.slice(0, 3);
        } else {
          vehicles = vehicles.slice(0, 3);
        }

        if (isMounted) {
          setFeaturedVehicles(vehicles);
        }

        let accessories = await accessoryService.getFeatured();

        if (accessories.length === 0) {
          const allAccessories = await accessoryService.getAll();
          accessories = allAccessories.slice(0, 6);
        } else {
          accessories = accessories.slice(0, 6);
        }

        if (isMounted) {
          setFeaturedAccessories(accessories);
          setHasError(false);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error loading featured data:', error);
        if (isMounted) {
          setHasError(true);
          setLoading(false);
        }
      }
    };

    loadFeaturedData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="bg-white text-black">
      <SEO />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center bg-black">
        {/* Background Video - single full-bleed for desktop and mobile */}
        <div className="absolute inset-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
            src="/videos/SIPERCARBIKE.mp4"
          />
        </div>

        {/* Overlay restored for text readability and as fallback */}
        <div className="absolute inset-0 bg-black/50"></div>

        {/* Hero Content */}
        <div className="relative z-20 text-left px-6 w-full max-w-6xl mx-auto md:ml-0 md:mr-auto mt-20 md:mt-48">
          <div className="animate-slide-up mb-6">
            <button
              onClick={scrollToNews}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full hover:bg-white/20 transition-all duration-300 group"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-orange"></span>
              </span>
              <span className="text-white text-xs font-bold tracking-widest uppercase">{t('home.liveBadge')}</span>
              <ArrowRight className="h-3 w-3 text-white group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="animate-slide-up">
            <h1 className="font-heading font-black mb-6 md:mb-8 leading-none">
              <span className="text-white drop-shadow-lg font-heading text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tighter block">
                {t('home.tagline')}
              </span>
            </h1>
          </div>

          <div className="animate-slide-up delay-300">
            <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl mb-8 md:mb-12 text-gray-200 drop-shadow-md font-bold max-w-2xl leading-relaxed tracking-wide font-heading">
              {t('home.subtagline')}
            </p>
          </div>

          <div className="animate-slide-up delay-500">
            <Link
              to="/inventory"
              className="inline-flex items-center gap-3 md:gap-4 bg-brand-orange text-white font-black px-8 md:px-12 py-4 md:py-5 text-base md:text-xl hover:bg-white hover:text-brand-orange hover:scale-105 transition-all duration-300 font-heading tracking-widest diagonal-cut shadow-xl"
            >
              <span>{t('home.exploreCta')}</span>
              <ArrowRight className="h-5 w-5 md:h-6 md:w-6" />
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Updates Section */}
      <section ref={newsRef} className="py-24 px-6 bg-white overflow-hidden" id="news">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="flex items-center gap-3 text-brand-orange font-bold uppercase tracking-[0.3em] text-xs mb-4">
                <span className="w-8 h-[2px] bg-brand-orange"></span>
                {t('home.latestLabel')}
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-black text-gray-900 tracking-tight">
                {t('home.latestUpdates')}
              </h2>
            </div>
            <p className="text-gray-500 font-medium max-w-md md:text-right">
              {t('home.newsSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* News Item 1 */}
            <div className="group flex flex-col bg-gray-50 border border-gray-100 p-8 hover:bg-white hover:border-brand-orange hover:shadow-2xl transition-all duration-500 rounded-sm relative overflow-hidden text-black">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Bot className="w-24 h-24 text-brand-orange" />
              </div>
              <div className="text-brand-orange font-bold text-xs tracking-widest mb-4">{t('home.news1.date')}</div>
              <h3 className="text-xl font-black text-gray-900 mb-4 group-hover:text-brand-orange transition-colors">{t('home.news1.title')}</h3>
              <p className="text-gray-600 mb-8 flex-1 leading-relaxed">{t('home.news1.desc')}</p>


              <button
                onClick={() => {
                  const message = "Hi! I'm interested in the new 2024 collection I saw on your news section.";
                  window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
                }}
                className="inline-flex items-center gap-2 text-black font-black uppercase tracking-widest text-xs group/link hover:text-brand-orange transition-colors"
              >
                {t('home.news1.cta')}
                <ArrowRight className="h-4 w-4 group-hover/link:translate-x-2 transition-transform" />
              </button>
            </div>

            {/* News Item 2 */}
            <div className="group flex flex-col bg-gray-50 border border-gray-100 p-8 hover:bg-white hover:border-brand-orange hover:shadow-2xl transition-all duration-500 rounded-sm relative overflow-hidden text-black">
              <div className="text-brand-orange font-bold text-xs tracking-widest mb-4">{t('home.news2.date')}</div>
              <h3 className="text-xl font-black text-gray-900 mb-4 group-hover:text-brand-orange transition-colors">{t('home.news2.title')}</h3>
              <p className="text-gray-600 mb-8 flex-1 leading-relaxed">{t('home.news2.desc')}</p>
              <button
                onClick={() => {
                  const message = "Hi! I'd like to pre-order parts from the upcoming shipment.";
                  window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
                }}
                className="inline-flex items-center gap-2 text-black font-black uppercase tracking-widest text-xs group/link hover:text-brand-orange transition-colors"
              >
                {t('home.news2.cta')}
                <ArrowRight className="h-4 w-4 group-hover/link:translate-x-2 transition-transform" />
              </button>
            </div>

            {/* News Item 3 */}
            <div className="group flex flex-col bg-gray-50 border border-gray-100 p-8 hover:bg-white hover:border-brand-orange hover:shadow-2xl transition-all duration-500 rounded-sm relative overflow-hidden text-black">
              <div className="text-brand-orange font-bold text-xs tracking-widest mb-4">{t('home.news3.date')}</div>
              <h3 className="text-xl font-black text-gray-900 mb-4 group-hover:text-brand-orange transition-colors">{t('home.news3.title')}</h3>
              <p className="text-gray-600 mb-8 flex-1 leading-relaxed">{t('home.news3.desc')}</p>
              <Link to="/contact" className="inline-flex items-center gap-2 text-black font-black uppercase tracking-widest text-xs group/link hover:text-brand-orange transition-colors">
                {t('home.news3.cta')}
                <ArrowRight className="h-4 w-4 group-hover/link:translate-x-2 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="py-8 bg-white">
        <div className="w-full h-px bg-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent w-1/3 animate-slide-line"></div>
        </div>
      </div>

      {/* Stats / Trust Strip */}
      <section className="py-16 md:py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 text-center">
            <div>
              <div className="font-display text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-2">{t('home.stat1.value')}</div>
              <div className="text-gray-500 font-semibold uppercase tracking-widest text-sm">{t('home.stat1.label')}</div>
            </div>
            <div>
              <div className="font-display text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-2">{t('home.stat2.value')}</div>
              <div className="text-gray-500 font-semibold uppercase tracking-widest text-sm">{t('home.stat2.label')}</div>
            </div>
            <div>
              <div className="font-display text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-2">{t('home.stat3.value')}</div>
              <div className="text-gray-500 font-semibold uppercase tracking-widest text-sm">{t('home.stat3.label')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="py-8 bg-white">
        <div className="w-full h-px bg-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent w-1/3 animate-slide-line"></div>
        </div>
      </div>

      {/* Featured Automotive */}
      < section className="py-32 px-6 text-gray-900 bg-gray-50 geometric-bg border-y border-gray-100" >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-20">
            <div className="w-24 md:w-48 h-1 bg-brand-orange mx-auto mb-6 md:mb-8"></div>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-4 md:6 tracking-wider leading-tight text-gray-900">
              {t('home.featuredCollection')}
            </h2>
            <div className="w-24 md:w-48 h-1 bg-brand-orange mx-auto mt-6 md:mt-8"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              [...Array(3)].map((_, index) => (
                <div key={index} className="border-2 border-brand-orange p-6 animate-pulse">
                  <div className="h-64 bg-white mb-6"></div>
                  <div className="space-y-3">
                    <div className="h-6 bg-white w-3/4"></div>
                    <div className="h-4 bg-white w-1/2"></div>
                  </div>
                </div>
              ))
            ) : hasError ? (
              <div className="col-span-full text-center py-20">
                <p className="text-gray-600 text-xl">
                  {t('home.loadingError')}
                </p>
              </div>
            ) : featuredVehicles.length > 0 ? (
              featuredVehicles.map((vehicle, index) => (
                <div
                  key={vehicle.id}
                  className="group p-8 card-hover bg-white transition-all duration-300 border-4 border-transparent hover:border-gray-200 diagonal-cut flex flex-col"
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  <div className="relative overflow-hidden mb-6">
                    <img
                      src={getImageUrl(vehicle.primary_image)}
                      alt={vehicle.model}
                      className="w-full h-48 md:h-64 object-contain group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4">
                      <div className="bg-brand-orange text-white px-4 py-2 text-sm font-black group-hover:bg-white group-hover:text-black transition-all duration-300 font-heading tracking-wider diagonal-cut">
                        {vehicle.style}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col flex-1 space-y-4">
                    <div className="flex-1">
                      <h3 className="text-3xl font-black mb-3 font-heading tracking-wide text-gray-900">
                        {vehicle.model}
                      </h3>
                      <div className="flex items-center gap-3 text-gray-600 group-hover:text-gray-600 mb-4">
                        <span className="font-bold text-lg">{vehicle.brand}</span>
                        <span>•</span>
                        <span className="font-semibold">{vehicle.year}</span>
                      </div>
                      <p className="text-gray-600 group-hover:text-gray-600 text-base leading-relaxed line-clamp-2 font-medium">
                        {vehicle.description}
                      </p>
                    </div>

                    <Link
                      to={`/vehicle/${vehicle.id}`}
                      className="btn-primary w-full text-center block hover:scale-105 transition-all duration-300 diagonal-cut"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <p className="text-gray-600 text-xl">{t('home.comingSoon')}</p>
              </div>
            )}
          </div>

          <div className="text-center mt-16">
            <Link
              to="/inventory"
              className="bg-brand-orange text-white font-black px-12 py-5 text-xl hover:bg-white hover:text-black border-4 border-brand-orange hover:scale-105 transition-all duration-300 inline-flex items-center gap-4 font-heading tracking-widest diagonal-cut"
            >
              <span>{t('home.viewFullCollection')}</span>
              <ArrowRight className="h-6 w-6" />
            </Link>
          </div>
        </div>
      </section >

      {/* Section Separator */}
      < div className="py-8 bg-white" >
        <div className="w-full h-px bg-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent w-1/3 animate-slide-line"></div>
        </div>
      </div>

      {/* Featured Accessories */}
      <section className="py-32 px-6 text-gray-900 bg-white geometric-bg">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-20">
            <div className="w-24 md:w-48 h-1 bg-brand-orange mx-auto mb-6 md:mb-8"></div>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-4 md:mb-6 tracking-wider leading-tight text-gray-900">
              {t('home.premiumAccessories')}
            </h2>
            <div className="w-24 md:w-48 h-1 bg-brand-orange mx-auto mt-6 md:mt-8"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              [...Array(3)].map((_, index) => (
                <div key={index} className="border-2 border-brand-orange p-6 animate-pulse">
                  <div className="h-64 bg-white mb-6"></div>
                  <div className="space-y-3">
                    <div className="h-6 bg-white w-3/4"></div>
                    <div className="h-4 bg-white w-1/2"></div>
                  </div>
                </div>
              ))
            ) : hasError ? (
              <div className="col-span-full text-center py-20">
                <p className="text-gray-600 text-xl">
                  {t('home.loadingAccessoriesError')}
                </p>
              </div>
            ) : featuredAccessories.length > 0 ? (
              featuredAccessories.map((accessory, index) => (
                <div
                  key={accessory.id}
                  className="group p-8 card-hover bg-white transition-all duration-300 border-4 border-transparent hover:border-gray-200 diagonal-cut flex flex-col"
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  <div className="relative overflow-hidden mb-6">
                    <img
                      src={getImageUrl(accessory.primary_image)}
                      alt={accessory.name}
                      className="w-full h-48 md:h-64 object-contain group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4">
                      <div className="bg-brand-orange text-white px-4 py-2 text-sm font-black group-hover:bg-white group-hover:text-black transition-all duration-300 font-heading tracking-wider diagonal-cut">
                        {accessory.category}
                      </div>
                    </div>
                    {!accessory.in_stock && (
                      <div className="absolute top-4 left-4 bg-white text-black px-3 py-1 text-sm font-bold border-2 border-brand-orange">
                        OUT OF STOCK
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col flex-1 space-y-4">
                    <div className="flex-1">
                      <h3 className="text-3xl font-black mb-3 font-heading tracking-wide text-gray-900">
                        {accessory.name}
                      </h3>
                      <div className="flex items-center gap-3 text-gray-600 group-hover:text-gray-600 mb-4">
                        <span className="font-bold text-lg">{accessory.brand}</span>
                        {accessory.price && (
                          <>
                            <span>•</span>
                            <span className="font-semibold text-xl">${accessory.price.toFixed(2)}</span>
                          </>
                        )}
                      </div>
                      <p className="text-gray-600 group-hover:text-gray-600 text-base leading-relaxed line-clamp-2 font-medium">
                        {accessory.description}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedProduct({
                          id: accessory.id,
                          name: accessory.name,
                          type: 'accessory',
                          brand: accessory.brand
                        });
                        setIsModalOpen(true);
                      }}
                      className="btn-primary w-full text-center block hover:scale-105 transition-all duration-300 diagonal-cut"
                    >
                      {t('home.inquireNow')}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <p className="text-gray-600 text-xl">{t('home.loadingAccessories')}</p>
              </div>
            )}
          </div>

          <div className="text-center mt-16">
            <Link
              to="/accessories"
              className="bg-brand-orange text-white font-black px-12 py-5 text-xl hover:bg-white hover:text-black border-4 border-brand-orange hover:scale-105 transition-all duration-300 inline-flex items-center gap-4 font-heading tracking-widest diagonal-cut"
            >
              <span>{t('home.viewAllAccessories')}</span>
              <ArrowRight className="h-6 w-6" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="py-8 bg-white">
        <div className="w-full h-px bg-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent w-1/3 animate-slide-line"></div>
        </div>
      </div>

      {/* Call to Action */}
      <section className="py-32 px-6 text-gray-900 relative overflow-hidden bg-gray-50 geometric-bg border-y border-gray-100">
        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="font-display text-5xl md:text-6xl lg:text-7xl font-black mb-8 tracking-wider text-gray-900">
            {t('home.readyToDrive')}
          </h2>
          <p className="text-xl md:text-3xl mb-12 text-gray-600 leading-relaxed font-bold font-heading">
            {t('home.readySubtitle')}
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link to="/contact" className="bg-brand-orange text-white font-black px-12 py-5 text-xl hover:bg-white hover:text-black border-4 border-brand-orange hover:scale-105 transition-all duration-300 font-heading tracking-widest diagonal-cut">
              {t('home.getStarted')}
            </Link>
            <button
              onClick={() => {
                const message = "Hi! I'm interested in your automotive. Can you help me find the perfect vehicle?";
                window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
              }}
              className="btn-secondary hover:scale-105 transition-all duration-300 diagonal-cut"
            >
              {t('home.whatsappUs')}
            </button>
          </div>
        </div>
      </section>

      {/* Lead Capture Modal */}
      {
        selectedProduct && (
          <LeadCaptureModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            productName={selectedProduct.name}
            productId={selectedProduct.id}
            productType={selectedProduct.type}
            whatsappMessage={`Hi! I'm interested in ${selectedProduct.name} by ${selectedProduct.brand}. Can you provide more information?`}
          />
        )
      }
    </div>

  );
};

export default HomePage;