import React, { useState, useMemo } from 'react';
import { LayoutGrid, LayoutList, Search, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { automotiveService, type AutomotiveItem } from '../lib/supabase';
import InventorySidebar from '../components/InventorySidebar';
import { useLanguage } from '../contexts/LanguageContext';
import RequestVehicleModal from '../components/RequestVehicleModal';

const InventoryPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState('all');
  const [viewMode, setViewMode] = useState<'compact' | 'grid'>('compact');
  const [vehicles, setVehicles] = useState<AutomotiveItem[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [styles, setStyles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  const resultsRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const vehiclesData = await automotiveService.getAll();
        const brandsData = [...new Set(vehiclesData.map(vehicle => vehicle.brand))].sort();
        const stylesData = [...new Set(vehiclesData.filter(v => v.style).map(vehicle => vehicle.style!))].sort();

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
      setViewMode(isDesktop ? 'grid' : 'compact');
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

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20 flex flex-col">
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
          <div className="sticky top-20 z-30 px-6 py-4 bg-white border-b border-gray-200">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="flex items-center gap-2 px-4 py-3 border border-gray-200 text-gray-900 hover:bg-gray-50 hover:text-brand-orange transition-all duration-300 font-semibold rounded-sm"
              >
                <Filter className="h-5 w-5" />
                <span className="hidden md:inline">{sidebarOpen ? 'Hide Filters' : 'Show Filters'}</span>
                <span className="md:hidden">{t('common.filter')}</span>
              </button>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => setViewMode('compact')}
                  className={`p-2 rounded-sm transition-all duration-200 ${viewMode === 'compact' ? 'bg-brand-orange text-white' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                  title="Compact view"
                >
                  <LayoutList className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-sm transition-all duration-200 ${viewMode === 'grid' ? 'bg-brand-orange text-white' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                  title="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <section ref={resultsRef} className="py-8 px-6 bg-gray-50">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="text-center py-20">
                  <div className="animate-spin border-4 border-gray-300 border-t-brand-orange h-12 w-12 mx-auto mb-4"></div>
                  <p className="text-xl text-gray-600">{t('inventory.loading')}</p>
                </div>
              ) : (
                <>
                  {viewMode === 'compact' ? (
                    <>
                      {/* MOBILE: Compact single-column list */}
                      <div className="flex flex-col gap-4 md:hidden">
                        {filteredVehicles.map((vehicle, index) => (
                          <div
                            key={vehicle.id}
                            className="group flex gap-4 bg-white border border-gray-200 rounded-sm overflow-hidden card-hover transition-all duration-300"
                            style={{ animationDelay: `${index * 100}ms` }}
                          >
                            <div className="relative w-32 flex-shrink-0 overflow-hidden bg-white border-r border-gray-100">
                              <img
                                src={vehicle.primary_image}
                                alt={vehicle.model}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-2"
                              />
                            </div>
                            <div className="flex flex-col py-3 pr-3 flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <div className="min-w-0">
                                  <span className="text-[10px] font-bold uppercase tracking-widest text-brand-orange">
                                    {vehicle.brand}
                                  </span>
                                  <h3 className="text-base font-black mb-1 line-clamp-1 text-gray-900 uppercase tracking-tight">
                                    {vehicle.model}
                                  </h3>
                                  <div className="flex items-center gap-2 text-gray-600 font-bold text-[10px] tracking-wider">
                                    <span>{vehicle.year}</span>
                                    <span>•</span>
                                    <span>{vehicle.engine}</span>
                                  </div>
                                </div>
                              </div>
                              {typeof vehicle.price === 'number' && vehicle.price > 0 && (
                                <p className="text-sm font-bold text-gray-900 mt-2">${vehicle.price.toLocaleString()}</p>
                              )}
                              <div className="mt-3">
                                <Link
                                  to={`/vehicle/${vehicle.id}`}
                                  className="w-full btn-primary py-2 px-4 text-center block text-[10px] font-black uppercase tracking-widest transition-all duration-300 rounded-sm"
                                >
                                  {t('inventory.viewDetails')}
                                </Link>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* DESKTOP/TABLET: Original 2-column grid */}
                      <div className="hidden md:grid md:grid-cols-2 md:gap-8 lg:gap-y-6">
                        {filteredVehicles.map((vehicle, index) => (
                          <div
                            key={vehicle.id}
                            className="group overflow-hidden card-hover transition-all duration-300 flex flex-col bg-white border border-gray-200 rounded-sm"
                            style={{ animationDelay: `${index * 100}ms` }}
                          >
                            <div className="relative w-full aspect-[4/3] overflow-hidden bg-white border-b border-gray-100">
                              <img
                                src={vehicle.primary_image}
                                alt={vehicle.model}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>

                            <div className="px-6 py-4 flex flex-col flex-1">
                              <div className="mb-4 flex-1">
                                <h3 className="text-xl font-bold mb-1 text-gray-900">
                                  {vehicle.model}
                                </h3>
                                <div className="flex items-center gap-2 text-gray-500 text-sm">
                                  <span className="font-semibold">{vehicle.brand}</span>
                                  <span>•</span>
                                  <span>{vehicle.year}</span>
                                </div>
                                {vehicle.price > 0 && (
                                  <p className="text-lg font-bold text-gray-900 mt-2">${vehicle.price.toLocaleString()}</p>
                                )}
                              </div>
                              <Link
                                to={`/vehicle/${vehicle.id}`}
                                className="btn-primary w-full text-center block text-sm hover:scale-105 transition-all duration-300 mt-auto"
                              >
                                {t('inventory.viewDetails')}
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      {/* MOBILE: Compact 2-column grid */}
                      <div className="grid grid-cols-2 gap-4 auto-rows-fr md:hidden">
                        {filteredVehicles.map((vehicle, index) => (
                          <article
                            key={vehicle.id}
                            className="inventory-card border border-gray-200 rounded-sm bg-white overflow-hidden group transition-all duration-300 hover:border-brand-orange"
                            style={{ animationDelay: `${index * 80}ms` }}
                          >
                            <div className="relative w-full aspect-[4/3] overflow-hidden bg-white border-b border-gray-100">
                              <img
                                src={vehicle.primary_image}
                                alt={vehicle.model}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            <div className="inventory-card-body px-4 py-4 gap-2">
                              <div className="space-y-1 flex-1">
                                <h3 className="text-sm font-semibold line-clamp-1 text-gray-900">
                                  {vehicle.model}
                                </h3>
                                <div className="flex flex-wrap items-center gap-1 text-[11px] text-gray-500">
                                  <span className="font-semibold">{vehicle.brand}</span>
                                  <span>•</span>
                                  <span>{vehicle.year}</span>
                                </div>
                                {vehicle.price > 0 && (
                                  <p className="text-xs font-bold text-gray-900 mt-1">${vehicle.price.toLocaleString()}</p>
                                )}
                              </div>
                              <div className="mt-auto pt-2 flex justify-center">
                                <Link
                                  to={`/vehicle/${vehicle.id}`}
                                  className="btn-primary-sm inline-flex items-center justify-center gap-1 text-[11px] tracking-[0.18em]"
                                >
                                  <span>{t('inventory.view')}</span>
                                </Link>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>

                      {/* DESKTOP/TABLET: Original 3-4 column grid */}
                      <div className="hidden md:grid md:grid-cols-3 xl:grid-cols-4 gap-8">
                        {filteredVehicles.map((vehicle, index) => (
                          <div
                            key={vehicle.id}
                            className="group overflow-hidden card-hover transition-all duration-300 flex flex-col bg-white border border-gray-200 rounded-sm"
                            style={{ animationDelay: `${index * 80}ms` }}
                          >
                            <div className="relative overflow-hidden aspect-[4/3] bg-white border-b border-gray-100">
                              <img
                                src={vehicle.primary_image}
                                alt={vehicle.model}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-2"
                              />
                            </div>
                            <div className="p-4 flex flex-col flex-1">
                              <div className="mb-4 flex-1">
                                <h3 className="text-xl font-bold mb-1 text-gray-900">
                                  {vehicle.model}
                                </h3>
                                <div className="flex items-center gap-2 text-gray-500 text-sm">
                                  <span className="font-semibold">{vehicle.brand}</span>
                                  <span>•</span>
                                  <span>{vehicle.year}</span>
                                </div>
                                {vehicle.price > 0 && (
                                  <p className="text-lg font-bold text-gray-900 mt-2">${vehicle.price.toLocaleString()}</p>
                                )}
                              </div>
                              <Link
                                to={`/vehicle/${vehicle.id}`}
                                className="btn-primary w-full text-center block text-sm hover:scale-105 transition-all duration-300 mt-auto"
                              >
                                {t('inventory.viewDetails')}
                              </Link>
                            </div>
                          </div>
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

          <section className="py-16 px-6 text-gray-900 bg-white border-t border-gray-200">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                Can't Find What You're Looking For?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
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
                    const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;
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