import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Gauge, ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import { automotiveService, type AutomotiveItem } from '../lib/supabase';
import SEO from '../components/SEO';
import LeadCaptureModal from '../components/LeadCaptureModal';


const AutomotiveDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const [vehicle, setVehicle] = React.useState<AutomotiveItem | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [modalData, setModalData] = React.useState({
    name: '',
    message: ''
  });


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

  const allImages = vehicle ? [vehicle.primary_image, ...vehicle.sub_images] : [];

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
      <div className="bg-white text-gray-900 min-h-screen pt-20">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 w-48 mb-8 rounded"></div>
            <div className="grid lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <div className="h-96 bg-gray-200 rounded"></div>
                <div className="grid grid-cols-5 gap-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-20 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <div className="h-12 bg-gray-200 w-3/4 rounded"></div>
                <div className="h-6 bg-gray-200 w-1/2 rounded"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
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
    "image": [vehicle.primary_image, ...vehicle.sub_images],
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
        image={vehicle.primary_image}
        url={`/inventory/${vehicle.id}`}
        type="article"
      />
      {/* Header */}
      <section className="py-4 px-6 bg-white shrink-0">
        <div className="max-w-7xl mx-auto">
          <Link
            to="/inventory"
            className="inline-flex items-center gap-2 text-gray-500 hover:text-brand-orange font-semibold transition-colors mb-4 md:mb-6 group text-xs md:text-sm"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Inventory</span>
          </Link>

          <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* Image Gallery */}
            <div className="space-y-6 animate-slide-left">
              <div className="relative border border-gray-200 bg-gray-50 overflow-hidden group cursor-pointer rounded-sm" onClick={() => setIsFullscreen(true)}>
                <img
                  src={allImages[currentImageIndex]}
                  alt={vehicle.model}
                  className="w-full h-48 md:h-[500px] object-contain transition-all duration-500 p-4"
                />

                {/* Navigation Arrows */}
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white text-brand-orange shadow-md p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 rounded-sm"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white text-brand-orange shadow-md p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 rounded-sm"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}

                {/* Fullscreen Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFullscreen(true);
                  }}
                  className="absolute top-4 right-4 bg-white text-brand-orange shadow-md p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 rounded-sm"
                >
                  <Maximize2 className="h-5 w-5" />
                </button>

                {/* Image Counter */}
                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur text-gray-900 shadow-sm px-4 py-2 text-sm font-semibold rounded-sm">
                  {currentImageIndex + 1} / {allImages.length}
                </div>
              </div>

              {/* Thumbnail Gallery */}
              {allImages.length > 1 && (
                <div className="grid grid-cols-5 gap-4">
                  {allImages.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`relative overflow-hidden transition-all duration-300 rounded-sm bg-gray-50 flex items-center justify-center ${currentImageIndex === index
                        ? 'border-2 border-brand-orange shadow-sm scale-105'
                        : 'border border-gray-200 hover:scale-105 opacity-70 hover:opacity-100'
                        }`}
                    >
                      <img
                        src={image}
                        alt={`${vehicle.model} view ${index + 1}`}
                        className="w-full h-20 object-contain p-1"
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
                    setModalData({
                      name: vehicle.model,
                      message: message
                    });
                    setIsModalOpen(true);
                  }}
                  className="btn-primary w-full text-lg py-4 hover:scale-105 transition-all duration-300"
                >
                  💬 WhatsApp for Details & Pricing
                </button>

              </div>
            </div>

            {/* Bike Info */}
            <div className="space-y-3 md:space-y-4 animate-slide-right">
              <div>
                <h1 className="font-display text-xl md:text-3xl lg:text-4xl font-bold mb-2 leading-tight text-gray-900">
                  {vehicle.model}
                </h1>
                <div className="flex items-center gap-2 text-gray-500 mb-4 text-sm md:text-base">
                  <span className="font-semibold text-base md:text-lg text-gray-900">{vehicle.brand}</span>
                  <span>•</span>
                  <span>{vehicle.year}</span>
                  <span>•</span>
                  <span className="bg-brand-orange/10 text-brand-orange px-2 py-1 uppercase tracking-wider text-xs font-bold rounded-sm border border-brand-orange/20">
                    {vehicle.style}
                  </span>
                </div>
                <p className="text-gray-600 text-sm md:text-base leading-snug line-clamp-2 md:line-clamp-3">
                  {vehicle.description}
                </p>
              </div>

              {/* Desktop CTA – WhatsApp for Pricing */}
              <div className="hidden md:block">
                <button
                  onClick={() => {
                    const currentUrl = window.location.href;
                    const message = `Hi! I'm interested in the ${vehicle.model} (${vehicle.brand} ${vehicle.year}). Could you please provide me with more details about this automotive, including pricing and availability?\n\nYou can view the vehicle here: ${currentUrl}`;
                    setModalData({
                      name: vehicle.model,
                      message: message
                    });
                    setIsModalOpen(true);
                  }}
                  className="btn-primary w-full text-xl py-5 hover:scale-105 transition-all duration-300 diagonal-cut"
                >
                  💬 WhatsApp for Details & Pricing
                </button>

              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-3 md:gap-4 mt-6">
                <div className="border border-gray-200 bg-gray-50 rounded-sm p-3 md:p-4 text-center group hover:bg-white hover:border-brand-orange hover:shadow-sm transition-all duration-300">
                  <Gauge className="h-5 w-5 md:h-6 md:w-6 mx-auto mb-1 md:mb-2 text-gray-400 group-hover:text-brand-orange group-hover:scale-110 transition-transform" />
                  <div className="text-base md:text-lg font-bold mb-0 text-gray-900">{vehicle.engine}</div>
                  <div className="text-gray-500 text-[10px] uppercase tracking-widest mt-1">Engine</div>
                </div>

                <div className="border border-gray-200 bg-gray-50 rounded-sm p-3 md:p-4 text-center group hover:bg-white hover:border-brand-orange hover:shadow-sm transition-all duration-300">
                  <Calendar className="h-5 w-5 md:h-6 md:w-6 mx-auto mb-1 md:mb-2 text-gray-400 group-hover:text-brand-orange group-hover:scale-110 transition-transform" />
                  <div className="text-base md:text-lg font-bold mb-0 text-gray-900">{vehicle.year}</div>
                  <div className="text-gray-500 text-[10px] uppercase tracking-widest mt-1">Model Year</div>
                </div>
              </div>

              {/* Status & Warranty */}
              <div className="border border-gray-200 bg-gray-50 rounded-sm p-4 md:p-5 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Availability</h3>
                    <p className="text-green-600 font-bold text-xs md:text-sm">{vehicle.availability}</p>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1">Warranty</h3>
                    <p className="text-gray-900 font-bold text-xs md:text-sm">{vehicle.warranty}</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Specifications & Features Side-by-Side */}
      <section className="py-12 md:py-16 px-6 text-gray-900 bg-gray-50 border-y border-gray-100 geometric-bg">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-12">
            {/* Specifications Column */}
            <div className="md:bg-white md:border md:border-gray-200 md:shadow-sm rounded-sm md:p-8">
              <h2 className="font-display text-xl md:text-2xl font-bold mb-4 md:mb-6 text-gray-900 border-b border-gray-200 md:border-none pb-4 md:pb-0">
                Specifications
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full border-t md:border border-gray-200">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="text-left p-2 md:p-3 font-bold text-[10px] md:text-xs text-gray-500 uppercase tracking-wider border-r border-gray-200">
                        Item
                      </th>
                      <th className="text-left p-2 md:p-3 font-bold text-[10px] md:text-xs text-gray-500 uppercase tracking-wider">
                        Value
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(vehicle.specifications || {}).map(([key, value], index) => (
                      <tr
                        key={key}
                        className={`border-b border-gray-100 hover:bg-orange-50 transition-colors duration-300 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                          }`}
                      >
                        <td className="p-2 md:p-3 font-medium text-xs md:text-sm text-gray-600 border-r border-gray-200">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </td>
                        <td className="p-2 md:p-3 text-xs md:text-sm font-semibold text-gray-900">
                          {value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Features Column */}
            <div className="md:bg-white md:border md:border-gray-200 md:shadow-sm rounded-sm md:p-8">
              <h2 className="font-display text-xl md:text-2xl font-bold mb-4 md:mb-6 text-gray-900 border-b border-gray-200 md:border-none pb-4 md:pb-0">
                Features
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full border-t md:border border-gray-200">
                  <tbody>
                    {(vehicle.features || []).map((feature, index) => (
                      <tr
                        key={index}
                        className={`border-b border-gray-100 hover:bg-orange-50 transition-colors duration-300 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                          }`}
                      >
                        <td className="p-2 md:p-3 flex items-center gap-2 md:gap-3">
                          <span className="w-1.5 h-1.5 bg-brand-orange rounded-full shrink-0"></span>
                          <span className="font-medium text-xs md:text-sm lg:text-base leading-snug text-gray-800">{feature}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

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
                setModalData({
                  name: vehicle.model,
                  message: message
                });
                setIsModalOpen(true);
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
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center group"
          onClick={() => setIsFullscreen(false)}
        >
          {/* Close Button */}
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute top-6 right-6 bg-white text-brand-orange p-4 hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 z-50"
          >
            <X className="h-8 w-8" />
          </button>

          {/* Image Counter */}
          <div className="absolute top-6 left-6 bg-white text-brand-orange px-6 py-3 text-lg font-semibold transition-all duration-300 opacity-0 group-hover:opacity-100 z-50">
            {currentImageIndex + 1} / {allImages.length}
          </div>

          {/* Navigation Arrows */}
          {allImages.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white text-brand-orange p-4 hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 z-50"
              >
                <ChevronLeft className="h-10 w-10" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-white text-brand-orange p-4 hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 z-50"
              >
                <ChevronRight className="h-10 w-10" />
              </button>
            </>
          )}

          {/* Main Image */}
          <img
            src={allImages[currentImageIndex]}
            alt={vehicle.model}
            className="max-h-[90vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Thumbnail Navigation */}
          {allImages.length > 1 && (
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-3 bg-brand-orange/80 p-4 max-w-[90vw] overflow-x-auto transition-all duration-300 opacity-0 group-hover:opacity-100">
              {allImages.map((image, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImageIndex(index);
                  }}
                  className={`flex-shrink-0 transition-all duration-300 ${currentImageIndex === index
                    ? 'border-4 border-white scale-110'
                    : 'border-2 border-white opacity-60 hover:opacity-100 hover:scale-105'
                    }`}
                >
                  <img
                    src={image}
                    alt={`${vehicle.model} thumbnail ${index + 1}`}
                    className="w-20 h-20 object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Keyboard Instructions */}
          <div className="absolute bottom-6 right-6 bg-white/10 text-white px-4 py-2 text-sm backdrop-blur-sm transition-all duration-300 opacity-0 group-hover:opacity-100">
            Use ← → keys or click arrows to navigate • ESC to close
          </div>
        </div>
      )}

      {/* Lead Capture Modal */}
      <LeadCaptureModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productName={modalData.name}
        productId={vehicle.id}
        productType="automotive"
        whatsappMessage={modalData.message}
      />
    </div>

  );
};

export default AutomotiveDetailsPage;