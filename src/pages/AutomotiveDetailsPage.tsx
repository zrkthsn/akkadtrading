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

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const handleKeyPress = React.useCallback((e: KeyboardEvent) => {
    if (!isFullscreen) return;

    if (e.key === 'ArrowRight') {
      nextImage();
    } else if (e.key === 'ArrowLeft') {
      prevImage();
    } else if (e.key === 'Escape') {
      setIsFullscreen(false);
    }
  }, [isFullscreen, allImages.length, nextImage, prevImage]);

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
      <div className="bg-black text-white min-h-screen pt-20">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-800 w-48 mb-8"></div>
            <div className="grid lg:grid-cols-2 gap-16">
              <div className="space-y-6">
                <div className="h-96 bg-gray-800"></div>
                <div className="grid grid-cols-5 gap-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-20 bg-gray-800"></div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <div className="h-12 bg-gray-800 w-3/4"></div>
                <div className="h-6 bg-gray-800 w-1/2"></div>
                <div className="h-32 bg-gray-800"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="bg-black text-white min-h-screen pt-20">
        <div className="max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="border-2 border-white p-12">
            <h1 className="text-4xl font-bold mb-6">AutomotiveItem Not Found</h1>
            <p className="text-gray-400 mb-8 text-lg">{error || 'The requested automotive could not be found.'}</p>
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

  return (
    <div className="bg-black text-white min-h-screen pt-20">
      <SEO
        title={`${vehicle.model} (${vehicle.brand})`}
        description={vehicle.description}
        image={vehicle.primary_image}
        url={`/inventory/${vehicle.id}`}
        type="article"
      />
      {/* Header */}
      <section className="py-4 px-6">
        <div className="max-w-7xl mx-auto">
          <Link
            to="/inventory"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-2 md:mb-4 group text-xs md:text-sm"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Inventory</span>
          </Link>

          <div className="grid lg:grid-cols-2 gap-16">
            {/* Image Gallery */}
            <div className="space-y-6 animate-slide-left">
              <div className="relative border-2 border-white overflow-hidden group cursor-pointer" onClick={() => setIsFullscreen(true)}>
                <img
                  src={allImages[currentImageIndex]}
                  alt={vehicle.model}
                  className="w-full h-48 md:h-[500px] object-contain transition-all duration-500"
                />

                {/* Navigation Arrows */}
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white text-black p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white text-black p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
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
                  className="absolute top-4 right-4 bg-white text-black p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                >
                  <Maximize2 className="h-5 w-5" />
                </button>

                {/* Image Counter */}
                <div className="absolute bottom-4 right-4 bg-white text-black px-4 py-2 text-sm font-semibold">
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
                      className={`relative overflow-hidden transition-all duration-300 ${currentImageIndex === index
                        ? 'border-4 border-white scale-105'
                        : 'border-2 border-white hover:scale-105 opacity-70 hover:opacity-100'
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
                <h1 className="font-display text-xl md:text-3xl lg:text-4xl font-bold mb-1 leading-tight">
                  {vehicle.model}
                </h1>
                <div className="flex items-center gap-2 text-gray-400 mb-2 text-sm md:text-base">
                  <span className="font-semibold text-base md:text-lg text-white">{vehicle.brand}</span>
                  <span>•</span>
                  <span>{vehicle.year}</span>
                  <span>•</span>
                  <span className="bg-white text-black px-1.5 py-0.5 font-semibold text-[10px] md:text-xs">
                    {vehicle.style}
                  </span>
                </div>
                <p className="text-gray-300 text-sm md:text-base leading-snug line-clamp-2 md:line-clamp-3">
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
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <div className="border border-white/20 p-3 md:p-4 text-center group hover:bg-white hover:text-black transition-all duration-300">
                  <Gauge className="h-5 w-5 md:h-6 md:w-6 mx-auto mb-1 md:mb-2 group-hover:scale-110 transition-transform" />
                  <div className="text-base md:text-lg font-bold mb-0">{vehicle.engine}</div>
                  <div className="text-gray-500 group-hover:text-gray-600 text-[10px] uppercase tracking-widest">Engine</div>
                </div>

                <div className="border border-white/20 p-3 md:p-4 text-center group hover:bg-white hover:text-black transition-all duration-300">
                  <Calendar className="h-5 w-5 md:h-6 md:w-6 mx-auto mb-1 md:mb-2 group-hover:scale-110 transition-transform" />
                  <div className="text-base md:text-lg font-bold mb-0">{vehicle.year}</div>
                  <div className="text-gray-500 group-hover:text-gray-600 text-[10px] uppercase tracking-widest">Model Year</div>
                </div>
              </div>

              {/* Status & Warranty */}
              <div className="border border-white/20 p-3 md:p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-0.5">Availability</h3>
                    <p className="text-green-400 font-bold text-xs md:text-sm">{vehicle.availability}</p>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-0.5">Warranty</h3>
                    <p className="text-gray-300 font-bold text-xs md:text-sm">{vehicle.warranty}</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Specifications & Features Side-by-Side */}
      <section className="py-2 md:py-8 px-2 md:px-6 text-white bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 gap-2 md:gap-8">
            {/* Specifications Column */}
            <div className="md:border md:border-white/20 md:p-4">
              <h2 className="font-display text-[10px] sm:text-xs md:text-2xl font-bold mb-2 md:mb-4 text-center uppercase tracking-widest border-b border-white/10 md:border-none pb-2 md:pb-0">
                Specifications
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full border-t md:border border-white/20">
                  <thead>
                    <tr className="border-b border-white/20">
                      <th className="text-left p-1 md:p-3 font-bold text-[8px] md:text-sm border-r border-white/20 bg-white text-black uppercase tracking-widest">
                        Item
                      </th>
                      <th className="text-left p-1 md:p-3 font-bold text-[8px] md:text-sm bg-white text-black uppercase tracking-widest">
                        Val
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(vehicle.specifications || {}).map(([key, value], index) => (
                      <tr
                        key={key}
                        className={`border-b border-white/10 hover:bg-gray-900 transition-all duration-300 ${index % 2 === 0 ? 'bg-black' : 'bg-gray-900/10'
                          }`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <td className="p-1 md:p-2 font-semibold text-[8px] md:text-xs border-r border-white/20">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </td>
                        <td className="p-1 md:p-2 text-[9px] md:text-sm font-bold">
                          {value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Features Column */}
            <div className="md:border md:border-white/20 md:p-4">
              <h2 className="font-display text-[10px] sm:text-xs md:text-2xl font-bold mb-2 md:mb-4 text-center uppercase tracking-widest border-b border-white/10 md:border-none pb-2 md:pb-0">
                Features
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full border-t md:border border-white/20">
                  <tbody>
                    {(vehicle.features || []).map((feature, index) => (
                      <tr
                        key={index}
                        className={`border-b border-white/10 hover:bg-gray-900 transition-all duration-300 ${index % 2 === 0 ? 'bg-black' : 'bg-gray-900/10'
                          }`}
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <td className="p-1 md:p-2 flex items-center gap-1 md:gap-3">
                          <span className="w-1 h-1 bg-white rounded-full shrink-0"></span>
                          <span className="font-medium text-[9px] md:text-xs lg:text-sm leading-tight">{feature}</span>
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
      <section className="py-6 md:py-12 px-6 text-white relative overflow-hidden bg-black">
        <div className="relative max-w-4xl mx-auto text-center border-t border-white/10 pt-6 md:pt-12">
          <h2 className="font-display text-2xl md:text-3xl lg:text-4xl font-bold mb-2 md:mb-4">
            Ready to Own This Beauty?
          </h2>
          <p className="text-sm md:text-base lg:text-lg mb-4 md:mb-8 text-gray-400 max-w-2xl mx-auto">
            Contact our experts to learn more about the {vehicle.model} and arrange a test drive
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="bg-white text-black font-bold px-8 py-3 text-base hover:bg-black hover:text-white border-2 border-white hover:scale-105 transition-all duration-300"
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
              className="px-8 py-3 bg-transparent text-white font-bold border-2 border-white hover:bg-white hover:text-black hover:scale-105 transition-all duration-300"
            >
              WhatsApp Now
            </button>
          </div>
        </div>
      </section>

      {/* Fullscreen Image Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black flex items-center justify-center group"
          onClick={() => setIsFullscreen(false)}
        >
          {/* Close Button */}
          <button
            onClick={() => setIsFullscreen(false)}
            className="absolute top-6 right-6 bg-white text-black p-4 hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 z-50"
          >
            <X className="h-8 w-8" />
          </button>

          {/* Image Counter */}
          <div className="absolute top-6 left-6 bg-white text-black px-6 py-3 text-lg font-semibold transition-all duration-300 opacity-0 group-hover:opacity-100 z-50">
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
                className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white text-black p-4 hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 z-50"
              >
                <ChevronLeft className="h-10 w-10" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-white text-black p-4 hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 z-50"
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
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-3 bg-black/80 p-4 max-w-[90vw] overflow-x-auto transition-all duration-300 opacity-0 group-hover:opacity-100">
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