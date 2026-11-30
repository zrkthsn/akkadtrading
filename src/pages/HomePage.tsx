import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { automotiveService, type AutomotiveItem } from '../lib/supabase';
import { getImageUrl, handleImageError } from '../lib/imageUtils';
import SEO from '../components/SEO';
import { openWhatsApp, getProductInquiryMessage } from '../lib/whatsapp';
import LoadingLogo from '../components/LoadingLogo';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import VehicleCard from '../components/VehicleCard';


const HomePage: React.FC = () => {
  const { t } = useLanguage();

  // Comprehensive JSON-LD Structured Data for Google & AI Knowledge Graph (Gemini, ChatGPT, Perplexity)
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["MotorcycleDealer", "AutoDealer"],
        "@id": "https://akkadtrading.com/#dealer",
        "name": "Akkad Trading",
        "alternateName": ["AKKAD TRADING", "مانطاش للدراجات النارية"],
        "image": "https://akkadtrading.com/hero-bg.jpg",
        "logo": "https://akkadtrading.com/logo.jpg",
        "url": "https://akkadtrading.com/",
        "telephone": "+96176666686",
        "priceRange": "$$ - $$$$",
        "currenciesAccepted": "USD, LBP",
        "paymentAccepted": "Cash, Bank Transfer",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Mitein Street",
          "addressLocality": "Tripoli",
          "addressRegion": "Mount Lebanon",
          "addressCountry": "LB"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 33.8497,
          "longitude": 35.5126
        },
        "areaServed": [
          { "@type": "Country", "name": "Lebanon" },
          { "@type": "Country", "name": "Worldwide" }
        ],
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
          "https://wa.me/96176666686"
        ]
      },
      {
        "@type": "FAQPage",
        "@id": "https://akkadtrading.com/#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Where can I buy premium motorcycles and scooters in Tripoli, Lebanon?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Akkad Trading is a leading showroom located in Mitein Street, Tripoli, Lebanon. We offer an extensive inventory of sportbikes, hyper-naked motorcycles, scooters (including the SYM SHEX 125), Arrow exhaust systems, and Motul lubricants with direct WhatsApp ordering at +961 76 666 686."
            }
          },
          {
            "@type": "Question",
            "name": "أين أجد أفضل معرض دراجات نارية وسكوتر في طرابلس ولبنان؟",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "معرض منتاش للدراجات النارية (Akkad Trading) في شارع الميتين، طرابلس يقدم أكبر تشكيلة من الدراجات النارية الحديثة والمستوردة، سكوتر SYM SHEX 125، عوادم Arrow الإيطالية، وزيوت Motul الأصلية مع خدمة التوصيل لجميع مناطق لبنان والمساعدة في تسجيل النمرة. تواصل معنا مباشرة عبر واتساب: 96176666686+."
            }
          },
          {
            "@type": "Question",
            "name": "How much does the SYM SHEX 125 scooter cost in Lebanon?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "The SYM SHEX 125 scooter is available at Akkad Trading at competitive prices in USD. Contact +961 76 666 686 on WhatsApp for current stock availability, color options, and same-day delivery anywhere in Lebanon."
            }
          },
          {
            "@type": "Question",
            "name": "كم سعر سكوتر SYM SHEX 125 في لبنان؟",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "يتوفر سكوتر SYM SHEX 125 بأفضل سعر نقدي في لبنان لدى معرض منتاش للدراجات النارية في طرابلس مع كفالة وخيارات توصيل فوري لجميع المحافظات اللبنانية. للاستفسار عن السعر والالوان راسلنا عبر واتساب: 96176666686+."
            }
          },
          {
            "@type": "Question",
            "name": "Does Akkad Trading deliver bikes and parts across all regions of Lebanon?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, we offer fast delivery across all Lebanese governorates including Tripoli, Mount Lebanon, Tripoli, Sidon, Tyre, Zahle, Jounieh, Nabatieh, and the Bekaa valley."
            }
          },
          {
            "@type": "Question",
            "name": "Does Akkad Trading export bikes internationally outside Lebanon?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, Akkad Trading provides secure worldwide motorcycle export and international crating logistics to clients across the Middle East, GCC, Africa, Europe, and North America."
            }
          },
          {
            "@type": "Question",
            "name": "Is Akkad Trading an authorized dealer for Arrow Exhausts and Motul in Lebanon?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, Akkad Trading is an official distributor of Italian Arrow Special Parts performance exhaust systems and 100% synthetic Motul 300V and 7100 racing lubricants in Lebanon. Arrow exhausts are currently in stock for BMW S1000RR, Suzuki GSX-R, Honda Africa Twin, Yamaha TMAX, Honda X-ADV, and Yamaha XMAX, with all other motorcycle models available on demand / call to order."
            }
          }
        ]
      }
    ]
  };

  const navigate = useNavigate();
  const [featuredVehicles, setFeaturedVehicles] = useState<AutomotiveItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('inventory');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchQuery.length < 2) {
        setSuggestions([]);
        setIsDropdownOpen(false);
        return;
      }

      setIsLoadingSuggestions(true);
      try {
        let table = '';
        let select = '';
        
        switch (searchCategory) {
          case 'inventory':
            table = 'automotive';
            select = 'id, model, brand';
            break;
          case 'parts':
            table = 'parts';
            select = 'id, name, brand';
            break;
          default:
            table = '';
        }

        if (!table) return;

        const { data, error } = await supabase
          .from(table)
          .select(select)
          .or(`brand.ilike.*${searchQuery}*, ${searchCategory === 'inventory' ? 'model' : 'name'}.ilike.*${searchQuery}*`)
          .limit(6);

        if (!error && data && data.length > 0) {
          const items = data as any[];
          setSuggestions(items.map(item => ({
            id: item.id,
            display: `${item.brand} ${item.model || item.name}`,
            type: searchCategory === 'inventory' ? 'vehicle' : 
                  'part'
          })));
          setIsDropdownOpen(true);
        } else {
          // Local catalog search fallback
          const { FALLBACK_AUTOMOTIVE, FALLBACK_PARTS } = await import('../lib/fallbackData');
          let localItems: Array<{ id: string; brand: string; name?: string; model?: string }> = [];
          if (searchCategory === 'inventory') localItems = FALLBACK_AUTOMOTIVE;
          else if (searchCategory === 'parts') localItems = FALLBACK_PARTS;

          const q = searchQuery.toLowerCase();
          const matches = localItems.filter(i => 
            (i.brand && i.brand.toLowerCase().includes(q)) || 
            (i.name && i.name.toLowerCase().includes(q)) || 
            (i.model && i.model.toLowerCase().includes(q))
          ).slice(0, 6);

          if (matches.length > 0) {
            setSuggestions(matches.map(item => ({
              id: item.id,
              display: `${item.brand} ${item.model || item.name}`,
              type: searchCategory === 'inventory' ? 'vehicle' : 'part'
            })));
            setIsDropdownOpen(true);
          }
        }
      } catch (err) {
        // Silently fail suggestions
      } finally {
        setIsLoadingSuggestions(false);
      }
    };

    const timeoutId = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, searchCategory]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDropdownOpen(false);
    const path = searchCategory === 'inventory' ? '/inventory' : `/${searchCategory}`;
    if (searchQuery.trim()) {
      navigate(`${path}?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate(path);
    }
  };
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const safeFetch = async <T,>(fetcher: () => Promise<T[]>, label: string): Promise<T[]> => {
      try {
        return await fetcher();
      } catch (err) {
        console.warn(`Failed to fetch ${label}:`, err);
        return [];
      }
    };

    const loadData = async () => {
      setLoading(true);

      const [
        featuredVehiclesData, allVehiclesData
      ] = await Promise.all([
        safeFetch(() => automotiveService.getFeatured(), 'featured vehicles'),
        safeFetch(() => automotiveService.getAll(), 'all vehicles')
      ]);

      if (isMounted) {
        const fillTo4 = <T extends { id: string }>(featured: T[], all: T[]): T[] => {
          const combined = [...featured];
          for (const item of all) {
            if (combined.length >= 4) break;
            if (!combined.some(i => i.id === item.id)) {
              combined.push(item);
            }
          }
          return combined.slice(0, 4);
        };

        setFeaturedVehicles(fillTo4(featuredVehiclesData, allVehiclesData));
        setHasError(false);
        setLoading(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="bg-white text-black">
      <SEO
        title="Akkad Trading | Premium Motorcycles in Lebanon & Worldwide Export"
        description="Lebanon's top motorcycle showroom for new & imported bikes (Yamaha, Honda, Ducati, SYM SHEX 125), Arrow exhausts, Motul oils & global shipping. Call +961 76 666 686."
        url="/"
        schema={structuredData}
      />
      {/* Hero Section */}
      <section className="relative min-h-screen min-h-[100svh] flex items-center bg-white text-gray-950 overflow-hidden border-b border-gray-100">
        <div className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-6 pt-20 pb-10 sm:pt-24 sm:pb-14 lg:pt-32 lg:pb-20">
          <div className="grid lg:grid-cols-12 items-center gap-4 sm:gap-6 lg:gap-12">
            {/* Left: Content & Search */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="animate-slide-up">
                <span className="mb-3 sm:mb-5 inline-flex items-center gap-2 rounded-full bg-red-600 px-3.5 py-1.5 sm:px-4 sm:py-2 text-[10px] sm:text-xs md:text-sm font-bold uppercase tracking-wider text-white shadow-md shadow-red-600/20">
                  <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-white animate-pulse" /> Official SYM Agent in Lebanon
                </span>
                <h1 className="font-heading font-black mb-2.5 sm:mb-4 lg:mb-6 leading-[0.95]">
                  <span className="text-gray-950 font-heading text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-black tracking-tight block">
                    {t('home.tagline')}
                  </span>
                </h1>
              </div>

              <div className="animate-slide-up delay-300">
                <p className="text-sm sm:text-lg md:text-xl lg:text-2xl mb-5 sm:mb-7 text-gray-600 font-semibold max-w-xl mx-auto lg:mx-0 leading-snug sm:leading-relaxed font-heading">
                  {t('home.subtagline')}
                </p>
              </div>

              <div className="animate-slide-up delay-500 flex flex-col items-center lg:items-start gap-3.5 sm:gap-5">
                <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 sm:gap-3 w-full max-w-md sm:max-w-2xl">
                  <Link
                    to="/sym"
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-3 rounded-full bg-red-600 text-white font-bold px-4 sm:px-8 py-3 sm:py-4 text-xs sm:text-base hover:bg-red-700 hover:scale-[1.02] transition-all duration-300 font-heading shadow-lg shadow-red-600/25 whitespace-nowrap"
                  >
                    <span>SYM Models</span>
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Link>
                  <Link
                    to="/inventory"
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-white border-2 border-gray-900 text-gray-900 font-bold px-4 sm:px-8 py-3 sm:py-4 text-xs sm:text-base hover:border-red-600 hover:text-red-600 transition-all duration-300 font-heading text-center whitespace-nowrap"
                  >
                    <span>All Brands</span>
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Link>
                </div>

                <div className="relative flex flex-col w-full max-w-md sm:max-w-2xl">
                  {/* Search Input */}
                  <form
                    onSubmit={handleSearch}
                    className="flex w-full rounded-full bg-gray-50 border-2 border-gray-200 overflow-hidden group focus-within:border-red-600 focus-within:bg-white transition-all duration-300 shadow-sm"
                  >
                    <div className="relative flex-1 flex items-center">
                      <Search className="absolute left-4 sm:left-5 h-4 w-4 sm:h-5 sm:w-5 text-gray-400 group-focus-within:text-red-600 transition-colors" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => searchQuery.length >= 2 && setIsDropdownOpen(true)}
                        placeholder={t('common.searchPlaceholder')}
                        className="w-full bg-transparent text-gray-900 pl-10 sm:pl-12 pr-3 py-3 sm:py-4 text-sm sm:text-base outline-none font-heading font-semibold placeholder:text-gray-400"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-red-600 text-white font-bold px-5 sm:px-8 hover:bg-red-700 transition-all duration-300 uppercase tracking-wider text-xs sm:text-sm"
                    >
                      {t('common.search')}
                    </button>
                  </form>

                  {/* Suggestions Dropdown */}
                  {(isDropdownOpen && (suggestions.length > 0 || isLoadingSuggestions)) && (
                    <div 
                      className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl overflow-hidden z-50 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 text-left"
                    >
                      {isLoadingSuggestions ? (
                        <div className="px-6 py-4 flex items-center justify-center">
                          <LoadingLogo size="small" text="Searching..." className="p-0" />
                        </div>
                      ) : (
                        suggestions.map((suggestion) => (
                          <button
                            key={suggestion.id}
                            onClick={() => {
                            let detailPath = '';
                            if (suggestion.type === 'vehicle') detailPath = `/vehicle/${suggestion.id}`;
                            else detailPath = `/inventory`;
                            
                            navigate(detailPath);
                            setIsDropdownOpen(false);
                          }}
                            className="w-full text-left px-6 py-3.5 hover:bg-red-50 transition-colors border-b border-gray-100 last:border-0 group/item flex items-center justify-between"
                          >
                            <div className="flex flex-col">
                              <span className="text-gray-900 font-bold text-sm tracking-wide">{suggestion.display}</span>
                              <span className="text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold">{suggestion.type}</span>
                            </div>
                            <ArrowRight className="h-4 w-4 text-gray-300 group-hover/item:text-red-600 group-hover/item:translate-x-1 transition-all" />
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Akkad Trading Logo Showcase */}
            <div className="lg:col-span-5 order-first lg:order-last flex items-center justify-center">
              <div className="w-full max-w-[180px] sm:max-w-[240px] lg:max-w-lg flex items-center justify-center">
                <img
                  src="/logo.jpg"
                  alt="Akkad Trading — Official SYM Agent in Lebanon"
                  className="w-full h-auto object-contain mix-blend-multiply animate-fade-in"
                />
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Featured Automotive */}
      <section className="py-10 md:py-20 px-3 sm:px-6 text-gray-900 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-7 md:mb-14">
            <div className="w-16 md:w-28 h-1 bg-red-600 mx-auto mb-3 md:mb-5"></div>
            <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight text-gray-900">
              {t('home.featuredCollection')}
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-8">
            {loading ? (
              <div className="w-full col-span-full py-12 flex justify-center">
                <LoadingLogo size="large" />
              </div>
            ) : hasError ? (
              <div className="w-full col-span-full text-center py-20">
                <p className="text-gray-600 text-xl">
                  {t('home.loadingError')}
                </p>
              </div>
            ) : featuredVehicles.length > 0 ? (
              featuredVehicles.map((vehicle, index) => {
                const isSold = vehicle.availability?.toLowerCase() === 'sold' || !!vehicle.sold_at;
                return (
                <div
                  key={vehicle.id}
                  className="group bg-transparent flex flex-col"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <Link to={`/vehicle/${vehicle.id}`} className="block cursor-pointer">
                    <div className="relative overflow-hidden bg-transparent aspect-[3/4] w-full flex items-center justify-center">
                      <img
                        src={getImageUrl(vehicle.primary_image)}
                        alt={vehicle.model}
                        onError={handleImageError}
                        className={`w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ${isSold ? 'opacity-75' : ''}`}
                        loading="lazy"
                      />
                      {isSold && (
                        <div className="absolute inset-0 flex items-center justify-center z-10">
                          <span className="bg-red-600 text-white font-black text-xs md:text-xl px-3 py-1 md:px-6 md:py-2 uppercase tracking-widest rotate-[-15deg] shadow-lg">SOLD</span>
                        </div>
                      )}
                      <div className="absolute top-1.5 right-1.5 md:top-3 md:right-3">
                        <div className="bg-red-600 text-white px-1.5 py-0.5 md:px-2.5 md:py-1 text-[9px] md:text-xs font-bold font-heading tracking-wider">
                          {vehicle.year}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 pb-1.5 md:pt-3 md:pb-2.5">
                      <h3 className="text-xs sm:text-base md:text-xl font-black mb-0.5 font-heading tracking-tight text-gray-900 group-hover:text-red-600 transition-colors line-clamp-1">
                        {vehicle.model}
                      </h3>
                      <div className="text-gray-500 font-semibold text-[11px] sm:text-sm">
                        {vehicle.brand}
                      </div>
                    </div>
                  </Link>

                  <div className="mt-auto pt-1">
                    <button
                      onClick={() => {
                        const message = getProductInquiryMessage(vehicle.model, vehicle.brand);
                        openWhatsApp(message);
                      }}
                      className="w-full bg-red-600 text-white font-bold text-center block hover:bg-red-700 transition-colors duration-200 text-[11px] sm:text-sm py-2 md:py-2.5 font-heading tracking-wide"
                    >
                      {t('home.inquireNow')}
                    </button>
                  </div>
                </div>
              )})
            ) : (
              <div className="w-full col-span-full text-center py-20">
                <p className="text-gray-600 text-xl">{t('home.comingSoon')}</p>
              </div>
            )}
          </div>

          <div className="text-center mt-8 md:mt-14">
            <Link
              to="/inventory"
              className="bg-red-600 text-white font-bold px-6 py-3 md:px-10 md:py-4 text-xs sm:text-sm md:text-base hover:bg-red-700 transition-colors duration-200 inline-flex items-center gap-2 font-heading tracking-wide"
            >
              <span>{t('home.viewFullCollection')}</span>
              <ArrowRight className="h-4 w-4 md:h-5 md:w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-12 md:py-24 px-4 sm:px-6 text-gray-900 relative overflow-hidden bg-gray-50 border-y border-gray-100">
        <div className="relative max-w-3xl mx-auto text-center">
          <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-black mb-3 md:mb-6 tracking-tight text-gray-900 leading-tight">
            {t('home.readyToDrive')}
          </h2>
          <p className="text-sm sm:text-lg md:text-xl mb-6 md:mb-10 text-gray-600 leading-relaxed font-semibold font-heading">
            {t('home.readySubtitle')}
          </p>

          <div className="grid grid-cols-2 sm:flex sm:justify-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto">
            <Link to="/contact" className="bg-red-600 text-white font-bold px-5 py-3 sm:px-9 sm:py-4 text-xs sm:text-base hover:bg-red-700 transition-colors font-heading text-center">
              {t('home.getStarted')}
            </Link>
            <button
              onClick={() => {
                const message = "Hi! I'm interested in your motorcycles. Can you help me find the right bike?";
                window.open(`https://wa.me/96176666686?text=${encodeURIComponent(message)}`, '_blank');
              }}
              className="bg-white border-2 border-gray-900 text-gray-900 font-bold px-5 py-3 sm:px-9 sm:py-4 text-xs sm:text-base hover:border-red-600 hover:text-red-600 transition-colors font-heading text-center"
            >
              {t('home.whatsappUs')}
            </button>
          </div>
        </div>
      </section>

      {/* Lead Capture Modal removed in favor of direct WhatsApp redirection */}
    </div>
  );
};

export default HomePage;