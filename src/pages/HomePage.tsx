import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { automotiveService, accessoryService, partService, oilService, newsService, type AutomotiveItem, type Accessory, type Part, type Oil, type NewsItem } from '../lib/supabase';
import { getImageUrl } from '../lib/imageUtils';
import SEO from '../components/SEO';
import { openWhatsApp, getProductInquiryMessage } from '../lib/whatsapp';
import LoadingLogo from '../components/LoadingLogo';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';
import VehicleCard from '../components/VehicleCard';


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
          case 'accessories':
            table = 'accessories';
            select = 'id, name, brand';
            break;
          case 'parts':
            table = 'parts';
            select = 'id, name, brand';
            break;
          case 'oils':
            table = 'oils_lubricants';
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

        if (!error && data) {
          const items = data as any[];
          setSuggestions(items.map(item => ({
            id: item.id,
            display: `${item.brand} ${item.model || item.name}`,
            type: searchCategory === 'inventory' ? 'vehicle' : 
                  searchCategory === 'oils' ? 'oil' :
                  searchCategory === 'parts' ? 'part' : 'accessory'
          })));
          setIsDropdownOpen(true);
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
  const [featuredAccessories, setFeaturedAccessories] = useState<Accessory[]>([]);
  const [featuredParts, setFeaturedParts] = useState<Part[]>([]);
  const [featuredOils, setFeaturedOils] = useState<Oil[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  // const [isModalOpen, setIsModalOpen] = useState(false);
  /* 
  const [selectedProduct, setSelectedProduct] = useState<{
    id: string;
    name: string;
    type: 'accessory' | 'vehicle' | 'part';
    brand: string;
  } | null>(null);
  */
  const newsRef = useRef<HTMLElement>(null);

  const scrollToNews = () => {
    newsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };



  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setLoading(true);

        const [vehiclesData, accessoriesData, partsData, oilsData, newsData] = await Promise.all([
          automotiveService.getFeatured(),
          accessoryService.getFeatured(),
          partService.getFeatured(),
          oilService.getFeatured(),
          newsService.getAll()
        ]);

        if (isMounted) {
          setFeaturedVehicles(vehiclesData.slice(0, 3));
          setFeaturedAccessories(accessoriesData.slice(0, 6));
          setFeaturedParts(partsData.slice(0, 6));
          setFeaturedOils(oilsData.slice(0, 6));
          setNews(newsData.slice(0, 3));
          setHasError(false);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        if (isMounted) {
          setHasError(true);
          setLoading(false);
        }
      }
    };

    loadData();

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
      <section className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden">
        {/* Background Image with Slow Zoom */}
        <div className="absolute inset-0">
          <img
            src="/hero-bg.jpg"
            alt="Mantash Motorcycles"
            className="w-full h-full object-cover animate-slow-zoom opacity-90"
          />
          {/* Advanced Overlays for Premium Look */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
          <div className="absolute inset-0 bg-industrial-noise pointer-events-none"></div>
          
          {/* Subtle Scanlines effect for industrial garage feel */}
          <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
               style={{backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 2px, 3px 100%'}}>
          </div>
        </div>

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
            <h1 className="font-heading font-black mb-4 md:mb-8 leading-none">
              <span className="text-white drop-shadow-lg font-heading text-4xl sm:text-5xl md:text-8xl lg:text-9xl font-black tracking-tighter block text-glow">
                {t('home.tagline')}
              </span>
            </h1>
          </div>

          <div className="animate-slide-up delay-300">
            <p className="text-base sm:text-lg md:text-2xl lg:text-3xl mb-6 md:mb-12 text-gray-200 drop-shadow-md font-bold max-w-2xl leading-relaxed tracking-wide font-heading">
              {t('home.subtagline')}
            </p>
          </div>

          <div className="animate-slide-up delay-500 flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-4">
            <div className="flex items-center gap-2 md:gap-3">
              <Link
                to="/inventory"
                className="inline-flex items-center justify-center gap-2 md:gap-4 bg-brand-orange text-white font-black px-6 md:px-12 py-3 md:py-5 text-sm md:text-xl hover:bg-white hover:text-brand-orange hover:scale-105 transition-all duration-300 font-heading tracking-widest diagonal-cut shadow-xl flex-1 md:flex-none"
              >
                <span>{t('home.exploreCta')}</span>
                <ArrowRight className="h-4 w-4 md:h-6 md:w-6" />
              </Link>
              <Link
                to="/booking"
                className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-md border border-white/30 text-white font-black px-4 md:px-8 py-3 md:py-5 text-xs md:text-base hover:bg-white hover:text-brand-orange hover:scale-105 transition-all duration-300 font-heading tracking-widest diagonal-cut-reverse flex-1 md:flex-none"
              >
                <span>{t('nav.bookService')}</span>
              </Link>
            </div>

            <div className="relative flex flex-col flex-1 max-w-2xl gap-3">
              {/* Category Pill Tabs */}
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { value: 'inventory', label: t('nav.inventory') },
                  { value: 'accessories', label: t('nav.accessories') },
                  { value: 'parts', label: t('nav.parts') },
                  { value: 'oils', label: t('nav.oils') },
                ].map(cat => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSearchCategory(cat.value)}
                    className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest transition-all duration-200 border font-heading
                      ${searchCategory === cat.value
                        ? 'bg-brand-orange text-white border-brand-orange shadow-lg shadow-brand-orange/25'
                        : 'bg-white/5 text-white/60 border-white/15 hover:bg-white/10 hover:text-white hover:border-white/30'
                      }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <form
                onSubmit={handleSearch}
                className="flex w-full bg-white/10 backdrop-blur-md border border-white/20 overflow-hidden group focus-within:border-brand-orange transition-all duration-300"
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="absolute left-4 h-5 w-5 text-white/50 group-focus-within:text-brand-orange transition-colors" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => searchQuery.length >= 2 && setIsDropdownOpen(true)}
                    placeholder={t('common.searchPlaceholder')}
                    className="w-full bg-transparent text-white pl-12 pr-4 py-4 md:py-5 outline-none font-heading font-bold placeholder:text-white/30"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-white text-black font-black px-6 md:px-8 hover:bg-brand-orange hover:text-white transition-all duration-300 uppercase tracking-widest text-xs md:text-sm"
                >
                  {t('common.search')}
                </button>
              </form>

              {/* Suggestions Dropdown */}
              {(isDropdownOpen && (suggestions.length > 0 || isLoadingSuggestions)) && (
                <div 
                  className="absolute top-full left-0 right-0 mt-2 bg-black/80 backdrop-blur-xl border border-white/10 rounded-sm overflow-hidden z-50 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200"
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
                        else if (suggestion.type === 'accessory') detailPath = `/accessory/${suggestion.id}`;
                        else if (suggestion.type === 'part') detailPath = `/part/${suggestion.id}`;
                        else if (suggestion.type === 'oil') detailPath = `/oils?search=${encodeURIComponent(suggestion.display)}`;
                        
                        navigate(detailPath);
                        setIsDropdownOpen(false);
                      }}
                        className="w-full text-left px-6 py-4 hover:bg-brand-orange/20 transition-colors border-b border-white/5 last:border-0 group/item flex items-center justify-between"
                      >
                        <div className="flex flex-col">
                          <span className="text-white font-bold text-sm tracking-wide">{suggestion.display}</span>
                          <span className="text-white/40 text-[10px] uppercase tracking-[0.2em] font-black">{suggestion.type}</span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-white/20 group-hover/item:text-brand-orange group-hover/item:translate-x-1 transition-all" />
                      </button>
                    ))
                  )}
                </div>
              )}
              
              {/* Loading State or No Results would go here, but keeping it clean for now */}
            </div>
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
              <h2 className="font-display text-2xl sm:text-3xl md:text-5xl font-black text-gray-900 tracking-tight">
                {t('home.latestUpdates')}
              </h2>
            </div>
            <p className="text-gray-500 font-medium max-w-md md:text-right">
              {t('home.newsSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {news.length > 0 ? (
              news.map((item) => (
                <div key={item.id} className="group flex flex-col bg-white border border-gray-200 hover:border-brand-orange hover:shadow-xl transition-all duration-500 rounded overflow-hidden text-black h-full shadow-sm">
                  {/* Image Container */}
                  <div className="relative h-48 sm:h-56 overflow-hidden bg-gray-50 border-b border-gray-100 flex items-center justify-center">
                    {item.image_url ? (
                      <img
                        src={getImageUrl(item.image_url)}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-brand-orange/5 flex items-center justify-center group-hover:bg-brand-orange/10 transition-colors duration-500 overflow-hidden">
                        <span className="text-brand-orange/20 font-black italic text-6xl tracking-tighter select-none transition-transform duration-700 group-hover:scale-125">M</span>
                      </div>
                    )}
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    {item.date && (
                      <div className="absolute bottom-4 left-6 text-white font-bold text-[9px] tracking-[0.2em] uppercase opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                        {item.date}
                      </div>
                    )}
                  </div>

                  <div className="p-6 md:p-8 flex flex-col flex-1 border-t-4 border-transparent group-hover:border-brand-orange transition-all duration-500">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-brand-orange font-bold italic uppercase tracking-widest text-[10px] md:text-xs">
                        {item.type || 'Update'}
                      </div>
                      {item.date && (
                        <div className="text-gray-400 font-bold text-[10px] uppercase tracking-wider">{item.date}</div>
                      )}
                    </div>
                    
                    <h3 className="text-base md:text-lg lg:text-xl font-black italic uppercase text-gray-900 mb-4 group-hover:text-brand-orange transition-colors leading-[1.1] tracking-tight">
                      {item.title}
                    </h3>
                    
                    {item.description && (
                      <p className="text-gray-500 mb-8 flex-1 leading-relaxed text-xs md:text-sm font-medium opacity-90">
                        {item.description}
                      </p>
                    )}

                    <button
                      onClick={() => {
                        if (item.cta_link?.startsWith('http')) {
                          window.open(item.cta_link, '_blank');
                        } else {
                          const message = `Hi! I'm interested in the news: ${item.title}`;
                          window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
                        }
                      }}
                      className="inline-flex items-center gap-3 text-black font-black italic uppercase tracking-[0.1em] text-[10px] md:text-xs group/link hover:text-brand-orange transition-colors mt-auto"
                    >
                      {item.cta_text || "Learn More"}
                      <ArrowRight className="h-3.5 w-3.5 group-hover/link:translate-x-2 transition-transform" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 bg-gray-50 border border-dashed border-gray-200 rounded-sm">
                <p className="text-gray-500">{t('home.newsSubtitle')}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="py-8 bg-white">
        <div className="w-full h-px bg-gray-100 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-200 to-transparent opacity-50 animate-pulse"></div>
        </div>
      </div>

      {/* Stats / Trust Strip */}
      <section className="py-16 md:py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 text-center">
            <div>
              <div className="font-display text-3xl md:text-5xl font-black text-gray-900 tracking-tight mb-2">{t('home.stat1.value')}</div>
              <div className="text-gray-500 font-semibold uppercase tracking-widest text-[10px] md:text-sm">{t('home.stat1.label')}</div>
            </div>
            <div>
              <div className="font-display text-3xl md:text-5xl font-black text-gray-900 tracking-tight mb-2">{t('home.stat2.value')}</div>
              <div className="text-gray-500 font-semibold uppercase tracking-widest text-[10px] md:text-sm">{t('home.stat2.label')}</div>
            </div>
            <div>
              <div className="font-display text-3xl md:text-5xl font-black text-gray-900 tracking-tight mb-2">{t('home.stat3.value')}</div>
              <div className="text-gray-500 font-semibold uppercase tracking-widest text-[10px] md:text-sm">{t('home.stat3.label')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Automotive */}
      <section className="py-32 px-6 text-gray-900 bg-gray-50 geometric-bg border-y border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-20">
            <div className="w-24 md:w-48 h-1 bg-brand-orange mx-auto mb-6 md:mb-8"></div>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-4 md:mb-6 tracking-wider leading-tight text-gray-900">
              {t('home.featuredCollection')}
            </h2>
          </div>

          <div className="flex overflow-x-auto pb-8 snap-x snap-mandatory gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-8 md:pb-0 -mx-6 px-6 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {loading ? (
              <div className="w-full md:col-span-full py-12 flex justify-center shrink-0">
                <LoadingLogo size="large" />
              </div>
            ) : hasError ? (
              <div className="w-full md:col-span-full text-center py-20 shrink-0">
                <p className="text-gray-600 text-xl">
                  {t('home.loadingError')}
                </p>
              </div>
            ) : featuredVehicles.length > 0 ? (
              featuredVehicles.map((vehicle, index) => (
                <div
                  key={vehicle.id}
                  className="group p-5 md:p-8 card-hover bg-white transition-all duration-300 border-2 md:border-4 border-transparent hover:border-gray-200 diagonal-cut flex flex-col min-w-[75vw] sm:min-w-[300px] md:min-w-0 snap-center shrink-0"
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  <div className="relative overflow-hidden mb-4 md:mb-6">
                    <img
                      src={getImageUrl(vehicle.primary_image)}
                      alt={vehicle.model}
                      className="w-full h-32 sm:h-40 md:h-64 object-contain group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-1 right-1 md:top-4 md:right-4">
                      <div className="bg-brand-orange text-white px-2 py-1 md:px-4 md:py-2 text-[10px] md:text-sm font-black group-hover:bg-white group-hover:text-black transition-all duration-300 font-heading tracking-wider diagonal-cut">
                        {vehicle.year}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col flex-1 space-y-3 md:space-y-4">
                    <div className="flex-1">
                      <h3 className="text-xl md:text-3xl font-black mb-2 md:mb-3 font-heading tracking-wide text-gray-900 line-clamp-1 md:line-clamp-none">
                        {vehicle.model}
                      </h3>
                      <div className="flex items-center gap-3 text-gray-600 group-hover:text-gray-600 mb-2 md:mb-4">
                        <span className="font-bold text-sm md:text-lg">{vehicle.brand}</span>
                      </div>
                      <p className="text-gray-600 group-hover:text-gray-600 text-sm md:text-base leading-relaxed line-clamp-2 font-medium hidden md:block">
                        {vehicle.description || ''}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        const message = getProductInquiryMessage(vehicle.model, vehicle.brand);
                        openWhatsApp(message);
                      }}
                      className="btn-primary w-full text-center block hover:scale-105 transition-all duration-300 diagonal-cut text-sm md:text-base py-2 md:py-3 mt-auto"
                    >
                      {t('home.inquireNow')}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full md:col-span-full text-center py-20 shrink-0">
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
      </section>

      {/* Featured Accessories */}
      <section className="py-32 px-6 text-gray-900 bg-white geometric-bg">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-20">
            <div className="w-24 md:w-48 h-1 bg-brand-orange mx-auto mb-6 md:mb-8"></div>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-4 md:mb-6 tracking-wider leading-tight text-gray-900">
              {t('home.premiumAccessories')}
            </h2>
          </div>

          <div className="flex overflow-x-auto pb-8 snap-x snap-mandatory gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-8 md:pb-0 -mx-6 px-6 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {loading ? (
              <div className="w-full md:col-span-full py-12 flex justify-center shrink-0">
                <LoadingLogo size="large" />
              </div>
            ) : hasError ? (
              <div className="w-full md:col-span-full text-center py-20 shrink-0">
                <p className="text-gray-600 text-xl">
                  {t('home.loadingAccessoriesError')}
                </p>
              </div>
            ) : featuredAccessories.length > 0 ? (
              featuredAccessories.map((accessory, index) => (
                <div
                  key={accessory.id}
                  className="group p-5 md:p-8 card-hover bg-white transition-all duration-300 border-2 md:border-4 border-transparent hover:border-gray-200 diagonal-cut flex flex-col min-w-[75vw] sm:min-w-[300px] md:min-w-0 snap-center shrink-0"
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  <div className="relative overflow-hidden mb-4 md:mb-6">
                    <img
                      src={getImageUrl(accessory.primary_image)}
                      alt={accessory.name}
                      className="w-full h-32 sm:h-40 md:h-64 object-contain group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-1 right-1 md:top-4 md:right-4">
                      <div className="bg-brand-orange text-white px-2 py-1 md:px-4 md:py-2 text-[10px] md:text-sm font-black group-hover:bg-white group-hover:text-black transition-all duration-300 font-heading tracking-wider diagonal-cut">
                        {accessory.category}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col flex-1 space-y-3 md:space-y-4">
                    <div className="flex-1">
                      <h3 className="text-xl md:text-3xl font-black mb-2 md:mb-3 font-heading tracking-wide text-gray-900 line-clamp-1 md:line-clamp-none">
                        {accessory.name}
                      </h3>
                      <div className="flex items-center gap-3 text-gray-600 group-hover:text-gray-600 mb-2 md:mb-4">
                        <span className="font-bold text-sm md:text-lg">{accessory.brand}</span>
                      </div>
                      <p className="text-gray-600 group-hover:text-gray-600 text-sm md:text-base leading-relaxed line-clamp-2 font-medium hidden md:block">
                        {accessory.description || ''}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        const message = getProductInquiryMessage(accessory.name, accessory.brand);
                        openWhatsApp(message);
                      }}
                      className="btn-primary w-full text-center block hover:scale-105 transition-all duration-300 diagonal-cut text-sm md:text-base py-2 md:py-3 mt-auto"
                    >
                      {t('home.inquireNow')}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full md:col-span-full text-center py-20 shrink-0">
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

      {/* Featured Parts */}
      <section className="py-32 px-6 text-gray-900 bg-gray-50 geometric-bg">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-20">
            <div className="w-24 md:w-48 h-1 bg-brand-orange mx-auto mb-6 md:mb-8"></div>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-4 md:mb-6 tracking-wider leading-tight text-gray-900">
              Premium Parts
            </h2>
          </div>

          <div className="flex overflow-x-auto pb-8 snap-x snap-mandatory gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-8 md:pb-0 -mx-6 px-6 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {loading ? (
              <div className="w-full md:col-span-full py-12 flex justify-center shrink-0">
                <LoadingLogo size="large" />
              </div>
            ) : hasError ? (
              <div className="w-full md:col-span-full text-center py-20 shrink-0">
                <p className="text-gray-600 text-xl">
                  Unable to load parts. Please try again later.
                </p>
              </div>
            ) : featuredParts.length > 0 ? (
              featuredParts.map((part, index) => (
                <div
                  key={part.id}
                  className="group p-5 md:p-8 card-hover bg-white transition-all duration-300 border-2 md:border-4 border-transparent hover:border-gray-200 diagonal-cut flex flex-col min-w-[75vw] sm:min-w-[300px] md:min-w-0 snap-center shrink-0"
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  <div className="relative overflow-hidden mb-4 md:mb-6">
                    <img
                      src={getImageUrl(part.primary_image)}
                      alt={part.name}
                      className="w-full h-32 sm:h-40 md:h-64 object-contain group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-1 right-1 md:top-4 md:right-4">
                      <div className="bg-brand-orange text-white px-2 py-1 md:px-4 md:py-2 text-[10px] md:text-sm font-black group-hover:bg-white group-hover:text-black transition-all duration-300 font-heading tracking-wider diagonal-cut">
                        {part.compatibility || part.brand}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col flex-1 space-y-3 md:space-y-4">
                    <div className="flex-1">
                      <h3 className="text-xl md:text-3xl font-black mb-2 md:mb-3 font-heading tracking-wide text-gray-900 line-clamp-1 md:line-clamp-none">
                        {part.name}
                      </h3>
                      <div className="flex items-center gap-3 text-gray-600 group-hover:text-gray-600 mb-2 md:mb-4">
                        <span className="font-bold text-sm md:text-lg">{part.brand}</span>
                      </div>
                      <p className="text-gray-600 group-hover:text-gray-600 text-sm md:text-base leading-relaxed line-clamp-2 font-medium hidden md:block">
                        {part.description || ''}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        const message = getProductInquiryMessage(part.name, part.brand);
                        openWhatsApp(message);
                      }}
                      className="btn-primary w-full text-center block hover:scale-105 transition-all duration-300 diagonal-cut text-sm md:text-base py-2 md:py-3 mt-auto"
                    >
                      {t('home.inquireNow')}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full md:col-span-full text-center py-20 shrink-0">
                <p className="text-gray-600 text-xl">{t('home.comingSoon')}</p>
              </div>
            )}
          </div>

          <div className="text-center mt-16">
            <Link
              to="/parts"
              className="bg-brand-orange text-white font-black px-12 py-5 text-xl hover:bg-white hover:text-black border-4 border-brand-orange hover:scale-105 transition-all duration-300 inline-flex items-center gap-4 font-heading tracking-widest diagonal-cut"
            >
              <span>View All Parts</span>
              <ArrowRight className="h-6 w-6" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Oils */}
      <section className="py-32 px-6 text-gray-900 bg-white geometric-bg">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-20">
            <div className="w-24 md:w-48 h-1 bg-brand-orange mx-auto mb-6 md:mb-8"></div>
            <h2 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-4 md:mb-6 tracking-wider leading-tight text-gray-900">
              Premium Oils & Lubricants
            </h2>
          </div>

          <div className="flex overflow-x-auto pb-8 snap-x snap-mandatory gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-8 md:pb-0 -mx-6 px-6 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {loading ? (
              <div className="w-full md:col-span-full py-12 flex justify-center shrink-0">
                <LoadingLogo size="large" />
              </div>
            ) : hasError ? (
              <div className="w-full md:col-span-full text-center py-20 shrink-0">
                <p className="text-gray-600 text-xl">
                  Unable to load oils. Please try again later.
                </p>
              </div>
            ) : featuredOils.length > 0 ? (
              featuredOils.map((oil, index) => (
                <div
                  key={oil.id}
                  className="group p-5 md:p-8 card-hover bg-white transition-all duration-300 border-2 md:border-4 border-transparent hover:border-gray-200 diagonal-cut flex flex-col min-w-[75vw] sm:min-w-[300px] md:min-w-0 snap-center shrink-0"
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  <div className="relative overflow-hidden mb-4 md:mb-6">
                    <img
                      src={getImageUrl(oil.primary_image)}
                      alt={oil.name}
                      className="w-full h-32 sm:h-40 md:h-64 object-contain group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-1 right-1 md:top-4 md:right-4">
                      <div className="bg-brand-orange text-white px-2 py-1 md:px-4 md:py-2 text-[10px] md:text-sm font-black group-hover:bg-white group-hover:text-black transition-all duration-300 font-heading tracking-wider diagonal-cut">
                        {oil.category || oil.brand}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col flex-1 space-y-3 md:space-y-4">
                    <div className="flex-1">
                      <h3 className="text-xl md:text-3xl font-black mb-2 md:mb-3 font-heading tracking-wide text-gray-900 line-clamp-1 md:line-clamp-none">
                        {oil.name}
                      </h3>
                      <div className="flex items-center gap-3 text-gray-600 group-hover:text-gray-600 mb-2 md:mb-4">
                        <span className="font-bold text-sm md:text-lg">{oil.brand}</span>
                      </div>
                      <p className="text-gray-600 group-hover:text-gray-600 text-sm md:text-base leading-relaxed line-clamp-2 font-medium hidden md:block">
                        {oil.description || ''}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        const message = getProductInquiryMessage(oil.name, oil.brand);
                        openWhatsApp(message);
                      }}
                      className="btn-primary w-full text-center block hover:scale-105 transition-all duration-300 diagonal-cut text-sm md:text-base py-2 md:py-3 mt-auto"
                    >
                      {t('home.inquireNow')}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full md:col-span-full text-center py-20 shrink-0">
                <p className="text-gray-600 text-xl">{t('home.comingSoon')}</p>
              </div>
            )}
          </div>

          <div className="text-center mt-16">
            <Link
              to="/oils"
              className="bg-brand-orange text-white font-black px-12 py-5 text-xl hover:bg-white hover:text-black border-4 border-brand-orange hover:scale-105 transition-all duration-300 inline-flex items-center gap-4 font-heading tracking-widest diagonal-cut"
            >
              <span>View All Oils</span>
              <ArrowRight className="h-6 w-6" />
            </Link>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 md:py-32 px-6 text-gray-900 relative overflow-hidden bg-gray-50 geometric-bg border-y border-gray-100">
        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-6 md:mb-8 tracking-wider text-gray-900 leading-tight">
            {t('home.readyToDrive')}
          </h2>
          <p className="text-lg md:text-3xl mb-8 md:mb-12 text-gray-600 leading-relaxed font-bold font-heading">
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

      {/* Lead Capture Modal removed in favor of direct WhatsApp redirection */}
    </div>
  );
};

export default HomePage;