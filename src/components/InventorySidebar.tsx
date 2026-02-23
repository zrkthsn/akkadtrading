import React, { useState } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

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
  const { t } = useLanguage();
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
        className={`fixed md:relative h-screen md:h-auto bg-white border-r border-gray-100 overflow-y-auto transition-all duration-300 z-50 md:z-0 ${isOpen
            ? 'w-72 translate-x-0'
            : 'w-0 overflow-hidden -translate-x-full md:translate-x-0'
          }`}
      >
        <div className="p-6 space-y-6">
          <button
            onClick={onClose}
            className="md:hidden absolute top-6 right-6 p-2 hover:bg-gray-100 transition-colors rounded-full"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-brand-orange mb-3">
              {t('common.search')}
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                type="text"
                placeholder={t('common.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 pl-10 pr-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-brand-orange transition-all duration-200 rounded-lg"
              />
            </div>
          </div>

          {filters.map((filter, index) => (
            <div key={index} className="pt-4 border-t border-gray-50 first:border-t-0 first:pt-0">
              <button
                onClick={() => setExpandedFilter(expandedFilter === filter.label ? null : filter.label)}
                className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-widest text-gray-800 hover:text-brand-orange transition-colors py-2 px-0"
              >
                <span>{filter.label}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${expandedFilter === filter.label ? 'rotate-180 text-brand-orange' : 'text-gray-400'
                    }`}
                />
              </button>

              {expandedFilter === filter.label && (
                <div className="mt-2 space-y-2 ml-0">
                  <select
                    value={filter.value}
                    onChange={(e) => filter.onChange(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-brand-orange transition-all duration-200 rounded-lg appearance-none cursor-pointer"
                  >
                    {filter.options.map((option) => (
                      <option key={option} value={option} className="bg-white text-gray-900">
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
            className="w-full py-3 px-3 text-sm font-bold uppercase tracking-widest bg-gray-50 hover:bg-black text-gray-500 hover:text-white border border-gray-100 transition-all duration-200 mt-8 rounded-lg"
          >
            {t('common.clearFilters')}
          </button>
        </div>
      </aside>
    </>
  );
};

export default InventorySidebar;
