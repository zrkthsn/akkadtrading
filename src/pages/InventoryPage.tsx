import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, LayoutList, Search, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { automotiveService, type AutomotiveItem } from '../lib/supabase';
import InventorySidebar from '../components/InventorySidebar';
import { useLanguage } from '../contexts/LanguageContext';
import RequestVehicleModal from '../components/RequestVehicleModal';
import LoadingLogo from '../components/LoadingLogo';
import VehicleCard from '../components/VehicleCard';
import SEO from '../components/SEO';

const InventoryPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');

  useEffect(() => {
    const query = searchParams.get('search');
    if (query !== null) {
      setSearchTerm(query);
    }
    const typeQuery = searchParams.get('type') || searchParams.get('style');
    if (typeQuery !== null) {
      setSelectedStyle(typeQuery);
    }
  }, [searchParams]);
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState(searchParams.get('type') || searchParams.get('style') || 'all');
  const [viewMode, setViewMode] = useState<'compact' | 'grid'>('compact');
  const [vehicles, setVehicles] = useState<AutomotiveItem[]>([]);
  const [brands, setBrands] = useState<string[]>(['all']);
  const [styles, setStyles] = useState<string[]>(['all']);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  const resultsRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const vehiclesData = await automotiveService.getAll();
        const brandsData = [...new Set(vehiclesData.map(vehicle => vehicle.brand).filter(Boolean).map(String))].sort();
        const stylesData = [...new Set(vehiclesData.filter(v => v.style).map(vehicle => vehicle.style!).filter(Boolean).map(String))].sort();

        setVehicles(vehiclesData);
        setBrands(['all', ...brandsData]);
        setStyles(['all', ...stylesData]);
      } catch (error) {
        console.error('Error loading inventory:', error);
        setVehicles([]);
        setBrands(['all']);
        setStyles(['all']);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Set an initial view mode based on screen size:
  // - Mobile: compact (single-column list)
  // - Desktop: grid (denser card grid)
  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const isDesktop = window.matchMedia('(min-width: 768px)').matches;
      setViewMode('grid');
    }
  }, []);

  const filteredVehicles = useMemo(() => {
    try {
      return vehicles.filter(vehicle => {
        const model = vehicle.model || '';
        const brand = vehicle.brand || '';
        const style = vehicle.style || '';
        const engine = vehicle.engine || '';
        
        const matchesSearch = model.toLowerCase().includes(searchTerm.toLowerCase()) ||
          brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
          style.toLowerCase().includes(searchTerm.toLowerCase()) ||
          engine.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesBrand = selectedBrand === 'all' || brand === selectedBrand;
        const matchesStyle = selectedStyle === 'all' || style === selectedStyle;

        return matchesSearch && matchesBrand && matchesStyle;
      });
    } catch (e) {
      console.error('Error filtering vehicles:', e);
      return vehicles;
    }
  }, [searchTerm, selectedBrand, selectedStyle, vehicles]);

  const inventorySchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Motorcycle Inventory | Akkad Trading',
    description: 'Browse available motorcycles, scooters, sportbikes, and custom bikes in Lebanon with worldwide export support.',
    url: 'https://akkadtrading.com/inventory',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: vehicles.length,
      itemListElement: vehicles.slice(0, 20).map((v, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Vehicle',
          name: `${v.year ? v.year + ' ' : ''}${v.brand} ${v.model}`,
          url: `https://akkadtrading.com/automotive/${v.id}`,
          image: v.images && v.images.length > 0 ? v.images[0] : 'https://akkadtrading.com/social-preview.png',
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: v.price || '0',
            availability: v.status === 'sold' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
          }
        }
      }))
    }
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20 flex flex-col">
      <SEO
        title="Motorcycle Inventory | Buy Bikes & Scooters in Lebanon"
        description="Browse our showroom inventory of premium motorcycles in Lebanon. Sportbikes, naked bikes, scooters, SYM SHEX 125, and custom builds with global export."
        keywords="buy motorcycle Lebanon, motorcycles for sale Tripoli, SYM SHEX Lebanon, sportbikes Lebanon, used motorcycles Tripoli, motorcycle dealer Lebanon"
        url="/inventory"
        schema={inventorySchema}
      />
      <div className="flex flex-1">
        <InventorySidebar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filters={[
            {
              label: t('inventory.filterBrand'),
              placeholder: t('inventory.allBrands'),
              options: brands,
              value: selectedBrand,
              onChange: setSelectedBrand,
            },
            {
              label: t('inventory.filterStyle'),
              placeholder: t('inventory.allStyles'),
              options: styles,
              value: selectedStyle,
              onChange: setSelectedStyle,
            },
          ]}
          onReset={() => {
            setSearchTerm('');
            setSelectedBrand('all');
            setSelectedStyle('all');
          }}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex-1 w-full">
          <div className="sticky top-20 z-30 px-3 sm:px-6 py-2.5 sm:py-4 bg-white border-b border-gray-200">
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 border border-gray-200 text-xs sm:text-sm text-gray-900 hover:bg-gray-50 hover:text-brand-orange transition-all duration-300 font-semibold rounded-sm shrink-0"
              >
                <Filter className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="hidden md:inline">{sidebarOpen ? 'Hide Filters' : 'Show Filters'}</span>
                <span className="md:hidden">{t('common.filter')}</span>
              </button>

              <div className="flex-1 max-w-xl">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder={t('common.searchPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 pl-9 pr-3 py-2 text-xs sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all duration-300 rounded-sm"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1 ml-auto shrink-0">
                <button
                  onClick={() => setViewMode('compact')}
                  className={`p-1.5 sm:p-2 rounded-sm transition-all duration-200 ${viewMode === 'compact' ? 'bg-brand-orange text-white' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                  title="Compact view"
                >
                  <LayoutList className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 sm:p-2 rounded-sm transition-all duration-200 ${viewMode === 'grid' ? 'bg-brand-orange text-white' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                  title="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <section ref={resultsRef} className="py-5 px-3 sm:py-8 sm:px-6 bg-white">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="flex justify-center py-20">
                  <LoadingLogo size="large" text={t('inventory.loading')} />
                </div>
              ) : (
                <>
                  {viewMode === 'compact' ? (
                    <>
                      {/* MOBILE: Compact single-column list */}
                      <div className="flex flex-col gap-4 md:hidden">
                        {filteredVehicles.map((vehicle, index) => (
                          <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} layout="list" />
                        ))}
                      </div>

                      {/* DESKTOP/TABLET: Vertical List */}
                      <div className="hidden md:flex md:flex-col gap-6">
                        {filteredVehicles.map((vehicle, index) => (
                          <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} layout="list" />
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      {/* MOBILE: Compact 2-column grid */}
                      <div className="grid grid-cols-2 gap-3 auto-rows-fr md:hidden">
                        {filteredVehicles.map((vehicle, index) => (
                           <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} layout="grid" />
                        ))}
                      </div>

                      {/* DESKTOP/TABLET: Original 3-4 column grid */}
                      <div className="hidden md:grid md:grid-cols-3 xl:grid-cols-4 gap-6 xl:gap-8">
                        {filteredVehicles.map((vehicle, index) => (
                          <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} layout="grid" />
                        ))}
                      </div>
                    </>
                  )}

                  {filteredVehicles.length === 0 && !loading && (
                    <div className="text-center py-20">
                      <div className="border border-gray-200 bg-white p-12 max-w-md mx-auto shadow-sm rounded-sm">
                        <div className="w-16 h-16 mx-auto mb-6 bg-gray-50 text-gray-400 flex items-center justify-center rounded-full">
                          <Search className="h-8 w-8" />
                        </div>
                        <h3 className="text-2xl font-bold mb-4 text-gray-900">{t('inventory.noResults')}</h3>
                        <p className="text-gray-500 mb-6">{t('inventory.noResultsSubtitle')}</p>
                        <button
                          onClick={() => {
                            setSearchTerm('');
                            setSelectedBrand('all');
                            setSelectedStyle('all');
                          }}
                          className="btn-primary"
                        >
                          {t('common.clearFilters')}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          <section className="py-12 md:py-16 px-6 text-gray-900 bg-white border-t border-gray-200">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold mb-4 md:mb-6 text-gray-900 leading-tight">
                Can't Find What You're Looking For?
              </h2>
              <p className="text-lg md:text-xl text-gray-600 mb-6 md:mb-8 font-medium">
                Our experts can help you find the perfect automotive or import your dream vehicle
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <button
                  onClick={() => setIsRequestModalOpen(true)}
                  className="btn-primary shadow-lg"
                >
                  Request a Vehicle
                </button>
                <Link
                  to="/contact"
                  className="bg-white text-gray-900 border-2 border-gray-900 hover:bg-gray-900 hover:text-white px-8 py-4 font-bold uppercase tracking-widest text-sm transition-all duration-300 rounded-sm"
                >
                  Contact Our Experts
                </Link>
                <button
                  onClick={() => {
                    const message = "Hi! I'm looking for a specific automotive. Can you help me find it or import it?";
                    const encodedMessage = encodeURIComponent(message);
                    const whatsappUrl = `https://wa.me/96176666686?text=${encodedMessage}`;
                    window.open(whatsappUrl, '_blank');
                  }}
                  className="btn-secondary hover:scale-105 transition-all duration-300"
                >
                  WhatsApp Us
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
      <RequestVehicleModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
      />
    </div>
  );
};

export default InventoryPage;