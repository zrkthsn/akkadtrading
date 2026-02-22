import React, { useState, useMemo } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { automotiveService, type AutomotiveItem } from '../lib/supabase';

const BrandPage: React.FC = () => {
  const { brand } = useParams<{ brand: string }>();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('all');
  const [viewMode, setViewMode] = useState<'single' | 'double'>('double');
  const [vehicles, setVehicles] = useState<AutomotiveItem[]>([]);
  const [styles, setStyles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const resultsRef = React.useRef<HTMLElement>(null);

  const brandName = brand ? decodeURIComponent(brand).toUpperCase() : '';

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const allVehicles = await automotiveService.getAll();
        const brandVehicles = allVehicles.filter(
          vehicle => vehicle.brand.toUpperCase() === brandName
        );
        const stylesData = [...new Set(brandVehicles.map(vehicle => vehicle.style))].sort();

        setVehicles(brandVehicles);
        setStyles(['all', ...stylesData]);
      } catch (error) {
        console.error('Error loading brand inventory:', error);
        setVehicles([]);
        setStyles(['all']);
      } finally {
        setLoading(false);
      }
    };

    if (brandName) {
      loadData();
    }
  }, [brandName]);

  React.useEffect(() => {
    if (searchTerm || selectedStyle !== 'all') {
      const timer = setTimeout(() => {
        resultsRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [searchTerm, selectedStyle]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter(vehicle => {
      const matchesSearch = vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.style.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.engine.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStyle = selectedStyle === 'all' || vehicle.style === selectedStyle;

      return matchesSearch && matchesStyle;
    });
  }, [searchTerm, selectedStyle, vehicles]);

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <section className="py-12 md:py-20 px-6 text-center relative overflow-hidden bg-white geometric-bg">
        <div className="relative max-w-4xl mx-auto">
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold mb-6 animate-slide-up text-gray-900">
            {brandName} Collection
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-6 md:mb-8 animate-slide-up delay-300">
            Explore our premium {brandName} automotive
          </p>
          <div className="flex items-center justify-center gap-4 text-lg text-gray-500 font-semibold animate-slide-up delay-500">
            <span>{vehicles.length} {brandName} Automotive</span>
            {styles.length > 1 && (
              <>
                <span>•</span>
                <span>{styles.length - 1} Styles</span>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="py-8 md:py-12 px-6 text-gray-900 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="border border-gray-200 bg-white shadow-sm p-4 md:p-4 p-3 rounded-sm">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <label className="block text-sm font-semibold mb-2 md:mb-3 text-gray-900">Search</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search automotive..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 focus:border-brand-orange pl-12 pr-4 py-3 md:py-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white transition-all duration-300 rounded-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2 md:mb-3 text-gray-900">Style</label>
                <select
                  value={selectedStyle}
                  onChange={(e) => setSelectedStyle(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 pl-4 pr-12 py-3 md:py-4 text-gray-900 focus:outline-none focus:bg-white transition-all duration-300 rounded-sm"
                >
                  {styles.map(style => (
                    <option key={style} value={style} className="bg-white text-gray-900">
                      {style === 'all' ? 'All Styles' : style}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 md:mt-6 pt-3 md:pt-4 border-t border-gray-200">
              <Link
                to="/inventory"
                className="text-gray-500 hover:text-brand-orange transition-colors duration-300 flex items-center gap-2 font-semibold text-sm"
              >
                <span>← Back to All Brands</span>
              </Link>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('single')}
                  className={`p-3 border rounded-sm transition-all duration-300 ${viewMode === 'single'
                    ? 'bg-gray-50 text-brand-orange border-gray-200'
                    : 'text-gray-400 border-gray-200 hover:bg-gray-50 hover:text-brand-orange'
                    }`}
                >
                  <div className="w-5 h-5 flex flex-col gap-1">
                    <div className="w-full h-1 bg-current"></div>
                    <div className="w-full h-1 bg-current"></div>
                    <div className="w-full h-1 bg-current"></div>
                  </div>
                </button>
                <button
                  onClick={() => setViewMode('double')}
                  className={`p-3 border rounded-sm transition-all duration-300 ${viewMode === 'double'
                    ? 'bg-gray-50 text-brand-orange border-gray-200'
                    : 'text-gray-400 border-gray-200 hover:bg-gray-50 hover:text-brand-orange'
                    }`}
                >
                  <div className="w-5 h-5 grid grid-cols-2 gap-0.5">
                    <div className="bg-current"></div>
                    <div className="bg-current"></div>
                    <div className="bg-current"></div>
                    <div className="bg-current"></div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section ref={resultsRef} className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin border-4 border-gray-300 border-t-brand-orange h-12 w-12 mx-auto mb-4 rounded-full"></div>
              <p className="text-xl text-gray-600">Loading {brandName} collection...</p>
            </div>
          ) : (
            <>
              {viewMode === 'double' ? (
                <div className="grid gap-8 grid-cols-1 md:grid-cols-2">
                  {filteredVehicles.map((vehicle, index) => (
                    <div
                      key={vehicle.id}
                      className="group overflow-hidden card-hover bg-white border border-gray-200 rounded-sm hover:border-brand-orange hover:shadow-md transition-all duration-300 flex flex-col h-full"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="relative overflow-hidden border-b border-gray-100">
                        <img
                          src={vehicle.primary_image}
                          alt={vehicle.model}
                          className="w-full h-80 object-contain group-hover:scale-105 transition-transform duration-500 p-4"
                        />
                      </div>

                      <div className="p-6 flex flex-col flex-1">
                        <div className="mb-4 flex-1">
                          <h3 className="text-xl font-bold mb-2 text-gray-900">
                            {vehicle.model}
                          </h3>
                          <div className="flex items-center gap-2 text-gray-500 text-sm">
                            <span className="font-semibold">{vehicle.brand}</span>
                            <span>•</span>
                            <span>{vehicle.year}</span>
                          </div>
                        </div>

                        <Link
                          to={`/vehicle/${vehicle.id}`}
                          className="btn-primary w-full text-center block text-sm hover:scale-105 transition-all duration-300 mt-auto rounded-sm"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredVehicles.map((vehicle, index) => (
                    <div
                      key={vehicle.id}
                      className="border border-gray-200 bg-white p-6 group rounded-sm hover:border-brand-orange hover:shadow-md transition-all duration-300"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="grid md:grid-cols-4 gap-6 items-center">
                        <div className="relative overflow-hidden rounded-sm border-r border-gray-100 pr-6">
                          <img
                            src={vehicle.primary_image}
                            alt={vehicle.model}
                            className="w-full h-32 object-contain group-hover:scale-105 transition-transform duration-500 p-2"
                          />
                        </div>

                        <div className="md:col-span-2 space-y-2">
                          <h3 className="text-2xl font-bold text-gray-900 mb-2">
                            {vehicle.model}
                          </h3>
                          <div className="flex items-center gap-3 text-gray-500 text-sm">
                            <span className="font-semibold">{vehicle.brand}</span>
                            <span>•</span>
                            <span>{vehicle.year}</span>
                            <span>•</span>
                            <span className="bg-brand-orange/10 text-brand-orange px-2 py-1 text-xs font-bold rounded-sm border border-brand-orange/20 uppercase tracking-wider">
                              {vehicle.style}
                            </span>
                          </div>
                          <p className="text-gray-600 leading-relaxed line-clamp-2 mt-2">
                            {vehicle.description}
                          </p>
                        </div>

                        <div className="text-center md:text-right">
                          <Link
                            to={`/vehicle/${vehicle.id}`}
                            className="btn-primary inline-flex items-center gap-2 hover:scale-105 transition-all duration-300 rounded-sm"
                          >
                            <span>Details</span>
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {filteredVehicles.length === 0 && !loading && (
                <div className="text-center py-20">
                  <div className="border border-gray-200 bg-white shadow-sm p-12 max-w-md mx-auto rounded-sm">
                    <div className="w-16 h-16 mx-auto mb-6 bg-gray-50 text-gray-400 flex items-center justify-center rounded-full">
                      <Search className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4 text-gray-900">No Automotive Found</h3>
                    <p className="text-gray-500 mb-6">Try adjusting your search criteria</p>
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedStyle('all');
                      }}
                      className="btn-primary"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="py-20 px-6 text-gray-900 bg-gray-50 border-t border-gray-100 geometric-bg">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 text-gray-900">
            Can't Find What You're Looking For?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Our experts can help you find the perfect automotive or import your dream vehicle
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              to="/contact"
              className="btn-primary shadow-lg"
            >
              Contact Our Experts
            </Link>
            <button
              onClick={() => {
                const message = `Hi! I'm interested in ${brandName} automotive. Can you help me?`;
                const encodedMessage = encodeURIComponent(message);
                const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;
                window.open(whatsappUrl, '_blank');
              }}
              className="btn-secondary transition-all duration-300"
            >
              WhatsApp Us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BrandPage;
