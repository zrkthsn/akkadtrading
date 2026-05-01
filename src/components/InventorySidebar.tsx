import React from 'react';
import { Search, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import CustomDropdown from './CustomDropdown';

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
  isOpen = false,
  onClose
}) => {
  const { t } = useLanguage();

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
        <div className="p-6 space-y-8">
          <button
            onClick={onClose}
            className="md:hidden absolute top-6 right-6 p-2 hover:bg-gray-100 transition-colors rounded-full text-black"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="space-y-6 pt-6">
            {filters.map((filter, index) => (
              <div key={index} className="space-y-3">
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-brand-orange">
                  {filter.label}
                </label>
                <CustomDropdown
                  label={filter.label}
                  options={filter.options}
                  value={filter.value}
                  onChange={filter.onChange}
                />
              </div>
            ))}
          </div>

          <button
            onClick={onReset}
            className="w-full py-4 px-4 text-[10px] font-black uppercase tracking-[0.2em] bg-gray-50 hover:bg-black text-gray-500 hover:text-white border border-gray-100 transition-all duration-300 mt-8 rounded-sm"
          >
            {t('common.clearFilters')}
          </button>
        </div>
      </aside>
    </>
  );
};

export default InventorySidebar;
