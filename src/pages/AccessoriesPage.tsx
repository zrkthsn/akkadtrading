import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import { accessoryService, type Accessory } from '../lib/supabase';
import { getImageUrl } from '../lib/imageUtils';
import InventorySidebar from '../components/InventorySidebar';

const AccessoriesPage: React.FC = () => {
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
              label: 'Category',
              placeholder: 'All Categories',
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
          <div className="sticky top-20 z-30 px-6 py-4 bg-black border-b border-white/10">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden flex items-center gap-2 px-4 py-3 border-2 border-white/30 text-white hover:bg-white hover:text-black transition-all duration-300 font-semibold"
              >
                <Filter className="h-5 w-5" />
                Filters
              </button>
              <div className="text-gray-400 text-sm ml-auto">
                Showing {filteredAccessories.length} Results
              </div>
            </div>
          </div>

          <section ref={resultsRef} className="py-8 px-6 bg-black">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="text-center py-20">
                  <div className="animate-spin border-4 border-white border-t-transparent h-12 w-12 mx-auto mb-4"></div>
                  <p className="text-xl text-gray-300">Loading accessories...</p>
                </div>
              ) : (
                <>
                  <div className="grid gap-1.5 md:gap-4 lg:gap-6 grid-cols-4 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4">
                    {filteredAccessories.map((accessory, index) => (
                      <div
                        key={accessory.id}
                        className="group overflow-hidden card-hover hover:bg-gray-800 transition-all duration-300 flex flex-col border border-white/5 md:border-0"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        {/* Grid image: Squared aspect ratio */}
                        <div className="relative overflow-hidden bg-black aspect-square flex-shrink-0">
                          <img
                            src={getImageUrl(accessory.primary_image)}
                            alt={accessory.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-4"
                          />
                        </div>

                        <div className="flex-1 p-1.5 md:p-3 flex flex-col">
                          <div className="flex-1 mb-1.5 md:mb-2">
                            <h3 className="text-[9px] md:text-base font-bold mb-0.5 line-clamp-2 md:line-clamp-1 text-white leading-tight">
                              {accessory.name}
                            </h3>
                            <div className="flex flex-wrap items-center gap-0.5 md:gap-2 text-gray-400">
                              <span className="font-semibold text-[8px] md:text-sm">{accessory.brand}</span>
                              <span className="text-[8px] md:text-sm hidden md:inline">•</span>
                              <span className="text-[8px] md:text-xs">{accessory.category}</span>
                            </div>
                          </div>

                          <Link
                            to={`/accessory/${accessory.id}`}
                            className="btn-primary w-full py-1 md:py-2 text-center block text-[9px] md:text-xs hover:scale-105 transition-all duration-300 mt-auto rounded-sm"
                          >
                            Details
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {filteredAccessories.length === 0 && !loading && (
                <div className="text-center py-20">
                  <div className="border-2 border-white p-12 max-w-md mx-auto">
                    <div className="w-16 h-16 mx-auto mb-6 bg-gray-800 text-white flex items-center justify-center">
                      <Search className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">No Accessories Found</h3>
                    <p className="text-gray-400 mb-6">Try adjusting your search criteria or browse all accessories</p>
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

          <section className="py-16 px-6 text-white bg-black">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
                Can't Find What You're Looking For?
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Contact us for custom accessories or special orders
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <button
                  onClick={() => {
                    const message = "Hi! I'm looking for specific automotive accessories. Can you help?";
                    const encodedMessage = encodeURIComponent(message);
                    const whatsappUrl = `https://wa.me/96176433359?text=${encodedMessage}`;
                    window.open(whatsappUrl, '_blank');
                  }}
                  className="bg-white text-black font-bold px-8 py-4 text-lg hover:bg-black hover:text-white border-2 border-white hover:scale-105 transition-all duration-300"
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
