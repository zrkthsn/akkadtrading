import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, ChevronLeft, ChevronRight, Maximize2, X, RotateCcw } from 'lucide-react';
import SEO from '../components/SEO';
import { useLanguage } from '../contexts/LanguageContext';

// SHEX Color Gallery Data
// Using direct static images from xsmt.com (official SYM China) for the SHEX 25 model
const COLORS = [
  {
    id: 'verdant-green',
    name: 'Verdant Green (苍翠绿)',
    img: 'https://www.xsmt.com/upload/202503/17/202503171150539406.png',
    colorCode: '#2d5a3f',
  },
  {
    id: 'gravel-gray',
    name: 'Gravel Gray (砾石灰)',
    img: 'https://www.xsmt.com/upload/202503/17/202503171150597531.png',
    colorCode: '#7a7a72',
  },
  {
    id: 'smoky-tea-black',
    name: 'Smoky Tea Black (烟茶黑)',
    img: 'https://www.xsmt.com/upload/202503/17/202503171151044562.png',
    colorCode: '#2a2520',
  },
  {
    id: 'crystal-blue',
    name: 'Crystal Blue (映澈蓝)',
    img: 'https://www.xsmt.com/upload/202503/17/202503171151090187.png',
    colorCode: '#2c4a6e',
  },
  {
    id: 'elegant-white',
    name: 'Elegant White (优雅白)',
    img: 'https://www.xsmt.com/upload/202503/17/202503171151136437.png',
    colorCode: '#f0ede8',
  },
];

// Detail highlights slider data – sourced from SHEX product page feature cards
const DETAILS = [
  {
    title: 'Full LED Lighting',
    img: 'https://www.xsmt.com/upload/202503/17/202503171808527175.jpg',
    desc: 'Complete LED lighting system across the entire vehicle for superior visibility and modern aesthetics.',
  },
  {
    title: 'Colorful LCD Instrument',
    img: 'https://www.xsmt.com/upload/202503/17/202503171809525455.jpg',
    desc: 'Vibrant color display dashboard providing crystal-clear metrics at a glance under all conditions.',
  },
  {
    title: '37.5L Underseat Storage',
    img: 'https://www.xsmt.com/upload/202503/17/202503171213449854.jpg',
    desc: 'Same spacious storage capacity as the Di Jue model, fitting helmets, accessories, and daily luggage.',
  },
  {
    title: '720mm Ultra-Long Seat',
    img: 'https://www.xsmt.com/upload/202503/17/202503171548305059.jpg',
    desc: 'Extended flat and comfortable seat for relaxed long-distance rides with excellent ergonomics.',
  },
  {
    title: '251mm Footboard + Cruise Pegs',
    img: 'https://www.xsmt.com/upload/202503/17/202503171229219527.jpg',
    desc: 'Wide 251mm front footboard paired with angled cruise footpegs for maximum riding comfort.',
  },
  {
    title: 'Multi-Function Expansion Rack',
    img: 'https://www.xsmt.com/upload/202503/17/202503171508077820.jpg',
    desc: 'Versatile expandable cargo rack system for additional storage and accessory mounting.',
  },
  {
    title: 'Front Fuel Cap + QC 3.0 Charging',
    img: 'https://www.xsmt.com/upload/202503/17/202503171509214693.jpg',
    desc: 'Front-mounted fuel cap, hanging hook, QC 3.0 fast charging port, and open storage compartment.',
  },
  {
    title: 'Perfect Riding Triangle',
    img: 'https://www.xsmt.com/upload/202503/17/202503171507244851.jpg',
    desc: 'Ergonomically optimized riding position creating the ideal comfort triangle for rider and passenger.',
  },
];

// 360 view simulator images (8 angles from xsmt.com circlr)
const ROTATION_IMAGES = [
  'https://www.xsmt.com/upload/202503/17/202503171158520648.png',
  'https://www.xsmt.com/upload/202503/17/202503171159101742.png',
  'https://www.xsmt.com/upload/202503/17/202503171159563303.png',
  'https://www.xsmt.com/upload/202503/17/202503171202379082.png',
  'https://www.xsmt.com/upload/202503/17/202503171203350176.png',
  'https://www.xsmt.com/upload/202503/17/202503171203453300.png',
  'https://www.xsmt.com/upload/202503/17/202503171204067051.png',
  'https://www.xsmt.com/upload/202503/17/202503171204185644.png',
];

const ShexPage: React.FC = () => {
  const { t, isRtl } = useLanguage();
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dimensions' | 'power' | 'electrical'>('dimensions');

  // Details slider state
  const sliderRef = useRef<HTMLDivElement>(null);

  // 360 rotation simulator state
  const [rotationIndex, setRotationIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const startIndex = useRef(0);

  // Auto rotate state
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAutoPlaying && !isDragging) {
      interval = setInterval(() => {
        setRotationIndex((prev) => (prev + 1) % ROTATION_IMAGES.length);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setIsAutoPlaying(false);
    startX.current = e.clientX;
    startIndex.current = rotationIndex;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = e.clientX - startX.current;
    const step = 40; // Pixels per frame shift
    const indexChange = Math.floor(diff / step);
    let nextIndex = (startIndex.current - indexChange) % ROTATION_IMAGES.length;
    if (nextIndex < 0) nextIndex += ROTATION_IMAGES.length;
    setRotationIndex(nextIndex);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setIsAutoPlaying(false);
    startX.current = e.touches[0].clientX;
    startIndex.current = rotationIndex;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const diff = e.touches[0].clientX - startX.current;
    const step = 30;
    const indexChange = Math.floor(diff / step);
    let nextIndex = (startIndex.current - indexChange) % ROTATION_IMAGES.length;
    if (nextIndex < 0) nextIndex += ROTATION_IMAGES.length;
    setRotationIndex(nextIndex);
  };

  const handleWhatsAppInquiry = (customMsg?: string) => {
    const defaultMsg = `Hi Akkad Trading! I'm interested in the SYM SHEX 125cc scooter ($1,650 base / $1,850 fully registered). Could you please share more details and availability?`;
    const message = customMsg || defaultMsg;
    window.open(`https://wa.me/96176666686?text=${encodeURIComponent(message)}`, '_blank');
  };

  const nextDetail = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  const prevDetail = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const shexSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": "https://akkadtrading.com/shex#product",
        "name": "SYM SHEX 125cc Scooter",
        "brand": {
          "@type": "Brand",
          "name": "SYM (Sanyang Motor)"
        },
        "image": "https://www.xsmt.com/upload/202503/17/202503171808527175.jpg",
        "description": "The SYM SHEX 125 features EnMIS dual spark combustion, Bosch dual-channel ABS, TCS traction control, 37.5L underseat storage, and ceramic-coated cylinders in Lebanon.",
        "category": "Motorcycles & Scooters",
        "offers": {
          "@type": "Offer",
          "url": "https://akkadtrading.com/shex",
          "priceCurrency": "USD",
          "availability": "https://schema.org/InStock",
          "seller": {
            "@type": "MotorcycleDealer",
            "name": "Akkad Trading",
            "telephone": "+96176666686"
          }
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What are the key features of the SYM SHEX 125 in Lebanon?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "The SYM SHEX 125 features an EnMIS dual-spark plug 125cc engine, Bosch dual-channel ABS, Traction Control System (TCS), 37.5L underseat storage, a 720mm seat, 251mm wide footboard, and full LED lighting."
            }
          },
          {
            "@type": "Question",
            "name": "How fuel efficient is the SYM SHEX 125 scooter?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "The SYM SHEX 125 delivers 1.67L/100km fuel economy with EnMIS dual combustion and ceramic cylinder durability."
            }
          },
          {
            "@type": "Question",
            "name": "Where can I buy the SYM SHEX 125 in Tripoli, Lebanon?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "The SYM SHEX 125 is available at Akkad Trading in Mitein Street, Tripoli with official warranty and parts. Contact WhatsApp +961 76 666 686."
            }
          }
        ]
      }
    ]
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <SEO
        title="SYM SHEX 125cc Scooter in Lebanon | Specs, Price & Features | Akkad"
        description="Official SYM SHEX 125cc scooter at Akkad Trading. EnMIS dual spark, ABS+TCS safety, 37.5L underseat storage, 1.67L/100km fuel economy. WhatsApp +961 76 666 686."
        keywords="SYM SHEX 125 Lebanon, SYM scooter Tripoli, buy SYM SHEX Lebanon, SYM SHEX price, SYM motorcycles Tripoli, 125cc scooter Lebanon"
        url="/shex"
        schema={shexSchema}
      />

      {/* Breadcrumbs & Back */}
      <div className="max-w-7xl mx-auto px-6 pt-6">
        <Link
          to="/sym"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-brand-orange font-semibold transition-colors mb-4 group text-xs md:text-sm"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span>{t('inventory.title')}</span>
        </Link>
      </div>

      {/* Hero Visual Showcase */}
      <section className="py-6 md:py-12 px-6 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Gallery View */}
          <div className="space-y-6 flex flex-col justify-center items-center">
            <div 
              className="relative w-full aspect-[4/3] max-w-xl bg-gray-50 rounded-2xl flex items-center justify-center p-4 cursor-pointer group shadow-sm border border-gray-100"
              onClick={() => setIsFullscreen(true)}
            >
              <div className="absolute top-4 left-4 bg-brand-orange text-white px-4 py-1.5 font-heading italic font-extrabold tracking-widest text-xs md:text-sm z-10 skew-x-[-10deg] uppercase shadow-md">
                <span className="block skew-x-[10deg]">SYM SHEX</span>
              </div>
              <img
                src={selectedColor.img}
                alt={`SYM SHEX in ${selectedColor.name}`}
                className="max-h-[85%] object-contain transform group-hover:scale-105 transition-transform duration-700"
              />
              <button className="absolute bottom-4 right-4 bg-black/40 text-white p-2 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="h-5 w-5" />
              </button>
            </div>

            {/* Swatches & Color Name */}
            <div className="text-center space-y-3">
              <span className="text-xs uppercase tracking-widest text-gray-400 font-bold block">
                {t('echs.colors')}
              </span>
              <p className="text-sm font-bold text-gray-700">{selectedColor.name}</p>
              <div className="flex gap-4 justify-center">
                {COLORS.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setSelectedColor(color)}
                    style={{ backgroundColor: color.colorCode }}
                    className={`w-8 h-8 rounded-full border-2 transition-all duration-300 ${
                      selectedColor.id === color.id
                        ? 'ring-2 ring-brand-orange ring-offset-2 border-transparent scale-110 shadow-md'
                        : 'border-gray-300 hover:scale-105'
                    }`}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Model Title & Flow Info */}
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="bg-brand-orange/10 text-brand-orange px-3 py-1 uppercase tracking-widest text-xs font-bold rounded-full">
                Urban Scooter 125cc
              </span>
              <h1 className="font-display text-5xl md:text-7xl font-black text-black tracking-wider leading-none uppercase">
                SYM SHEX
              </h1>
              <p className="font-heading italic font-extrabold text-brand-orange text-lg tracking-widest uppercase">
                {t('echs.slogan')}
              </p>
            </div>

            {/* Price Showcase Card */}
            <div className="bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white p-5 md:p-6 rounded-2xl shadow-xl border border-gray-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/10 rounded-full blur-2xl pointer-events-none" />
              <div>
                <span className="text-[11px] uppercase tracking-widest text-gray-400 font-bold block mb-1">
                  {t('echs.basePrice')}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl md:text-5xl font-extrabold text-white tracking-tight font-display">
                    {t('echs.price')}
                  </span>
                </div>
              </div>

              <div className="sm:border-l sm:border-gray-800 sm:pl-6 w-full sm:w-auto pt-3 sm:pt-0 border-t border-gray-800 sm:border-t-0 flex flex-col items-start sm:items-end">
                <span className="bg-brand-orange/20 text-brand-orange border border-brand-orange/30 text-[10px] md:text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-1 inline-flex items-center gap-1.5 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-pulse" />
                  {t('echs.registeredLabel')}
                </span>
                <span className="text-3xl md:text-4xl font-extrabold text-brand-orange tracking-tight font-display">
                  {t('echs.registeredPrice')}
                </span>
              </div>
            </div>

            <div className="space-y-4 text-gray-600 leading-relaxed text-sm md:text-base font-medium">
              <p>{t('echs.desc1')}</p>
              <p>{t('echs.desc2')}</p>
            </div>

            {/* Quick Specs badges */}
            <div className="grid grid-cols-3 gap-3 border-y border-gray-100 py-6">
              <div className="text-center">
                <p className="text-lg font-black text-black">125 c.c.</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Engine Size</p>
              </div>
              <div className="text-center border-x border-gray-100">
                <p className="text-lg font-black text-black">1.67L/100km</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Fuel Economy</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-black text-black">EnMIS</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Dual Spark</p>
              </div>
            </div>

            {/* WhatsApp CTA Action */}
            <button
              onClick={() => handleWhatsAppInquiry()}
              className="btn-primary w-full flex items-center justify-center gap-3 shadow-lg hover:scale-[1.02] transition-transform duration-300"
            >
              <MessageCircle className="h-5 w-5" />
              <span>INQUIRE VIA WHATSAPP</span>
            </button>
          </div>
        </div>
      </section>

      {/* Feature Content Detail blocks (Visual Highlights matching original content) */}
      <section className="py-16 px-6 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="font-display text-4xl font-bold uppercase tracking-wider text-black">
              {t('echs.features')}
            </h2>
            <div className="w-16 h-1 bg-brand-orange mx-auto mt-3" />
          </div>

          {/* EnMIS Detail Section */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-brand-orange font-bold text-xs uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-brand-orange" />
                EnMIS Dual Spark Plug Engine
              </div>
              <h3 className="font-heading text-2xl font-black uppercase text-black">
                EnMIS Eco Technology
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                The SHEX is powered by the advanced EnMIS dual spark plug engine, achieving an exceptionally low fuel consumption of just 1.67L per 100km. 
                The dual ignition system maximizes thermal combustion efficiency and improves cooling of the cylinder block, delivering superior economy without compromising responsive acceleration.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden flex items-center justify-center">
              <img 
                src="https://www.xsmt.com/upload/202503/17/202503171212415480.jpg" 
                alt="EnMIS dual spark plug engine"
                className="max-h-64 object-contain"
              />
            </div>
          </div>

          {/* Safety & Premium seat detail section */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="bg-white p-6 rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden flex items-center justify-center order-last md:order-first">
              <img 
                src="https://www.xsmt.com/upload/202503/17/202503171212511886.jpg" 
                alt="ABS+TCS dual electronic safety system"
                className="max-h-64 object-contain"
              />
            </div>
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-brand-orange font-bold text-xs uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-brand-orange" />
                Comfort & Safety Integrations
              </div>
              <h3 className="font-heading text-2xl font-black uppercase text-black">
                ABS+TCS Dual Electronic Safety
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                The SHEX features a dual electronic safety system combining ABS (Anti-lock Braking System) and TCS (Traction Control System) for maximum rider confidence. 
                Paired with a spacious 720mm ultra-long flat seat ensuring comfortable long-distance rides, and a wide 251mm front footboard with cruise-style angled footpegs for the ultimate riding experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Details Swiper / Slideshow */}
      <section className="py-16 px-6 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="font-display text-3xl font-bold uppercase tracking-wider text-black">
                DESIGN HIGHLIGHTS
              </h2>
              <p className="text-sm text-gray-400 mt-1 uppercase font-bold tracking-widest">A closer look at functionality</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={prevDetail}
                className="w-10 h-10 border border-gray-200 hover:border-brand-orange hover:text-brand-orange rounded-full flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button 
                onClick={nextDetail}
                className="w-10 h-10 border border-gray-200 hover:border-brand-orange hover:text-brand-orange rounded-full flex items-center justify-center transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Cards slider list */}
          <div 
            ref={sliderRef}
            className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory scroll-smooth"
          >
            {DETAILS.map((detail, idx) => (
              <div 
                key={idx}
                className="flex-shrink-0 w-80 bg-gray-50 border border-gray-100 rounded-2xl overflow-hidden snap-start hover:border-brand-orange/30 hover:shadow-md transition-all duration-300"
              >
                <div className="h-48 overflow-hidden">
                  <img 
                    src={detail.img} 
                    alt={detail.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-750" 
                  />
                </div>
                <div className="p-6 space-y-2">
                  <h4 className="font-heading text-lg font-black uppercase text-black">{detail.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{detail.desc}</p>
                  <button 
                    onClick={() => handleWhatsAppInquiry(`Hi! Can you tell me more details about the ${detail.title} of SHEX?`)}
                    className="text-xs text-brand-orange font-bold uppercase tracking-wider hover:underline pt-2 block"
                  >
                    Ask About This
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 360 Degree View Simulator */}
      <section className="py-16 px-6 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="font-display text-3xl font-bold uppercase tracking-wider text-black">
              {t('echs.view360')}
            </h2>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
              Drag your mouse or swipe to rotate the scooter
            </p>
          </div>

          <div className="relative max-w-xl mx-auto bg-white border border-gray-200 rounded-3xl p-6 shadow-sm overflow-hidden flex flex-col items-center">
            
            {/* Main Interactive Rotation Image */}
            <div 
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleMouseUp}
              className="w-full aspect-square flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
            >
              <img 
                src={ROTATION_IMAGES[rotationIndex]} 
                alt="SYM SHEX 360 degree product view" 
                draggable="false"
                className="max-h-[85%] object-contain select-none"
              />
            </div>

            {/* Rotation indicator/bar */}
            <div className="w-full flex items-center justify-between gap-4 px-4 pt-4 border-t border-gray-100">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Drag to rotate</span>
              <button 
                onClick={() => {
                  setRotationIndex(0);
                  setIsAutoPlaying(true);
                }}
                className="flex items-center gap-1 text-xs text-brand-orange hover:text-brand-orange/80 font-bold uppercase tracking-wider"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset / Autoplay</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications Grid */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="font-display text-4xl font-bold uppercase tracking-wider text-black">
              {t('echs.spec')}
            </h2>
            <div className="w-16 h-1 bg-brand-orange mx-auto mt-3" />
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Dimensions */}
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 space-y-6">
              <h3 className="font-heading text-xl font-black uppercase text-brand-orange tracking-widest pb-3 border-b border-gray-200">
                {t('echs.dimensions')}
              </h3>
              <ul className="space-y-4 text-xs font-semibold">
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Length x Width x Height</span>
                  <span className="text-black text-right">1915 x 690 x 1085 mm</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Wheel Base</span>
                  <span className="text-black">1225 mm</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Suspension (Front/Rear)</span>
                  <span className="text-black text-right">Telescope / Single Shock</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Tires (Front/Rear)</span>
                  <span className="text-black text-right">90/90-12 / 100/90-10</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Brake Type (Front/Rear)</span>
                  <span className="text-black text-right">Disk Ø 226mm / Drum Ø 130mm</span>
                </li>
                <li className="flex justify-between pb-1">
                  <span className="text-gray-400">Fuel Capacity</span>
                  <span className="text-black">6.8 Liters</span>
                </li>
              </ul>
            </div>

            {/* Power System */}
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 space-y-6">
              <h3 className="font-heading text-xl font-black uppercase text-brand-orange tracking-widest pb-3 border-b border-gray-200">
                {t('echs.powerSystem')}
              </h3>
              <ul className="space-y-4 text-xs font-semibold">
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Engine Type</span>
                  <span className="text-black text-right">4-stroke, Single Cylinder</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Displacement</span>
                  <span className="text-black">125 c.c.</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Ignition System</span>
                  <span className="text-black">EnMIS Dual Spark</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Max. Horsepower</span>
                  <span className="text-black text-right">7.1 kW / 7,000 rpm</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Max. Torque</span>
                  <span className="text-black text-right">10.4 Nm / 5,500 rpm</span>
                </li>
                <li className="flex justify-between pb-1">
                  <span className="text-gray-400">Cooling System</span>
                  <span className="text-black">Air Cooled</span>
                </li>
              </ul>
            </div>

            {/* Electrical System */}
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 space-y-6">
              <h3 className="font-heading text-xl font-black uppercase text-brand-orange tracking-widest pb-3 border-b border-gray-200">
                {t('echs.electricSystem')}
              </h3>
              <ul className="space-y-4 text-xs font-semibold">
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Starting System</span>
                  <span className="text-black">Electrical Starter</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Headlight</span>
                  <span className="text-black">Full LED</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Taillight</span>
                  <span className="text-black">Full LED</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">Safety System</span>
                  <span className="text-black">ABS + TCS</span>
                </li>
                <li className="flex justify-between border-b border-gray-200/50 pb-2">
                  <span className="text-gray-400">USB Fast Charging</span>
                  <span className="text-black">QC 3.0 Integrated</span>
                </li>
                <li className="flex justify-between pb-1">
                  <span className="text-gray-400">Instrument Display</span>
                  <span className="text-black">Colorful LCD</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer banner */}
      <section className="py-20 px-6 text-gray-900 bg-gray-50 border-t border-gray-100 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="font-display text-4xl md:text-5xl font-black text-black uppercase">
            EXPERIENCE THE URBAN FLOW
          </h2>
          <p className="text-gray-600 text-base md:text-lg max-w-xl mx-auto">
            Get in touch with Akkad Trading showroom today to arrange a closer look at the SYM SHEX, discuss import options, and get personalized quotes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button 
              onClick={() => handleWhatsAppInquiry()}
              className="btn-primary flex items-center justify-center gap-2"
            >
              <MessageCircle className="h-5 w-5" />
              <span>WhatsApp Chat</span>
            </button>
            <Link 
              to="/contact" 
              className="btn-secondary flex items-center justify-center"
            >
              Visit Showroom
            </Link>
          </div>
        </div>
      </section>

      {/* Fullscreen Photo Modal */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-6 transition-all duration-300"
          onClick={() => setIsFullscreen(false)}
        >
          <button 
            onClick={() => setIsFullscreen(false)}
            className="absolute top-6 right-6 text-white/80 hover:text-white"
          >
            <X className="h-8 w-8" />
          </button>
          <img 
            src={selectedColor.img} 
            alt="SYM SHEX fullscreen zoom" 
            className="max-w-full max-h-[85vh] object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default ShexPage;
