import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { automotiveService, type AutomotiveItem } from '../lib/supabase';
import CustomSelect from '../components/CustomSelect';
import LoadingLogo from '../components/LoadingLogo';
import VehicleCard from '../components/VehicleCard';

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
        const stylesData = [...new Set(brandVehicles.map(vehicle => vehicle.style ?? ''))].filter(Boolean).sort();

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
        (vehicle.style ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.engine.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStyle = selectedStyle === 'all' || (vehicle.style ?? '') === selectedStyle;

      return matchesSearch && matchesStyle;
    });
  }, [searchTerm, selectedStyle, vehicles]);

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <section className="py-12 md:py-20 px-6 text-center relative overflow-hidden bg-white geometric-bg">
        <div className="relative max-w-4xl mx-auto">
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-4 md:mb-6 animate-slide-up text-gray-900 leading-tight">
            {brandName} Collection
          </h1>
          <p className="text-lg md:text-2xl text-gray-600 mb-6 md:mb-8 animate-slide-up delay-300 font-medium">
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
                <CustomSelect
                  value={selectedStyle}
                  onChange={setSelectedStyle}
                  variant="light"
                  className="w-full"
                  options={styles.map(style => ({ value: style, label: style === 'all' ? 'All Styles' : style }))}
                />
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
            <div className="flex justify-center py-20">
              <LoadingLogo size="large" text={`Loading ${brandName} collection...`} />
            </div>
          ) : (
            <>
              {viewMode === 'double' ? (
                <div className="grid gap-4 md:gap-8 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {filteredVehicles.map((vehicle, index) => (
                    <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} layout="grid" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {filteredVehicles.map((vehicle, index) => (
                    <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} layout="list" />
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

      <section className="py-12 md:py-20 px-6 text-gray-900 bg-gray-50 border-t border-gray-100 geometric-bg">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold mb-4 md:mb-6 text-gray-900 leading-tight">
            Can't Find What You're Looking For?
          </h2>
          <p className="text-lg md:text-xl text-gray-600 mb-6 md:mb-8 font-medium">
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
                const whatsappUrl = `https://wa.me/96176666686?text=${encodedMessage}`;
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
