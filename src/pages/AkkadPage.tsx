import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Filter, LayoutGrid, LayoutList, Search, X } from 'lucide-react';
import SEO from '../components/SEO';
import { AKKAD_MODELS, AKKAD_STYLES } from '../data/akkadModels';

const ENGINE_FILTERS = [
  { id: 'all', label: 'All Engines' },
  { id: '125', label: '125cc' },
  { id: '150', label: '150cc' },
  { id: '200+', label: '200cc+' },
];

const AkkadPage: React.FC = () => {
  const [selectedStyle, setSelectedStyle] = useState<string>('All');
  const [selectedEngine, setSelectedEngine] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');

  const models = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return AKKAD_MODELS.filter(m => {
      if (selectedStyle !== 'All' && m.style !== selectedStyle) return false;
      if (selectedEngine !== 'all') {
        if (selectedEngine === '125' && m.engineCc > 125) return false;
        if (selectedEngine === '150' && (m.engineCc <= 125 || m.engineCc > 150)) return false;
        if (selectedEngine === '200+' && m.engineCc <= 150) return false;
      }
      if (q) {
        const hay = `${m.name} ${m.style} ${m.engine} ${m.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedStyle, selectedEngine, searchTerm]);

  const activeFilterCount = (selectedStyle !== 'All' ? 1 : 0) + (selectedEngine !== 'all' ? 1 : 0);

  const clearFilters = () => {
    setSelectedStyle('All');
    setSelectedEngine('all');
    setSearchTerm('');
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <SEO
        title="Akkad Brand Motorcycles & Scooters | Sweet Akkad 125, Akkad V150 | Akkad Trading"
        description="Explore Akkad-manufactured motorcycles and scooters including Sweet Akkad 125cc, Akkad V150, and Akkad Part — available retail and wholesale from Akkad Trading in Tripoli, Lebanon."
        keywords="Akkad motorcycles Lebanon, Sweet Akkad 125, Akkad V150, Akkad Part, Akkad scooter Tripoli"
        url="/akkad"
      />

      {/* Sticky Filter & Search Bar */}
      <div className="sticky top-20 z-30 px-3 sm:px-6 py-2.5 sm:py-4 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 border text-xs sm:text-sm font-semibold transition-colors shrink-0 ${
              sidebarOpen || activeFilterCount > 0
                ? 'border-red-600 text-red-600 bg-red-50/50'
                : 'border-gray-200 text-gray-900 hover:bg-gray-50 hover:text-red-600'
            }`}
          >
            <Filter className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="hidden md:inline">{sidebarOpen ? 'Hide Filters' : 'Show Filters'}</span>
            <span className="md:hidden">Filter</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search Akkad models (e.g. Sweet 125, V150, Part)..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 pl-9 pr-8 py-2 text-xs sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-red-600 focus:bg-white transition-colors"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 ml-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              className={`p-1.5 sm:p-2 transition-colors ${
                viewMode === 'compact' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50'
              }`}
              title="List view"
            >
              <LayoutList className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 sm:p-2 transition-colors ${
                viewMode === 'grid' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50'
              }`}
              title="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto flex relative">
        {sidebarOpen && (
          <aside className="fixed lg:sticky top-20 left-0 z-50 lg:z-20 h-[calc(100vh-5rem)] w-72 shrink-0 bg-white border-r border-gray-200 p-5 overflow-y-auto shadow-xl lg:shadow-none">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-gray-100">
              <h2 className="font-display text-lg font-extrabold uppercase tracking-tight">Filters</h2>
              <div className="flex items-center gap-3">
                {(activeFilterCount > 0 || searchTerm) && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-bold text-red-600 hover:underline"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close filters"
                  className="text-gray-400 hover:text-gray-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
                Style
              </h3>
              <div className="space-y-1.5">
                {['All', ...AKKAD_STYLES].map(style => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setSelectedStyle(style)}
                    className={`w-full text-left px-3 py-2 text-sm font-semibold transition-colors flex items-center justify-between ${
                      selectedStyle === style
                        ? 'bg-red-600 text-white'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-red-600'
                    }`}
                  >
                    <span>{style}</span>
                    <span className={`text-xs ${selectedStyle === style ? 'text-white/80' : 'text-gray-400'}`}>
                      {style === 'All' ? AKKAD_MODELS.length : AKKAD_MODELS.filter(m => m.style === style).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
                Engine Size
              </h3>
              <div className="space-y-1.5">
                {ENGINE_FILTERS.map(eng => (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => setSelectedEngine(eng.id)}
                    className={`w-full text-left px-3 py-2 text-sm font-semibold transition-colors ${
                      selectedEngine === eng.id
                        ? 'bg-red-600 text-white'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-red-600'
                    }`}
                  >
                    {eng.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Models Grid / List */}
        <section className="flex-1 px-3 sm:px-6 py-5 md:py-8 bg-white min-w-0">
          <div className="flex items-center justify-between gap-3 mb-4 md:mb-6">
            <h1 className="font-display text-xl sm:text-3xl font-extrabold">
              Akkad Brand <span className="text-sm sm:text-base font-semibold text-gray-400">({models.length})</span>
            </h1>
            {(activeFilterCount > 0 || searchTerm) && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs sm:text-sm font-bold text-red-600 hover:underline shrink-0"
              >
                Reset
              </button>
            )}
          </div>

          {models.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-gray-500">No Akkad models match your filter.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="bg-red-600 text-white px-5 py-2 text-sm font-bold hover:bg-red-700 transition"
              >
                Clear Filters
              </button>
            </div>
          ) : viewMode === 'compact' ? (
            <div className="flex flex-col divide-y divide-gray-100">
              {models.map(m => (
                <Link
                  key={m.slug}
                  to={`/akkad/${m.slug}`}
                  className="group flex items-center gap-4 py-3 sm:py-4 bg-transparent"
                >
                  <div className="w-24 h-24 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center bg-transparent">
                    <img
                      src={m.image}
                      alt={m.name}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-red-600">
                      <span>{m.style}</span>
                      <span className="text-gray-400">• {m.engine}</span>
                    </div>
                    <h3 className="font-display text-base sm:text-xl font-extrabold text-gray-900 group-hover:text-red-600 transition-colors truncate">
                      {m.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 line-clamp-1 mt-0.5">{m.description}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-red-600 shrink-0 group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-5 sm:gap-6 md:gap-8">
              {models.map(m => (
                <Link
                  key={m.slug}
                  to={`/akkad/${m.slug}`}
                  className="group flex flex-col bg-transparent transition"
                >
                  <div className="flex aspect-[3/4] w-full items-center justify-center bg-transparent">
                    <img
                      src={m.image}
                      alt={m.name}
                      loading="lazy"
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="pt-1.5 sm:pt-3 flex flex-col flex-1">
                    <div className="flex items-center justify-between text-[9px] sm:text-xs font-bold uppercase tracking-wider text-red-600">
                      <span className="truncate">{m.style}</span>
                      <span className="text-gray-400 shrink-0 ml-1">{m.engine}</span>
                    </div>
                    <h3 className="mt-0.5 font-display text-xs sm:text-base md:text-lg font-extrabold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-1">
                      {m.name}
                    </h3>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] sm:text-sm font-bold text-red-600">
                      Details <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AkkadPage;
