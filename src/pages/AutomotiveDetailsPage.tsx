import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Gauge, ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import { automotiveService, type AutomotiveItem } from '../lib/supabase';
import SEO from '../components/SEO';
import LoadingLogo from '../components/LoadingLogo';

const getBadgeStyle = (badge: string) => {
  const lower = badge.toLowerCase();
  if (lower.includes('limited')) return 'bg-violet-600 text-white';
  if (lower.includes('vintage')) return 'bg-amber-800 text-amber-100';
  return 'bg-amber-500 text-black';
};

const AutomotiveDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const [vehicle, setVehicle] = React.useState<AutomotiveItem | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const touchStartX = React.useRef<number | null>(null);
  const touchEndX = React.useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const deltaX = touchStartX.current - touchEndX.current;
    if (Math.abs(deltaX) > 50) {
      if (deltaX > 0) {
        nextImage();
      } else {
        prevImage();
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };


  React.useEffect(() => {
    const loadVehicle = async () => {
      if (!id) {
        setError('No vehicle ID provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const vehicleData = await automotiveService.getById(id);

        if (!vehicleData) {
          setError('AutomotiveItem not found');
        } else {
          setVehicle(vehicleData);
        }
      } catch (error) {
        console.error('Error loading vehicle details:', error);
        setError('Failed to load automotive details');
      } finally {
        setLoading(false);
      }
    };

    loadVehicle();
  }, [id]);

  const allImages = React.useMemo(() => {
    if (!vehicle) return [];
    const arr: string[] = [];
    if (vehicle.primary_image) arr.push(vehicle.primary_image);
    if (Array.isArray(vehicle.sub_images)) {
      arr.push(...vehicle.sub_images.filter(img => typeof img === 'string' && img.trim() !== ''));
    }
    return arr;
  }, [vehicle]);

  const nextImage = React.useCallback(() => {
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  }, [allImages.length]);

  const prevImage = React.useCallback(() => {
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  }, [allImages.length]);

  const handleKeyPress = React.useCallback((e: KeyboardEvent) => {
    if (!isFullscreen) return;

    if (e.key === 'ArrowRight') {
      nextImage();
    } else if (e.key === 'ArrowLeft') {
      prevImage();
    } else if (e.key === 'Escape') {
      setIsFullscreen(false);
    }
  }, [isFullscreen, nextImage, prevImage]);

  React.useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  React.useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isFullscreen]);

  if (loading) {
    return (
      <div className="bg-white text-gray-900 min-h-screen pt-20 flex items-center justify-center">
        <LoadingLogo size="large" text="Loading details..." />
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="bg-white text-gray-900 min-h-screen pt-20 flex items-center justify-center">
        <div className="max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="border border-gray-200 bg-white p-12 shadow-sm rounded-sm">
            <h1 className="text-4xl font-bold mb-6 text-gray-900">Automotive Not Found</h1>
            <p className="text-gray-600 mb-8 text-lg">{error || 'The requested automotive could not be found.'}</p>
            <Link
              to="/inventory"
              className="btn-primary inline-flex items-center gap-3 hover:scale-105 transition-all duration-300"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Inventory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const productData = vehicle ? {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": `${vehicle.brand} ${vehicle.model} (${vehicle.year})`,
    "image": allImages,
    "description": vehicle.description,
    "brand": {
      "@type": "Brand",
      "name": vehicle.brand
    },
    "offers": {
      "@type": "Offer",
      "url": window.location.href,
      "priceCurrency": "USD",
      "itemCondition": "https://schema.org/UsedCondition",
      "availability": vehicle.availability === 'In Stock' ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
    },
    "additionalProperty": [
      {
        "@type": "PropertyValue",
        "name": "Engine",
        "value": vehicle.engine
      },
      {
        "@type": "PropertyValue",
        "name": "Model Year",
        "value": vehicle.year
      },
      {
        "@type": "PropertyValue",
        "name": "Style",
        "value": vehicle.style
      },
      ...Object.entries(vehicle.specifications || {}).map(([key, value]) => ({
        "@type": "PropertyValue",
        "name": key,
        "value": value
      }))
    ]
  } : null;

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      {productData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productData) }}
        />
      )}
      <SEO
        title={`${vehicle.model} (${vehicle.brand})`}
        description={vehicle.description}
        image={allImages[0] || undefined}
        url={`/inventory/${vehicle.id}`}
        type="article"
      />
      {/* Header */}
      <section className="py-2 md:py-4 px-6 bg-white shrink-0">
        <div className="max-w-7xl mx-auto">
          <Link
            to="/inventory"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-brand-orange font-semibold transition-colors mb-2 md:mb-6 group text-[10px] md:text-sm"
          >
            <ArrowLeft className="h-3 w-3 md:h-4 md:w-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Inventory</span>
          </Link>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Image Gallery */}
            <div className="space-y-6 animate-slide-left">
              <div 
                className="relative overflow-hidden group cursor-pointer rounded-lg bg-gray-100 touch-pan-y" 
                onClick={() => setIsFullscreen(true)}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <div className="absolute top-4 left-4 bg-brand-orange text-white px-4 py-1.5 font-heading italic font-extrabold tracking-widest text-xs md:text-sm z-10 skew-x-[-10deg] uppercase shadow-md">
                  <span className="block skew-x-[10deg]">{vehicle.brand}</span>
                </div>
                {!allImages.length ? (
                  <div className="w-full aspect-[4/3] md:h-[400px] md:aspect-auto flex items-center justify-center bg-gray-100">
                    <img src="/logo.jpg" alt="No image available" className="w-1/2 max-w-[150px] object-contain mix-blend-multiply opacity-50" />
                  </div>
                ) : (
                  <img
                    src={allImages[currentImageIndex]}
                    alt={vehicle.model}
                    className="w-full aspect-[4/3] md:aspect-auto md:h-[400px] object-contain md:object-cover bg-gray-100 transition-all duration-700 hover:scale-105"
                  />
                )}
                
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                {/* Navigation Arrows */}
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/30 text-white backdrop-blur-sm p-2 rounded-full opacity-0 md:group-hover:opacity-100 transition-all duration-300 hover:bg-black/50 hover:scale-110 z-10 shadow-sm hidden md:flex items-center justify-center"
                    >
                      <ChevronLeft className="h-6 w-6" strokeWidth={1.5} />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/30 text-white backdrop-blur-sm p-2 rounded-full opacity-0 md:group-hover:opacity-100 transition-all duration-300 hover:bg-black/50 hover:scale-110 z-10 shadow-sm hidden md:flex items-center justify-center"
                    >
                      <ChevronRight className="h-6 w-6" strokeWidth={1.5} />
                    </button>
                  </>
                )}

                {/* Fullscreen Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFullscreen(true);
                  }}
                  className="absolute top-4 right-4 bg-black/30 text-white backdrop-blur-sm p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-black/50 hover:scale-110 z-10 shadow-sm"
                >
                  <Maximize2 className="h-5 w-5" strokeWidth={1.5} />
                </button>

                {/* Image Counter */}
                <div className="absolute bottom-4 right-4 bg-black/50 text-white backdrop-blur-md px-3 py-1 text-xs font-semibold tracking-wider rounded-full z-10 shadow-sm">
                  {currentImageIndex + 1} / {allImages.length}
                </div>
              </div>

              {/* Thumbnail Gallery */}
              {allImages.length > 1 && (
                <div className="grid grid-cols-5 gap-3">
                  {allImages.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`relative overflow-hidden transition-all duration-300 bg-gray-50 flex items-center justify-center rounded-md ${currentImageIndex === index
                        ? 'ring-2 ring-gray-900 shadow-md scale-[1.02] z-10'
                        : 'opacity-60 hover:opacity-100 hover:scale-100'
                        }`}
                    >
                      <img
                        src={image}
                        alt={`${vehicle.model} view ${index + 1}`}
                        className="w-full h-20 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* CTA under images – mobile only */}
              <div className="block md:hidden mt-4">
                <button
                  onClick={() => {
                    const currentUrl = window.location.href;
                    const message = `Hi! I'm interested in the ${vehicle.model} (${vehicle.brand} ${vehicle.year}). Could you please provide me with more details about this automotive, including pricing and availability?\n\nYou can view the vehicle here: ${currentUrl}`;
                    window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
                  }}
                  className="btn-primary w-full text-base py-3.5 hover:scale-105 transition-all duration-300"
                >
                  💬 WhatsApp for Details & Pricing
                </button>

              </div>
            </div>

            {/* Bike Info */}
            <div className="space-y-3 md:space-y-4 animate-slide-right">
              <div>
                <h1 className="font-display text-base md:text-2xl lg:text-3xl font-bold mb-1 leading-tight text-gray-900">
                  {vehicle.model}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-gray-500 mb-3 text-xs md:text-sm">
                  <span className="font-semibold text-sm md:text-base text-gray-900">{vehicle.brand}</span>
                  <span>•</span>
                  <span>{vehicle.year}</span>
                  <span>•</span>
                  <span className="bg-brand-orange/10 text-brand-orange px-1.5 py-0.5 uppercase tracking-wider text-[10px] font-bold rounded-sm border border-brand-orange/20">
                    {vehicle.style}
                  </span>
                  {vehicle.badge && (
                    <span className={`px-2 py-0.5 uppercase tracking-wider text-[10px] font-extrabold rounded-sm italic ${getBadgeStyle(vehicle.badge)}`}>
                      ✦ {vehicle.badge}
                    </span>
                  )}
                </div>
                <p className="text-gray-600 text-xs md:text-sm leading-snug whitespace-pre-line">
                  {vehicle.description}
                </p>
                {vehicle.show_price && vehicle.price > 0 && (
                  <div className="mt-3 md:mt-4">
                    <div className="text-2xl md:text-3xl font-black italic text-brand-orange">
                      ${vehicle.price.toLocaleString()}
                    </div>
                  </div>
                )}
              </div>

              {/* Desktop CTA – WhatsApp for Pricing */}
              <div className="hidden md:block">
                <button
                  onClick={() => {
                    const currentUrl = window.location.href;
                    const message = vehicle.show_price && vehicle.price > 0
                      ? `Hi! I'm interested in the ${vehicle.model} (${vehicle.brand} ${vehicle.year}) listed for $${vehicle.price.toLocaleString()}. Could you please confirm its availability and provide more details?\n\nYou can view the vehicle here: ${currentUrl}`
                      : `Hi! I'm interested in the ${vehicle.model} (${vehicle.brand} ${vehicle.year}). Could you please provide me with more details about this automotive, including pricing and availability?\n\nYou can view the vehicle here: ${currentUrl}`;
                    window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
                  }}
                  className="btn-primary w-full text-lg py-4 hover:scale-105 transition-all duration-300 diagonal-cut"
                >
                  💬 {vehicle.show_price && vehicle.price > 0 ? 'WhatsApp for Availability & Details' : 'WhatsApp for Details & Pricing'}
                </button>
              </div>

              {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="border border-gray-200 bg-gray-50 rounded-sm p-2 md:p-3 text-center group hover:bg-white hover:border-brand-orange hover:shadow-sm transition-all duration-300">
                    <Gauge className="h-4 w-4 md:h-5 md:w-5 mx-auto mb-1 text-gray-400 group-hover:text-brand-orange group-hover:scale-110 transition-transform" />
                    <div className="text-sm md:text-base font-bold mb-0 text-gray-900">{vehicle.engine}</div>
                    <div className="text-gray-500 text-[10px] uppercase tracking-widest mt-0.5">Engine</div>
                  </div>

                  <div className="border border-gray-200 bg-gray-50 rounded-sm p-2 md:p-3 text-center group hover:bg-white hover:border-brand-orange hover:shadow-sm transition-all duration-300">
                    <Calendar className="h-4 w-4 md:h-5 md:w-5 mx-auto mb-1 text-gray-400 group-hover:text-brand-orange group-hover:scale-110 transition-transform" />
                    <div className="text-sm md:text-base font-bold mb-0 text-gray-900">{vehicle.year}</div>
                    <div className="text-gray-500 text-[10px] uppercase tracking-widest mt-0.5">Model Year</div>
                  </div>

                  {vehicle.mileage > 0 && (
                    <div className="border border-gray-200 bg-gray-50 rounded-sm p-2 md:p-3 text-center group hover:bg-white hover:border-brand-orange hover:shadow-sm transition-all duration-300">
                      <Gauge className="h-4 w-4 md:h-5 md:w-5 mx-auto mb-1 text-gray-400 group-hover:text-brand-orange group-hover:scale-110 transition-transform" />
                      <div className="text-sm md:text-base font-bold mb-0 text-gray-900">{vehicle.mileage.toLocaleString()} km</div>
                      <div className="text-gray-500 text-[10px] uppercase tracking-widest mt-0.5">Mileage</div>
                    </div>
                  )}

                  {vehicle.transmission && (
                    <div className="border border-gray-200 bg-gray-50 rounded-sm p-2 md:p-3 text-center group hover:bg-white hover:border-brand-orange hover:shadow-sm transition-all duration-300">
                      <Gauge className="h-4 w-4 md:h-5 md:w-5 mx-auto mb-1 text-gray-400 group-hover:text-brand-orange group-hover:scale-110 transition-transform" />
                      <div className="text-sm md:text-base font-bold mb-0 text-gray-900">{vehicle.transmission}</div>
                      <div className="text-gray-500 text-[10px] uppercase tracking-widest mt-0.5">Transmission</div>
                    </div>
                  )}

                  {vehicle.color && (
                    <div className="border border-gray-200 bg-gray-50 rounded-sm p-2 md:p-3 text-center group hover:bg-white hover:border-brand-orange hover:shadow-sm transition-all duration-300">
                      <div className="w-4 h-4 md:w-5 md:h-5 mx-auto mb-1 rounded-full border border-gray-300 bg-gray-200 group-hover:scale-110 transition-transform" />
                      <div className="text-sm md:text-base font-bold mb-0 text-gray-900">{vehicle.color}</div>
                      <div className="text-gray-500 text-[10px] uppercase tracking-widest mt-0.5">Color</div>
                    </div>
                  )}
                </div>

              {/* Status & Availability */}
              <div className="border border-gray-200 bg-gray-50 rounded-sm p-3 md:p-4 mt-3">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <h3 className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-0.5">Availability</h3>
                    <p className="text-green-600 font-bold text-xs md:text-sm">{vehicle.availability}</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Description Details Table */}
      {vehicle.description && (() => {
        // Smart parser: turn description text into structured table rows
        const lines = vehicle.description.split('\n').map(l => l.trim()).filter(Boolean);

        type TableRow =
          | { type: 'kv'; key: string; value: string }
          | { type: 'bullet'; text: string }
          | { type: 'prose'; text: string };

        const rows: TableRow[] = lines.map(line => {
          // Key: Value pattern
          const kvMatch = line.match(/^([^:\n]{1,60}):\s*(.+)$/);
          if (kvMatch) return { type: 'kv', key: kvMatch[1].trim(), value: kvMatch[2].trim() };
          // Bullet point pattern
          const bulletMatch = line.match(/^[-•*]\s*(.+)$/);
          if (bulletMatch) return { type: 'bullet', text: bulletMatch[1].trim() };
          // Plain prose
          return { type: 'prose', text: line };
        });

        const hasKv = rows.some(r => r.type === 'kv');

        return (
          <section className="py-8 md:py-16 px-6 text-gray-900 bg-gray-50 border-y border-gray-100 geometric-bg">
            <div className="max-w-7xl mx-auto">
              {/* Section Header */}
              <div className="flex items-center gap-4 mb-6 md:mb-10">
                <div className="h-px flex-1 bg-gray-200" />
                <h2 className="font-display text-lg md:text-2xl font-bold text-gray-900 uppercase tracking-widest shrink-0 px-2">
                  Details
                </h2>
                <div className="h-px flex-1 bg-gray-200" />
              </div>

              <div className="bg-white border border-gray-200 shadow-sm rounded-sm overflow-hidden">
                {/* Accent bar */}
                <div className="h-1 bg-brand-orange w-full" />

                <div className="overflow-x-auto">
                  <table className="w-full">
                    {hasKv && (
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="text-left px-4 md:px-6 py-3 font-bold text-[10px] md:text-xs text-gray-400 uppercase tracking-widest w-1/3 border-r border-gray-200">
                            Item
                          </th>
                          <th className="text-left px-4 md:px-6 py-3 font-bold text-[10px] md:text-xs text-gray-400 uppercase tracking-widest">
                            Detail
                          </th>
                        </tr>
                      </thead>
                    )}
                    <tbody>
                      {rows.map((row, index) => {
                        const stripe = index % 2 === 0 ? 'bg-white' : 'bg-gray-50/60';
                        if (row.type === 'kv') {
                          return (
                            <tr
                              key={index}
                              className={`border-b border-gray-100 hover:bg-orange-50 transition-colors duration-200 group ${stripe}`}
                            >
                              <td className="px-4 md:px-6 py-3 md:py-4 font-semibold text-xs md:text-sm text-gray-500 border-r border-gray-200 uppercase tracking-wide align-top whitespace-nowrap">
                                <span className="flex items-center gap-2">
                                  <span className="w-1 h-3 bg-brand-orange rounded-full shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                                  {row.key}
                                </span>
                              </td>
                              <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-medium text-gray-900">
                                {row.value}
                              </td>
                            </tr>
                          );
                        }
                        if (row.type === 'bullet') {
                          return (
                            <tr
                              key={index}
                              className={`border-b border-gray-100 hover:bg-orange-50 transition-colors duration-200 ${stripe}`}
                            >
                              <td colSpan={hasKv ? 2 : 1} className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm text-gray-800">
                                <span className="flex items-start gap-3">
                                  <span className="mt-1.5 w-1.5 h-1.5 bg-brand-orange rounded-full shrink-0" />
                                  <span className="font-medium leading-relaxed">{row.text}</span>
                                </span>
                              </td>
                            </tr>
                          );
                        }
                        // prose
                        return (
                          <tr
                            key={index}
                            className={`border-b border-gray-100 ${stripe}`}
                          >
                            <td colSpan={hasKv ? 2 : 1} className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm text-gray-700 leading-relaxed italic">
                              {row.text}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Contact CTA */}
      <section className="py-16 md:py-24 px-6 text-gray-900 relative overflow-hidden bg-white geometric-bg">
        <div className="relative max-w-4xl mx-auto text-center border-t border-gray-200 pt-12 md:pt-16">
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 text-gray-900">
            Ready to Own This Beauty?
          </h2>
          <p className="text-lg md:text-xl lg:text-2xl mb-8 md:mb-12 text-gray-600 max-w-2xl mx-auto">
            Contact our experts to learn more about the {vehicle.model} and arrange a test drive
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              to="/contact"
              className="btn-primary shadow-lg"
            >
              Visit Our Showroom
            </Link>
            <button
              onClick={() => {
                const currentUrl = window.location.href;
                const message = `Hi! I'm very interested in the ${vehicle.model} (${vehicle.brand} ${vehicle.year}). Can we schedule a test drive and discuss pricing?\n\nVehicle details: ${currentUrl}`;
                window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
              }}
              className="btn-secondary transition-all duration-300"
            >
              WhatsApp Now
            </button>
          </div>
        </div>
      </section>

      {/* Fullscreen Image Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center transition-opacity duration-300 touch-none"
          onClick={() => setIsFullscreen(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Top Bar for Controls */}
          <div className="absolute top-0 inset-x-0 p-6 flex justify-between items-center z-50 bg-gradient-to-b from-black/60 to-transparent pointer-events-none">
            {/* Image Counter */}
            <div className="text-white/80 text-sm font-medium tracking-widest uppercase pointer-events-auto">
              {currentImageIndex + 1} / {allImages.length}
            </div>

            {/* Close Button */}
            <button
              onClick={() => setIsFullscreen(false)}
              className="text-white/80 hover:text-white hover:scale-110 transition-all duration-300 p-2 pointer-events-auto"
            >
              <X className="h-6 w-6" strokeWidth={1.5} />
            </button>
          </div>

          {/* Navigation Arrows */}
          {allImages.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-4 md:left-8 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white hover:scale-110 p-4 transition-all duration-300 z-50 hidden md:flex items-center justify-center"
              >
                <ChevronLeft className="h-12 w-12 md:h-16 md:w-16" strokeWidth={1} />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-4 md:right-8 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white hover:scale-110 p-4 transition-all duration-300 z-50 hidden md:flex items-center justify-center"
              >
                <ChevronRight className="h-12 w-12 md:h-16 md:w-16" strokeWidth={1} />
              </button>
            </>
          )}

          {/* Main Image */}
          <img
            src={allImages[currentImageIndex]}
            alt={vehicle.model}
            className="max-h-[85vh] max-w-[90vw] object-contain select-none focus:outline-none"
            onClick={(e) => e.stopPropagation()}
            draggable={false}
          />

          {/* Bottom Bar for Thumbnails & Instructions */}
          <div className="absolute bottom-0 inset-x-0 p-6 pt-12 flex flex-col items-center gap-6 z-50 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none">
            {/* Thumbnail Navigation */}
            {allImages.length > 1 && (
              <div className="flex gap-3 max-w-[90vw] overflow-x-auto pb-2 scrollbar-hide pointer-events-auto" onClick={(e) => e.stopPropagation()}>
                {allImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`relative overflow-hidden flex-shrink-0 transition-all duration-300 rounded-md ${
                      currentImageIndex === index
                        ? 'ring-2 ring-white scale-105 z-10 opacity-100'
                        : 'opacity-40 hover:opacity-100 bg-white/10'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${vehicle.model} thumbnail ${index + 1}`}
                      className="w-16 h-16 md:w-20 md:h-20 object-cover"
                      draggable={false}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Keyboard Instructions */}
            <div className="text-white/40 text-xs tracking-widest uppercase font-medium pointer-events-auto">
              Use ← → keys • ESC to close
            </div>
          </div>
        </div>
      )}
    </div>

  );
};

export default AutomotiveDetailsPage;