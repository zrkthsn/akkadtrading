import React, { useState, useMemo } from 'react';
import { LayoutGrid, LayoutList, Search, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { automotiveService, type AutomotiveItem } from '../lib/supabase';
import InventorySidebar from '../components/InventorySidebar';

const InventoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState('all');
  const [viewMode, setViewMode] = useState<'compact' | 'grid'>('compact');
  const [vehicles, setVehicles] = useState<AutomotiveItem[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [styles, setStyles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const resultsRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const vehiclesData = await automotiveService.getAll();
        const brandsData = [...new Set(vehiclesData.map(vehicle => vehicle.brand))].sort();
        const stylesData = [...new Set(vehiclesData.map(vehicle => vehicle.style))].sort();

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
    return vehicles.filter(vehicle => {
      const matchesSearch = vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.style.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.engine.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesBrand = selectedBrand === 'all' || vehicle.brand === selectedBrand;
      const matchesStyle = selectedStyle === 'all' || vehicle.style === selectedStyle;

      return matchesSearch && matchesBrand && matchesStyle;
    });
  }, [searchTerm, selectedBrand, selectedStyle, vehicles]);

  return (
    <div className="bg-black text-white min-h-screen pt-20 flex flex-col">
      <div className="flex flex-1">
        <InventorySidebar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filters={[
            {
              label: 'Brand',
              placeholder: 'All Brands',
              options: brands,
              value: selectedBrand,
              onChange: setSelectedBrand,
            },
            {
              label: 'Style',
              placeholder: 'All Styles',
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
          <div className="sticky top-20 z-30 px-6 py-4 bg-black border-b border-white/10">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden flex items-center gap-2 px-4 py-3 border-2 border-white/30 text-white hover:bg-white hover:text-black transition-all duration-300 font-semibold"
              >
                <Filter className="h-5 w-5" />
                Filters
              </button>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => setViewMode('compact')}
                  className={`p-3 border-2 transition-all duration-300 ${viewMode === 'compact'
                    ? 'bg-white text-black border-white'
                    : 'text-white border-white/30 hover:bg-white hover:text-black'
                    }`}
                  aria-label="Compact view"
                  aria-pressed={viewMode === 'compact'}
                >
                  <LayoutList className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 border-2 transition-all duration-300 ${viewMode === 'grid'
                    ? 'bg-white text-black border-white'
                    : 'text-white border-white/30 hover:bg-white hover:text-black'
                    }`}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                >
                  <LayoutGrid className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          <section ref={resultsRef} className="py-8 px-6 bg-black">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="text-center py-20">
                  <div className="animate-spin border-4 border-white border-t-transparent h-12 w-12 mx-auto mb-4"></div>
                  <p className="text-xl text-gray-300">Loading our premium collection...</p>
                </div>
              ) : (
                <>
                  {viewMode === 'compact' ? (
                    <>
                      {/* MOBILE: Premium horizontal rows (1 per row) */}
                      <div className="space-y-4 md:hidden">
                        {filteredVehicles.map((vehicle, index) => (
                          <div
                            key={vehicle.id}
                            className="group bg-black border-2 border-white/10 overflow-hidden diagonal-cut flex items-stretch"
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            {/* Horizontal Row Image */}
                            <div className="relative bg-black w-[120px] aspect-[4/5] flex-shrink-0 border-r border-white/10">
                              <img
                                src={vehicle.primary_image}
                                alt={vehicle.model}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-2"
                              />
                            </div>

                            <div className="flex-1 p-4 flex flex-col">
                              <div className="flex-1">
                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1 block">
                                  {vehicle.brand}
                                </span>
                                <h3 className="text-base font-black mb-1 line-clamp-1 text-white uppercase tracking-tight">
                                  {vehicle.model}
                                </h3>
                                <div className="flex items-center gap-2 text-gray-400 font-bold text-[10px] tracking-wider">
                                  <span>{vehicle.year}</span>
                                  <span>•</span>
                                  <span>{vehicle.engine}</span>
                                </div>
                              </div>
                              <div className="mt-4">
                                <Link
                                  to={`/vehicle/${vehicle.id}`}
                                  className="w-full bg-white text-black py-2 px-4 text-center block text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white border-2 border-white transition-all duration-300"
                                >
                                  View Details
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
                            className="group overflow-hidden card-hover transition-all duration-300 flex flex-col bg-black border border-white/10"
                            style={{ animationDelay: `${index * 100}ms` }}
                          >
                            <div className="relative w-full aspect-[4/3] overflow-hidden bg-black">
                              <img
                                src={vehicle.primary_image}
                                alt={vehicle.model}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>

                            <div className="px-6 py-4 flex flex-col flex-1">
                              <div className="mb-4 flex-1">
                                <h3 className="text-xl font-bold mb-1">
                                  {vehicle.model}
                                </h3>
                                <div className="flex items-center gap-2 text-gray-400 text-sm">
                                  <span className="font-semibold">{vehicle.brand}</span>
                                  <span>•</span>
                                  <span>{vehicle.year}</span>
                                </div>
                              </div>
                              <Link
                                to={`/vehicle/${vehicle.id}`}
                                className="btn-primary w-full text-center block text-sm hover:scale-105 transition-all duration-300 mt-auto"
                              >
                                View Details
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
                            className="inventory-card border-2 border-white bg-black overflow-hidden group transition-all duration-300"
                            style={{ animationDelay: `${index * 80}ms` }}
                          >
                            <div className="relative w-full aspect-[4/3] overflow-hidden bg-black">
                              <img
                                src={vehicle.primary_image}
                                alt={vehicle.model}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            <div className="inventory-card-body px-4 py-4 gap-2">
                              <div className="space-y-1 flex-1">
                                <h3 className="text-sm font-semibold line-clamp-1">
                                  {vehicle.model}
                                </h3>
                                <div className="flex flex-wrap items-center gap-1 text-[11px] text-gray-400">
                                  <span className="font-semibold">{vehicle.brand}</span>
                                  <span>•</span>
                                  <span>{vehicle.year}</span>
                                </div>
                              </div>
                              <div className="mt-auto pt-2 flex justify-center">
                                <Link
                                  to={`/vehicle/${vehicle.id}`}
                                  className="btn-primary-sm inline-flex items-center justify-center gap-1 text-[11px] tracking-[0.18em]"
                                >
                                  <span>VIEW</span>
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
                            className="group overflow-hidden card-hover transition-all duration-300 flex flex-col bg-black border border-white/10"
                            style={{ animationDelay: `${index * 80}ms` }}
                          >
                            <div className="relative overflow-hidden aspect-[4/3] bg-black">
                              <img
                                src={vehicle.primary_image}
                                alt={vehicle.model}
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            <div className="p-4 flex flex-col flex-1">
                              <div className="mb-4 flex-1">
                                <h3 className="text-xl font-bold mb-1">
                                  {vehicle.model}
                                </h3>
                                <div className="flex items-center gap-2 text-gray-400 text-sm">
                                  <span className="font-semibold">{vehicle.brand}</span>
                                  <span>•</span>
                                  <span>{vehicle.year}</span>
                                </div>
                              </div>
                              <Link
                                to={`/vehicle/${vehicle.id}`}
                                className="btn-primary w-full text-center block text-sm hover:scale-105 transition-all duration-300 mt-auto"
                              >
                                View Details
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {filteredVehicles.length === 0 && !loading && (
                    <div className="text-center py-20">
                      <div className="border-2 border-white p-12 max-w-md mx-auto">
                        <div className="w-16 h-16 mx-auto mb-6 bg-gray-800 text-white flex items-center justify-center">
                          <Search className="h-8 w-8" />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">No Automotive Found</h3>
                        <p className="text-gray-400 mb-6">Try adjusting your search criteria or browse all automotive</p>
                        <button
                          onClick={() => {
                            setSearchTerm('');
                            setSelectedBrand('all');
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

          <section className="py-16 px-6 text-white bg-black">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
                Can't Find What You're Looking For?
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Our experts can help you find the perfect automotive or import your dream vehicle
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link
                  to="/contact"
                  className="bg-white text-black font-bold px-8 py-4 text-lg hover:bg-black hover:text-white border-2 border-white hover:scale-105 transition-all duration-300"
                >
                  Contact Our Experts
                </Link>
                <button
                  onClick={() => {
                    const message = "Hi! I'm looking for a specific automotive. Can you help me find it or import it?";
                    const encodedMessage = encodeURIComponent(message);
                    const whatsappUrl = `https://wa.me/96103052854?text=${encodedMessage}`;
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
    </div>
  );
};

export default InventoryPage;