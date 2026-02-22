import React, { useState } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';

interface FilterOption {
  label: string;
  placeholder: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}

interface InventorySidebarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  filters: FilterOption[];
  onReset: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const InventorySidebar: React.FC<InventorySidebarProps> = ({
  searchTerm,
  onSearchChange,
  filters,
  onReset,
  isOpen = true,
  onClose
}) => {
  const [expandedFilter, setExpandedFilter] = useState<string | null>(null);

  return (
    <>
      {/* Backdrop only when sidebar is OPEN (mobile): dim background and close on outside tap */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={`fixed md:relative h-screen md:h-auto bg-black border-r border-white/20 overflow-y-auto transition-all duration-300 z-50 md:z-0 ${isOpen ? 'w-72' : '-translate-x-full md:translate-x-0 w-72'
          }`}
      >
        <div className="p-6 space-y-6">
          <button
            onClick={onClose}
            className="md:hidden absolute top-6 right-6 p-2 hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-black border border-white/20 pl-10 pr-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-white/40 transition-all duration-200"
              />
            </div>
          </div>

          {filters.map((filter, index) => (
            <div key={index}>
              <button
                onClick={() => setExpandedFilter(expandedFilter === filter.label ? null : filter.label)}
                className="w-full flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-gray-400 hover:text-white transition-colors py-2 px-0"
              >
                <span>{filter.label}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${expandedFilter === filter.label ? 'rotate-180' : ''
                    }`}
                />
              </button>

              {expandedFilter === filter.label && (
                <div className="mt-2 space-y-2 ml-0">
                  <select
                    value={filter.value}
                    onChange={(e) => filter.onChange(e.target.value)}
                    className="w-full bg-black border border-white/20 px-3 py-2 text-sm text-white focus:outline-none focus:border-white/40 transition-all duration-200"
                  >
                    {filter.options.map((option) => (
                      <option key={option} value={option} className="bg-black text-white">
                        {option === 'all' ? `All ${filter.label}` : option}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          ))}

          <button
            onClick={onReset}
            className="w-full py-2 px-3 text-sm font-semibold uppercase tracking-widest bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/40 transition-all duration-200 mt-8"
          >
            Clear Filters
          </button>
        </div>
      </aside>
    </>
  );
};

export default InventorySidebar;
