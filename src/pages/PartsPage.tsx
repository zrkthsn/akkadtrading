import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, LayoutGrid, LayoutList } from 'lucide-react';
import { partService, type Part } from '../lib/supabase';
import { getImageUrl } from '../lib/imageUtils';
import InventorySidebar from '../components/InventorySidebar';
import SEO from '../components/SEO';
import { useLanguage } from '../contexts/LanguageContext';

const PartsPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedCompatibility, setSelectedCompatibility] = useState('all');
  const [parts, setParts] = useState<Part[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [compatibilities, setCompatibilities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const resultsRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const partsData = await partService.getAll();
        const brandsData = await partService.getBrands();
        const compatibilitiesData = await partService.getCategories(); // This returns compatibility set in service

        setParts(partsData);
        setBrands(['all', ...brandsData]);
        setCompatibilities(['all', ...compatibilitiesData]);
      } catch (error) {
        console.error('Error loading parts:', error);
        setParts([]);
        setBrands(['all']);
        setCompatibilities(['all']);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredParts = useMemo(() => {
    return parts.filter(part => {
      const matchesSearch = (part.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (part.brand || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (part.compatibility || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (part.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (part.part_number && part.part_number.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesBrand = selectedBrand === 'all' || part.brand === selectedBrand;
      const matchesCompatibility = selectedCompatibility === 'all' || (part.compatibility || '') === selectedCompatibility;

      return matchesSearch && matchesBrand && matchesCompatibility;
    });
  }, [searchTerm, selectedBrand, selectedCompatibility, parts]);


  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20 flex flex-col">
      <SEO
        title="Motorcycle Parts & Spares"
        description="Find genuine and high-performance motorcycle parts in Lebanon. We source everything your bike needs."
        url="/parts"
      />
      <div className="flex flex-1">
        <InventorySidebar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filters={[
            {
              label: 'Filter Brand',
              placeholder: 'All Brands',
              options: brands,
              value: selectedBrand,
              onChange: setSelectedBrand,
            },
            {
              label: 'Filter Compatibility',
              placeholder: 'All Compatibilities',
              options: compatibilities,
              value: selectedCompatibility,
              onChange: setSelectedCompatibility,
            },
          ]}
          onReset={() => {
            setSearchTerm('');
            setSelectedBrand('all');
            setSelectedCompatibility('all');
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
              <div className="flex items-center gap-3 ml-auto">
                <span className="text-gray-500 text-sm hidden md:inline">
                  {t('parts.inStock')} - {filteredParts.length}
                </span>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-sm transition-all duration-200 ${viewMode === 'list' ? 'bg-brand-orange text-white' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                  title="List view"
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
                  <p className="text-xl text-gray-600">Loading parts...</p>
                </div>
              ) : (
                <>
                  {viewMode === 'grid' ? (
                    <div className="grid gap-1.5 md:gap-4 lg:gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4">
                      {filteredParts.map((part, index) => (
                        <div
                          key={part.id}
                          className="group overflow-hidden card-hover bg-white hover:bg-gray-50 transition-all duration-300 flex flex-col border border-gray-200 rounded-sm"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="relative overflow-hidden border-b border-gray-100 bg-white aspect-square flex-shrink-0">
                            <img
                              src={getImageUrl(part.primary_image)}
                              alt={part.name}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-4"
                            />
                            {part.stock_quantity === 0 && (
                              <div className="absolute top-2 right-2 bg-gray-900 text-white px-2 py-1 text-[10px] md:text-xs font-bold rounded-sm">
                                {t('parts.outOfStock')}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 p-3 md:p-4 flex flex-col">
                            <div className="flex-1 mb-2 md:mb-3">
                              <h3 className="text-xs md:text-base font-bold mb-1 line-clamp-2 md:line-clamp-1 text-gray-900 leading-tight">
                                {part.name}
                              </h3>
                              <div className="flex flex-wrap items-center gap-1 md:gap-2 text-gray-500 mb-2">
                                <span className="font-semibold text-[10px] md:text-sm">{part.brand}</span>
                                <span className="text-[10px] md:text-sm hidden md:inline">•</span>
                                <span className="text-[10px] md:text-xs">{part.compatibility}</span>
                              </div>
                              {typeof part.price === 'number' && (
                                <div className="text-sm md:text-xl font-bold text-gray-900">
                                  ${part.price.toFixed(2)}
                                </div>
                              )}
                            </div>
                            <Link
                              to={`/part/${part.id}`}
                              className="btn-primary w-full py-1 md:py-2 text-center block text-[9px] md:text-xs hover:scale-105 transition-all duration-300 mt-auto rounded-sm"
                            >
                              {t('parts.inquireNow')}
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {filteredParts.map((part, index) => (
                        <div
                          key={part.id}
                          className="group flex gap-4 bg-white border border-gray-200 rounded-sm overflow-hidden card-hover transition-all duration-300"
                          style={{ animationDelay: `${index * 60}ms` }}
                        >
                          <div className="relative w-24 md:w-32 flex-shrink-0 overflow-hidden bg-white border-r border-gray-100 aspect-square">
                            <img
                              src={getImageUrl(part.primary_image)}
                              alt={part.name}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-2"
                            />
                            {part.stock_quantity === 0 && (
                              <div className="absolute top-1 right-1 bg-gray-900 text-white px-1.5 py-0.5 text-[9px] font-bold rounded-sm">
                                {t('parts.outOfStock')}
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col py-3 pr-4 flex-1 min-w-0 justify-center">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-orange">{part.brand}</span>
                            <h3 className="text-sm md:text-base font-bold line-clamp-1 text-gray-900 mb-1">{part.name}</h3>
                            <p className="text-xs text-gray-500 mb-1">{part.compatibility}</p>
                            {typeof part.price === 'number' && (
                              <p className="text-sm font-bold text-gray-900 mb-3">${part.price.toFixed(2)}</p>
                            )}
                            <Link
                              to={`/part/${part.id}`}
                              className="btn-primary w-full md:w-auto md:self-start py-2 px-4 text-center block text-xs font-black uppercase tracking-widest transition-all duration-300 rounded-sm"
                            >
                              {t('parts.inquireNow')}
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {filteredParts.length === 0 && !loading && (
                <div className="text-center py-20">
                  <div className="border border-gray-200 bg-white p-12 max-w-md mx-auto shadow-sm rounded-sm">
                    <div className="w-16 h-16 mx-auto mb-6 bg-gray-50 text-gray-400 flex items-center justify-center rounded-full">
                      <Search className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4 text-gray-900">{t('parts.noResults')}</h3>
                    <p className="text-gray-500 mb-6">{t('parts.subtitle')}</p>
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedBrand('all');
                        setSelectedCompatibility('all');
                      }}
                      className="btn-primary"
                    >
                      {t('common.clearFilters')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="py-16 px-6 text-gray-900 bg-white border-t border-gray-200">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                Can't Find the Part You Need?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Our team can help source any automotive part you need
              </p>
              <button
                onClick={() => {
                  const message = "Hi! I'm looking for a specific automotive part. Can you help me find it?";
                  const encodedMessage = encodeURIComponent(message);
                  const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;
                  window.open(whatsappUrl, '_blank');
                }}
                className="btn-secondary hover:scale-105 transition-all duration-300"
              >
                WhatsApp Us
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PartsPage;
