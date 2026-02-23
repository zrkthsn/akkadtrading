import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import { accessoryService, type Accessory } from '../lib/supabase';
import { getImageUrl } from '../lib/imageUtils';
import InventorySidebar from '../components/InventorySidebar';
import { useLanguage } from '../contexts/LanguageContext';

const AccessoriesPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const resultsRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const accessoriesData = await accessoryService.getAll();
        const brandsData = await accessoryService.getBrands();
        const categoriesData = await accessoryService.getCategories();

        setAccessories(accessoriesData);
        setBrands(['all', ...brandsData]);
        setCategories(['all', ...categoriesData]);
      } catch (error) {
        console.error('Error loading accessories:', error);
        setAccessories([]);
        setBrands(['all']);
        setCategories(['all']);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredAccessories = useMemo(() => {
    return accessories.filter(accessory => {
      const matchesSearch = accessory.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        accessory.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        accessory.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        accessory.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesBrand = selectedBrand === 'all' || accessory.brand === selectedBrand;
      const matchesCategory = selectedCategory === 'all' || accessory.category === selectedCategory;

      return matchesSearch && matchesBrand && matchesCategory;
    }).sort((a, b) => {
      if (a.is_featured && !b.is_featured) return -1;
      if (!a.is_featured && b.is_featured) return 1;
      return 0;
    });
  }, [searchTerm, selectedBrand, selectedCategory, accessories]);


  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20 flex flex-col">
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
                className="md:hidden flex items-center gap-2 px-4 py-3 border-2 border-gray-200 text-gray-900 hover:bg-gray-50 hover:text-brand-orange transition-all duration-300 font-semibold"
              >
                <Filter className="h-5 w-5" />
                {t('accessories.filterCategory')}
              </button>
              <div className="text-gray-600 text-sm ml-auto">
                {t('accessories.inStock')} - {filteredAccessories.length}
              </div>
            </div>
          </div>

          <section ref={resultsRef} className="py-8 px-6 bg-gray-50">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="text-center py-20">
                  <div className="animate-spin border-4 border-gray-300 border-t-brand-orange h-12 w-12 mx-auto mb-4"></div>
                  <p className="text-xl text-gray-600">Loading accessories...</p>
                </div>
              ) : (
                <>
                  <div className="grid gap-1.5 md:gap-4 lg:gap-6 grid-cols-4 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4">
                    {filteredAccessories.map((accessory, index) => (
                      <div
                        key={accessory.id}
                        className="group overflow-hidden card-hover bg-white hover:bg-gray-50 transition-all duration-300 flex flex-col border border-gray-200 rounded-sm"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        {/* Grid image: Squared aspect ratio */}
                        <div className="relative overflow-hidden bg-white border-b border-gray-100 aspect-square flex-shrink-0">
                          <img
                            src={getImageUrl(accessory.primary_image)}
                            alt={accessory.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-4"
                          />
                        </div>

                        <div className="flex-1 p-3 md:p-4 flex flex-col">
                          <div className="flex-1 mb-2 md:mb-3">
                            <h3 className="text-xs md:text-base font-bold mb-1 line-clamp-2 md:line-clamp-1 text-gray-900 leading-tight">
                              {accessory.name}
                            </h3>
                            <div className="flex flex-wrap items-center gap-1 md:gap-2 text-gray-500">
                              <span className="font-semibold text-[10px] md:text-sm">{accessory.brand}</span>
                              <span className="text-[10px] md:text-sm hidden md:inline">•</span>
                              <span className="text-[10px] md:text-xs">{accessory.category}</span>
                            </div>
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
                      Clear Filters
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="py-16 px-6 text-gray-900 bg-white border-t border-gray-200">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                Can't Find What You're Looking For?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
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
      </div >

    </div >
  );
};

export default AccessoriesPage;
