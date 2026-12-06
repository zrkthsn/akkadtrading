import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Maximize2, MessageCircle, X } from 'lucide-react';
import SEO from '../components/SEO';
import { AKKAD_MODELS } from '../data/akkadModels';
import { WHATSAPP_PHONE_NUMBER } from '../lib/whatsapp';

const AkkadModelPage: React.FC = () => {
  const { slug } = useParams();
  const model = AKKAD_MODELS.find(m => m.slug === slug);

  const [imgIdx, setImgIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setImgIdx(0);
    setIsFullscreen(false);
  }, [slug]);

  if (!model) {
    return (
      <div className="min-h-screen pt-32 text-center bg-white text-gray-900">
        <p className="mb-4">Model not found.</p>
        <Link to="/akkad" className="text-red-600 font-bold">Back to Akkad Brand</Link>
      </div>
    );
  }

  const gallery = model.images.length > 0 ? [model.image, ...model.images] : [model.image];
  const shown = gallery[imgIdx] || model.image;

  const handleWhatsAppInquiry = () => {
    const msg = `Hi! I'm interested in the ${model.name} (${model.engine}) from Akkad Trading. Could you share pricing and availability?`;
    window.open(`https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <SEO
        title={`${model.name} (${model.engine}) | Akkad Brand Motorcycles | Akkad Trading`}
        description={`${model.description} Available retail and wholesale from Akkad Trading in Tripoli, Lebanon.`}
        url={`/akkad/${model.slug}`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        <Link
          to="/akkad"
          className="inline-flex items-center gap-1.5 text-gray-500 hover:text-red-600 font-semibold transition-colors text-xs sm:text-sm group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span>All Akkad Models</span>
        </Link>
      </div>

      {/* Hero Showcase */}
      <section className="py-4 sm:py-8 md:py-12 px-4 sm:px-6 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
          {/* Gallery */}
          <div className="space-y-4 flex flex-col items-center">
            <div
              className="relative w-full aspect-[3/4] max-h-[480px] flex items-center justify-center cursor-pointer group bg-transparent"
              onClick={() => setIsFullscreen(true)}
            >
              <div className="absolute top-2 left-2 bg-red-600 text-white px-3 py-1 font-heading font-extrabold tracking-widest text-[10px] sm:text-xs z-10 uppercase">
                {model.badge || 'AKKAD BRAND'}
              </div>
              <img
                src={shown}
                alt={model.name}
                className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
              />
              <button
                type="button"
                aria-label="Zoom image"
                className="absolute bottom-2 right-2 bg-black/50 text-white p-2 rounded-full backdrop-blur-md opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="flex flex-wrap gap-2 justify-center">
                {gallery.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    className={`w-14 aspect-[3/4] overflow-hidden border-2 transition ${
                      i === imgIdx ? 'border-red-600 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & CTA */}
          <div className="space-y-4 sm:space-y-5">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-white">
                  <BadgeCheck className="h-3.5 w-3.5" /> Manufactured by Akkad
                </span>
                <span className="bg-red-50 text-red-600 px-3 py-1 uppercase tracking-widest text-[10px] sm:text-xs font-bold rounded-full">
                  {model.style}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black text-black tracking-tight leading-none uppercase">
                {model.name}
              </h1>

              {model.slogan && (
                <p className="font-heading font-extrabold text-red-600 text-sm sm:text-base md:text-lg tracking-wide uppercase">
                  {model.slogan}
                </p>
              )}
            </div>

            <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{model.description}</p>

            {/* Quick 3-Spec Strip */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 border-y border-gray-100 py-4">
              <div className="text-center px-1">
                <p className="text-xs sm:text-base md:text-lg font-black text-black">{model.engine}</p>
                <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                  Engine
                </p>
              </div>
              <div className="text-center border-x border-gray-100 px-1">
                <p className="text-xs sm:text-base md:text-lg font-black text-black">{model.style}</p>
                <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                  Category
                </p>
              </div>
              <div className="text-center px-1">
                <p className="text-xs sm:text-base md:text-lg font-black text-black">B2C &amp; B2B</p>
                <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                  Availability
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleWhatsAppInquiry}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 sm:py-4 px-6 flex items-center justify-center gap-2.5 text-sm sm:text-base uppercase tracking-wider transition shadow-md shadow-red-600/20"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Inquire via WhatsApp</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3-Column Technical Specifications */}
      <section className="py-10 sm:py-16 px-4 sm:px-6 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tight text-black">
              Technical Specifications
            </h2>
            <div className="w-16 h-1 bg-red-600 mx-auto mt-3" />
          </div>

          <div className="grid lg:grid-cols-3 gap-5 sm:gap-8">
            {model.specs.map(g => (
              <div key={g.title} className="bg-gray-50 border border-gray-100 p-4 sm:p-6 space-y-4">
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
        </div>
      </section>

      {/* Showroom CTA */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 text-gray-900 bg-gray-50 border-t border-gray-100 text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="font-display text-2xl sm:text-4xl font-black text-black uppercase">
            Interested in {model.name}?
          </h2>
          <p className="text-gray-600 text-sm sm:text-base max-w-xl mx-auto">
            Available for retail customers and wholesale sub-dealers across Lebanon from Akkad Trading, Mitein Street, Tripoli.
          </p>
          <div className="grid grid-cols-2 sm:flex sm:justify-center gap-3 pt-2 max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={handleWhatsAppInquiry}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-3 sm:px-8 sm:py-3.5 text-xs sm:text-base inline-flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>WhatsApp Chat</span>
            </button>
            <Link
              to="/distributor"
              className="bg-white border-2 border-gray-900 text-gray-900 hover:border-red-600 hover:text-red-600 font-bold px-5 py-3 sm:px-8 sm:py-3.5 text-xs sm:text-base inline-flex items-center justify-center transition"
            >
              Wholesale Inquiry
            </Link>
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox */}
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
            alt={`${model.name} fullscreen`}
            className="max-w-full max-h-[85vh] object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default AkkadModelPage;
