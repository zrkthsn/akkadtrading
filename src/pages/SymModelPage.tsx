import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import SEO from '../components/SEO';
import { SYM_MODELS, type SymVariant } from '../data/symModels';
import { WHATSAPP_PHONE_NUMBER } from '../lib/whatsapp';

const norm = (s: string) => s.replace(/\s|c\.?c\.?/gi, '').toLowerCase();

function findSpec(variant: SymVariant | undefined, keywords: string[]): string {
  if (!variant) return '';
  for (const g of variant.groups) {
    for (const [label, value] of g.rows) {
      const l = label.toLowerCase();
      if (keywords.some(k => l.includes(k)) && value && value !== '-') {
        return value;
      }
    }
  }
  return '';
}

const SymModelPage: React.FC = () => {
  const { slug } = useParams();
  const model = SYM_MODELS.find(m => m.slug === slug);

  const [variantIdx, setVariantIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 360° interactive viewer state
  const [rotationIndex, setRotationIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const sliderRef = useRef<HTMLDivElement>(null);

  // Reset state when switching models
  useEffect(() => {
    setVariantIdx(0);
    setColorIdx(0);
    setRotationIndex(0);
    setIsAutoPlaying(true);
    setIsFullscreen(false);
  }, [slug]);

  const variant = model?.variants[variantIdx];

  const colors = useMemo(() => {
    if (!model) return [];
    const matched = model.colors.filter(c => variant && norm(c.variant) === norm(variant.label));
    return matched.length ? matched : model.colors;
  }, [model, variant]);

  const rotationImages = model?.rotation360 || [];

  // Auto-rotate 360° showcase
  useEffect(() => {
    if (!isAutoPlaying || isDragging || rotationImages.length <= 1) return;
    const interval = setInterval(() => {
      setRotationIndex(prev => (prev + 1) % rotationImages.length);
    }, 850);
    return () => clearInterval(interval);
  }, [isAutoPlaying, isDragging, rotationImages.length]);

  if (!model) {
    return (
      <div className="min-h-screen pt-32 text-center bg-white text-gray-900">
        <p className="mb-4">Model not found.</p>
        <Link to="/sym" className="text-red-600 font-bold">Back to SYM range</Link>
      </div>
    );
  }

  const shown = colors[colorIdx]?.img || model.image;

  const handleWhatsAppInquiry = (customMessage?: string) => {
    const msg =
      customMessage ||
      `Hi! I'm interested in the SYM ${model.name}${variant?.label ? ` (${variant.label})` : ''} from Akkad Trading. Could you share pricing and availability?`;
    window.open(`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  // Drag / swipe handlers for 360° viewer
  const stepRotation = (deltaX: number) => {
    if (rotationImages.length <= 1) return;
    if (Math.abs(deltaX) > 28) {
      setRotationIndex(prev =>
        deltaX > 0
          ? (prev + 1) % rotationImages.length
          : (prev - 1 + rotationImages.length) % rotationImages.length
      );
      return true;
    }
    return false;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setIsAutoPlaying(false);
    setStartX(e.clientX);
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    if (stepRotation(e.clientX - startX)) setStartX(e.clientX);
  };
  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setIsAutoPlaying(false);
    setStartX(e.touches[0].clientX);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    if (stepRotation(e.touches[0].clientX - startX)) setStartX(e.touches[0].clientX);
  };

  const scrollSlider = (dir: -1 | 1) => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
    }
  };

  // Quick 3-badge highlights from real specs
  const quickDisplacement = findSpec(variant, ['displacement']) || (variant?.label || `${model.engines[0] || ''}cc`);
  const quickPower = findSpec(variant, ['horsepower', 'max. power', 'power']) || findSpec(variant, ['cooling']);
  const quickFuelOrWeight =
    findSpec(variant, ['fuel capacity', 'fuel tank']) ||
    findSpec(variant, ['curb weight', 'weight']) ||
    findSpec(variant, ['transmission']);
  const quickThirdLabel = findSpec(variant, ['fuel capacity', 'fuel tank'])
    ? 'Fuel Tank'
    : findSpec(variant, ['curb weight', 'weight'])
      ? 'Curb Weight'
      : 'Transmission';

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <SEO
        title={`SYM ${model.name} | Official SYM Agent in Lebanon | Akkad Trading`}
        description={`${model.description} Available from Akkad Trading, official SYM agent in Lebanon.`}
        url={`/sym/${model.slug}`}
      />

      {/* Back link */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        <Link
          to="/sym"
          className="inline-flex items-center gap-1.5 text-gray-500 hover:text-red-600 font-semibold transition-colors text-xs sm:text-sm group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span>All SYM Models</span>
        </Link>
      </div>

      {/* Hero Visual Showcase (SHEX-style, white & red, bike first on mobile) */}
      <section className="py-4 sm:py-8 md:py-12 px-4 sm:px-6 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
          {/* Gallery + Color Swatches */}
          <div className="space-y-4 flex flex-col items-center">
            <div
              className="relative w-full h-56 sm:h-80 lg:h-[400px] flex items-center justify-center cursor-pointer group bg-transparent"
              onClick={() => setIsFullscreen(true)}
            >
              <div className="absolute top-2 left-2 bg-red-600 text-white px-3 py-1 font-heading font-extrabold tracking-widest text-[10px] sm:text-xs z-10 uppercase">
                SYM {model.name}
              </div>
              <img
                src={shown}
                alt={`SYM ${model.name}`}
                className="max-h-full max-w-full object-contain mix-blend-multiply transform group-hover:scale-105 transition-transform duration-500"
              />
              <button
                type="button"
                aria-label="Zoom image"
                className="absolute bottom-2 right-2 bg-black/50 text-white p-2 rounded-full backdrop-blur-md opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>

            {colors.length > 1 && (
              <div className="text-center space-y-2">
                <span className="text-[10px] sm:text-xs uppercase tracking-widest text-gray-400 font-bold block">
                  Available Colors ({colors.length})
                </span>
                <div className="flex flex-wrap gap-2.5 justify-center">
                  {colors.map((c, i) => (
                    <button
                      key={`${c.img}-${i}`}
                      type="button"
                      onClick={() => setColorIdx(i)}
                      aria-label={`Color ${i + 1}`}
                      className={`transition-all duration-200 overflow-hidden ${
                        c.swatch
                          ? `w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 p-0.5 ${
                              i === colorIdx
                                ? 'ring-2 ring-red-600 ring-offset-2 border-transparent scale-110'
                                : 'border-gray-300 hover:scale-105'
                            }`
                          : `h-11 w-14 sm:h-12 sm:w-16 border-b-2 ${
                              i === colorIdx ? 'border-red-600 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                            }`
                      }`}
                    >
                      <img
                        src={c.swatch || c.img}
                        alt=""
                        className={`w-full h-full ${c.swatch ? 'object-cover rounded-full' : 'object-contain mix-blend-multiply'}`}
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Model Title, Specs Summary & CTA */}
          <div className="space-y-4 sm:space-y-5">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-white">
                  <BadgeCheck className="h-3.5 w-3.5" /> Official SYM Agent in Lebanon
                </span>
                <span className="bg-red-50 text-red-600 px-3 py-1 uppercase tracking-widest text-[10px] sm:text-xs font-bold rounded-full">
                  {model.style}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black text-black tracking-tight leading-none uppercase">
                SYM {model.name}
              </h1>

              {model.slogan && (
                <p className="font-heading font-extrabold text-red-600 text-sm sm:text-base md:text-lg tracking-wide uppercase">
                  {model.slogan}
                </p>
              )}
            </div>

            {/* Engine variant selector if multiple displacements */}
            {model.variants.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mr-1">Engine:</span>
                {model.variants.map((v, i) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => {
                      setVariantIdx(i);
                      setColorIdx(0);
                    }}
                    className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold border transition ${
                      i === variantIdx
                        ? 'bg-red-600 border-red-600 text-white'
                        : 'border-gray-300 text-gray-700 hover:border-red-600 hover:text-red-600'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2 text-gray-600 leading-relaxed text-sm sm:text-base">
              <p>{model.description}</p>
              {model.overview && model.overview !== model.description && (
                <p className="text-gray-500 text-xs sm:text-sm">{model.overview}</p>
              )}
            </div>

            {/* Quick 3-Spec Strip (like SHEX) */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 border-y border-gray-100 py-4">
              <div className="text-center px-1">
                <p className="text-xs sm:text-base md:text-lg font-black text-black leading-tight">
                  {quickDisplacement || '—'}
                </p>
                <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                  Displacement
                </p>
              </div>
              <div className="text-center border-x border-gray-100 px-1">
                <p className="text-xs sm:text-base md:text-lg font-black text-black leading-tight">
                  {quickPower || '—'}
                </p>
                <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                  Max Power
                </p>
              </div>
              <div className="text-center px-1">
                <p className="text-xs sm:text-base md:text-lg font-black text-black leading-tight">
                  {quickFuelOrWeight || '—'}
                </p>
                <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                  {quickThirdLabel}
                </p>
              </div>
            </div>

            {/* WhatsApp CTA */}
            <button
              type="button"
              onClick={() => handleWhatsAppInquiry()}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 sm:py-4 px-6 flex items-center justify-center gap-2.5 text-sm sm:text-base uppercase tracking-wider transition shadow-md shadow-red-600/20"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Inquire via WhatsApp</span>
            </button>
          </div>
        </div>
      </section>

      {/* Design Highlights Horizontal Slider (SHEX-style) */}
      {model.features.length > 0 && (
        <section className="py-10 sm:py-14 px-4 sm:px-6 bg-white border-t border-gray-100 overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-5 sm:space-y-8">
            <div className="flex justify-between items-end gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-black">
                  Design Highlights
                </h2>
                <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5 uppercase font-bold tracking-widest">
                  A closer look at SYM {model.name}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollSlider(-1)}
                  aria-label="Previous highlight"
                  className="w-9 h-9 sm:w-10 sm:h-10 border border-gray-200 hover:border-red-600 hover:text-red-600 rounded-full flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollSlider(1)}
                  aria-label="Next highlight"
                  className="w-9 h-9 sm:w-10 sm:h-10 border border-gray-200 hover:border-red-600 hover:text-red-600 rounded-full flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div
              ref={sliderRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto pb-3 [&::-webkit-scrollbar]:hidden snap-x snap-mandatory scroll-smooth"
            >
              {model.features.map((feat, idx) => (
                <div
                  key={`${feat.img}-${idx}`}
                  className="flex-shrink-0 w-56 sm:w-72 bg-transparent snap-start group"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-transparent">
                    <img
                      src={feat.img}
                      alt={feat.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="pt-2.5 sm:pt-3 space-y-1">
                    <h4 className="font-heading text-sm sm:text-base font-black uppercase text-black leading-snug">
                      {feat.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        handleWhatsAppInquiry(`Hi! Can you tell me more about the ${feat.title} on the SYM ${model.name}?`)
                      }
                      className="text-[11px] sm:text-xs text-red-600 font-bold uppercase tracking-wider hover:underline block"
                    >
                      Ask About This →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Interactive 360° View Simulator (SHEX-style) */}
      {rotationImages.length > 1 && (
        <section className="py-10 sm:py-16 px-4 sm:px-6 bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto text-center space-y-5 sm:space-y-8">
            <div className="max-w-xl mx-auto space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-black">
                360° View
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-400 font-bold uppercase tracking-widest">
                Drag or swipe to rotate SYM {model.name}
              </p>
            </div>

            <div className="relative max-w-xl mx-auto bg-white border border-gray-200 p-4 sm:p-6 overflow-hidden flex flex-col items-center">
              <div
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleMouseUp}
                className="w-full h-56 sm:h-80 flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
              >
                <img
                  src={rotationImages[rotationIndex % rotationImages.length]}
                  alt={`SYM ${model.name} 360 view`}
                  draggable="false"
                  className="max-h-full max-w-full object-contain mix-blend-multiply select-none"
                />
              </div>

              <div className="w-full flex items-center justify-between gap-4 pt-3 mt-2 border-t border-gray-100">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Angle {(rotationIndex % rotationImages.length) + 1} / {rotationImages.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRotationIndex(0);
                    setIsAutoPlaying(true);
                  }}
                  className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-bold uppercase tracking-wider"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset / Autoplay</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3-Column Technical Specifications Grid (SHEX-style) */}
      <section className="py-10 sm:py-16 px-4 sm:px-6 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tight text-black">
              Technical Specifications
            </h2>
            <div className="w-16 h-1 bg-red-600 mx-auto mt-3" />
          </div>

          {model.variants.length > 1 && (
            <div className="flex flex-wrap justify-center gap-2">
              {model.variants.map((v, i) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => {
                    setVariantIdx(i);
                    setColorIdx(0);
                  }}
                  className={`rounded-full px-5 py-2 text-xs sm:text-sm font-bold border transition ${
                    i === variantIdx
                      ? 'bg-red-600 border-red-600 text-white'
                      : 'border-gray-300 text-gray-600 hover:border-red-600 hover:text-red-600'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-5 sm:gap-8">
            {variant?.groups.map(g => (
              <div key={g.title} className="bg-gray-50 border border-gray-100 p-4 sm:p-6 space-y-4 sm:space-y-5">
                <h3 className="font-heading text-lg sm:text-xl font-black uppercase text-red-600 tracking-wider pb-2.5 border-b border-gray-200">
                  {g.title}
                </h3>
                <ul className="space-y-3 text-xs font-semibold">
                  {g.rows.map(([k, v], i) => (
                    <li
                      key={`${k}-${i}`}
                      className="flex justify-between gap-4 border-b border-gray-200/60 pb-2 last:border-0 last:pb-0"
                    >
                      <span className="text-gray-500">{k}</span>
                      <span className="text-black text-right">{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="text-center text-[11px] sm:text-xs text-gray-400">
            Specifications vary by country and may change without notice. Contact Akkad Trading to confirm details for Lebanon.
          </p>
        </div>
      </section>

      {/* Bottom Showroom CTA Banner */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 text-gray-900 bg-gray-50 border-t border-gray-100 text-center">
        <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
          <h2 className="font-display text-2xl sm:text-4xl font-black text-black uppercase">
            Interested in SYM {model.name}?
          </h2>
          <p className="text-gray-600 text-sm sm:text-base max-w-xl mx-auto">
            Visit Akkad Trading on Mitein Street, Tripoli or message us on WhatsApp for pricing, colors in stock, and official SYM support in Lebanon.
          </p>
          <div className="grid grid-cols-2 sm:flex sm:justify-center gap-3 pt-2 max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={() => handleWhatsAppInquiry()}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-3 sm:px-8 sm:py-3.5 text-xs sm:text-base inline-flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>WhatsApp Chat</span>
            </button>
            <Link
              to="/contact"
              className="bg-white border-2 border-gray-900 text-gray-900 hover:border-red-600 hover:text-red-600 font-bold px-5 py-3 sm:px-8 sm:py-3.5 text-xs sm:text-base inline-flex items-center justify-center transition"
            >
              Visit Showroom
            </Link>
          </div>
        </div>
      </section>

      {/* Fullscreen Photo Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setIsFullscreen(false)}
        >
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            aria-label="Close zoom"
            className="absolute top-5 right-5 text-white/80 hover:text-white"
          >
            <X className="h-8 w-8" />
          </button>
          <img
            src={shown}
            alt={`SYM ${model.name} fullscreen`}
            className="max-w-full max-h-[85vh] object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default SymModelPage;
