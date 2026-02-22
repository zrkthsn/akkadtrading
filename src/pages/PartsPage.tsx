import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import { partService, type Part } from '../lib/supabase';
import { getImageUrl } from '../lib/imageUtils';
import InventorySidebar from '../components/InventorySidebar';

const PartsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [parts, setParts] = useState<Part[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const resultsRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const partsData = await partService.getAll();
        const brandsData = await partService.getBrands();
        const categoriesData = await partService.getCategories();

        setParts(partsData);
        setBrands(['all', ...brandsData]);
        setCategories(['all', ...categoriesData]);
      } catch (error) {
        console.error('Error loading parts:', error);
        setParts([]);
        setBrands(['all']);
        setCategories(['all']);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredParts = useMemo(() => {
    return parts.filter(part => {
      const matchesSearch = part.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        part.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        part.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        part.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (part.part_number && part.part_number.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesBrand = selectedBrand === 'all' || part.brand === selectedBrand;
      const matchesCategory = selectedCategory === 'all' || part.category === selectedCategory;

      return matchesSearch && matchesBrand && matchesCategory;
    });
  }, [searchTerm, selectedBrand, selectedCategory, parts]);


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
                Showing {filteredParts.length} Results
              </div>
            </div>
          </div>

          <section ref={resultsRef} className="py-8 px-6 bg-black">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="text-center py-20">
                  <div className="animate-spin border-4 border-white border-t-transparent h-12 w-12 mx-auto mb-4"></div>
                  <p className="text-xl text-gray-300">Loading parts...</p>
                </div>
              ) : (
                <>
                  <div className="grid gap-1.5 md:gap-4 lg:gap-6 grid-cols-4 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4">
                    {filteredParts.map((part, index) => (
                      <div
                        key={part.id}
                        className="group overflow-hidden card-hover hover:bg-gray-800 transition-all duration-300 flex flex-col border border-white/5 md:border-0"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        {/* Grid image: Squared aspect ratio */}
                        <div className="relative overflow-hidden bg-black aspect-square flex-shrink-0">
                          <img
                            src={getImageUrl(part.primary_image)}
                            alt={part.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 p-4"
                          />
                          {!part.in_stock && (
                            <div className="absolute top-1 right-1 bg-black text-white px-1 py-0.5 text-[8px] md:text-sm font-bold border border-white">
                              OUT
                            </div>
                          )}
                        </div>

                        <div className="flex-1 p-1.5 md:p-3 flex flex-col">
                          <div className="flex-1 mb-1.5 md:mb-2">
                            <h3 className="text-[9px] md:text-base font-bold mb-0.5 line-clamp-2 md:line-clamp-1 text-white leading-tight">
                              {part.name}
                            </h3>
                            <div className="flex flex-wrap items-center gap-0.5 md:gap-2 text-gray-400 mb-1">
                              <span className="font-semibold text-[8px] md:text-sm">{part.brand}</span>
                              <span className="text-[8px] md:text-sm hidden md:inline">•</span>
                              <span className="text-[8px] md:text-xs">{part.category}</span>
                            </div>
                            {part.price && (
                              <div className="text-[10px] md:text-2xl font-bold text-white">
                                ${part.price.toFixed(2)}
                              </div>
                            )}
                          </div>

                          <Link
                            to={`/part/${part.id}`}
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

              {filteredParts.length === 0 && !loading && (
                <div className="text-center py-20">
                  <div className="border-2 border-white p-12 max-w-md mx-auto">
                    <div className="w-16 h-16 mx-auto mb-6 bg-gray-800 text-white flex items-center justify-center">
                      <Search className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4">No Parts Found</h3>
                    <p className="text-gray-400 mb-6">Try adjusting your search criteria or browse all parts</p>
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
                Can't Find the Part You Need?
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Our team can help source any automotive part you need
              </p>
              <button
                onClick={() => {
                  const message = "Hi! I'm looking for a specific automotive part. Can you help me find it?";
                  const encodedMessage = encodeURIComponent(message);
                  const whatsappUrl = `https://wa.me/96103052854?text=${encodedMessage}`;
                  window.open(whatsappUrl, '_blank');
                }}
                className="btn-secondary hover:scale-105 transition-all duration-300"
              >
                WhatsApp Us
              </button>
            </div>
          </section>
        </div>
      </div >

    </div >
  );
};

export default PartsPage;
