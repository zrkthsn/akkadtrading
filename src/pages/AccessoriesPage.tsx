import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, LayoutGrid, LayoutList } from 'lucide-react';
import { accessoryService, type Accessory } from '../lib/supabase';
import { getImageUrl } from '../lib/imageUtils';
import InventorySidebar from '../components/InventorySidebar';
import SEO from '../components/SEO';
import { useLanguage } from '../contexts/LanguageContext';
import LoadingLogo from '../components/LoadingLogo';
import { LazyImage } from '../components/LazyImage';

const AccessoriesPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');

  useEffect(() => {
    const query = searchParams.get('search');
    if (query !== null) {
      setSearchTerm(query);
    }
  }, [searchParams]);
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [brands, setBrands] = useState<string[]>(['all']);
  const [categories, setCategories] = useState<string[]>(['all']);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const resultsRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const accessoriesData = await accessoryService.getAll();
        
        if (!Array.isArray(accessoriesData)) {
          throw new Error('Received invalid data format from server');
        }

        // Calculate brands and categories locally from the full dataset
        const brandsData = [...new Set(accessoriesData.filter(i => i && i.brand).map(item => item.brand!))].sort();
        const categoriesData = [...new Set(accessoriesData.filter(i => i && i.category).map(item => item.category!))].sort();

        setAccessories(accessoriesData);
        setBrands(['all', ...brandsData]);
        setCategories(['all', ...categoriesData]);
      } catch (error) {
        console.error('Unexpected error loading page data:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred. Please refresh.';
        setLoadError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredAccessories = useMemo(() => {
    try {
      return accessories.filter(accessory => {
        const matchesSearch = (accessory.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (accessory.brand || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (accessory.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (accessory.description || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchesBrand = selectedBrand === 'all' || accessory.brand === selectedBrand;
        const matchesCategory = selectedCategory === 'all' || (accessory.category || '') === selectedCategory;

        return matchesSearch && matchesBrand && matchesCategory;
      }).sort((a, b) => {
        const aFeat = a.is_featured ? 1 : 0;
        const bFeat = b.is_featured ? 1 : 0;
        return bFeat - aFeat;
      });
    } catch (e) {
      console.error('Error filtering accessories:', e);
      return accessories;
    }
  }, [searchTerm, selectedBrand, selectedCategory, accessories]);


  if (loadError) {
    return (
      <div className="bg-white text-gray-900 min-h-screen pt-20 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center px-6 py-20">
          <div className="border border-red-200 bg-red-50 rounded-sm p-10 shadow-sm">
            <h2 className="text-2xl font-bold text-red-700 mb-4">Unable to Load Accessories</h2>
            <p className="text-gray-600 mb-6">{loadError}</p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20 flex flex-col">
      <SEO
        title="Premium Motorcycle Accessories"
        description="Explore our high-performance motorcycle accessories in Lebanon. Helmets, gear, and more."
        url="/accessories"
      />
      <div className="flex flex-1">
        <InventorySidebar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filters={[
            {
              label: t('accessories.filterBrand'),
              placeholder: t('accessories.allBrands'),
              options: brands,
              value: selectedBrand,
              onChange: setSelectedBrand,
            },
            {
              label: t('accessories.filterCategory'),
              placeholder: t('accessories.allCategories'),
              options: categories,
              value: selectedCategory,
              onChange: setSelectedCategory,
            },
          ]}
          onReset={() => {
            setSearchTerm('');
            setSelectedBrand('all');
            setSelectedCategory('all');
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
                  {t('accessories.inStock')} - {filteredAccessories.length}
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
                <div className="flex justify-center py-20">
                  <LoadingLogo size="large" />
                </div>
              ) : (
                <>
                  {viewMode === 'grid' ? (
                    <div className="grid gap-1.5 md:gap-4 lg:gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4">
                      {filteredAccessories.map((accessory, index) => (
                        <div
                          key={accessory.id}
                          className="group overflow-hidden card-hover bg-white hover:bg-gray-50 transition-all duration-300 flex flex-col border border-gray-200 rounded-sm"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="relative overflow-hidden bg-white border-b border-gray-100 aspect-square flex-shrink-0">
                            <LazyImage
                              id={accessory.id}
                              fetcher={accessoryService.fetchImage}
                              src={accessory.primary_image || undefined}
                              alt={accessory.name}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-4"
                            />
                            {accessory.stock_quantity === 0 && (
                              <div className="absolute top-2 right-2 bg-gray-900 text-white px-2 py-1 text-[10px] md:text-xs font-bold rounded-sm">
                                {t('common.outOfStock') || 'Out of Stock'}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 p-3 md:p-4 flex flex-col">
                            <div className="flex-1 mb-2 md:mb-3">
                              <h3 className="text-xs md:text-base font-bold mb-1 line-clamp-2 md:line-clamp-1 text-gray-900 leading-tight">
                                {accessory.name}
                              </h3>
                              <div className="flex flex-wrap items-center gap-1 md:gap-2 text-gray-500">
                                <span className="font-semibold text-[10px] md:text-sm">{accessory.brand}</span>
                                <span className="text-[10px] md:text-sm hidden md:inline">•</span>
                                <span className="text-[10px] md:text-xs">{accessory.category || ''}</span>
                              </div>
                              {accessory.show_price && accessory.price > 0 && (
                                <div className="text-brand-orange font-black italic text-sm md:text-lg mt-1">
                                  ${accessory.price.toLocaleString()}
                                </div>
                              )}
                            </div>
                            <Link
                              to={`/accessory/${accessory.id}`}
                              className="btn-primary w-full py-1 md:py-2 text-center block text-[9px] md:text-xs hover:scale-105 transition-all duration-300 mt-auto rounded-sm"
                            >
                              {t('accessories.inquireNow')}
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {filteredAccessories.map((accessory, index) => (
                        <div
                          key={accessory.id}
                          className="group flex gap-4 bg-white border border-gray-200 rounded-sm overflow-hidden card-hover transition-all duration-300"
                          style={{ animationDelay: `${index * 60}ms` }}
                        >
                          <div className="relative w-24 md:w-32 flex-shrink-0 overflow-hidden bg-white border-r border-gray-100 aspect-square">
                            <LazyImage
                              id={accessory.id}
                              fetcher={accessoryService.fetchImage}
                              src={accessory.primary_image || undefined}
                              alt={accessory.name}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-2"
                            />
                          </div>
                          <div className="flex flex-col py-3 pr-4 flex-1 min-w-0 justify-center">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-orange">{accessory.brand}</span>
                            <h3 className="text-sm md:text-base font-bold line-clamp-1 text-gray-900 mb-1">{accessory.name}</h3>
                            <p className="text-xs text-gray-500 mb-1">{accessory.category}</p>
                            {accessory.show_price && accessory.price > 0 && (
                              <div className="text-brand-orange font-black italic text-sm mb-2">
                                ${accessory.price.toLocaleString()}
                              </div>
                            )}
                            <Link
                              to={`/accessory/${accessory.id}`}
                              className="btn-primary w-full md:w-auto md:self-start py-2 px-4 text-center block text-xs font-black uppercase tracking-widest transition-all duration-300 rounded-sm"
                            >
                              {t('accessories.inquireNow')}
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {filteredAccessories.length === 0 && !loading && (
                <div className="text-center py-20">
                  <div className="border border-gray-200 bg-white p-12 max-w-md mx-auto shadow-sm rounded-sm">
                    <div className="w-16 h-16 mx-auto mb-6 bg-gray-50 text-gray-400 flex items-center justify-center rounded-full">
                      <Search className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4 text-gray-900">{t('accessories.noResults')}</h3>
                    <p className="text-gray-500 mb-6">{t('accessories.subtitle')}</p>
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedBrand('all');
                        setSelectedCategory('all');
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

          <section className="py-12 md:py-16 px-6 text-gray-900 bg-white border-t border-gray-200">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold mb-4 md:mb-6 text-gray-900 leading-tight">
                Can't Find What You're Looking For?
              </h2>
              <p className="text-lg md:text-xl text-gray-600 mb-6 md:mb-8 font-medium">
                Contact us for custom accessories or special orders
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <button
                  onClick={() => {
                    const message = "Hi! I'm looking for specific automotive accessories. Can you help?";
                    const encodedMessage = encodeURIComponent(message);
                    const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;
                    window.open(whatsappUrl, '_blank');
                  }}
                  className="btn-secondary"
                >
                  Contact Us
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AccessoriesPage;
