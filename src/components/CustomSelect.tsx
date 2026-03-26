import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
  /** 'dark' = hero/overlay usage (bg-black, white text), 'light' = form usage (bg-white/gray, dark text) */
  variant?: 'dark' | 'light';
  id?: string;
  required?: boolean;
  name?: string;
  placeholder?: string;
}

const CustomSelect: React.FC<CustomSelectProps> = ({
  value,
  onChange,
  options,
  className = '',
  variant = 'light',
  id,
  required,
  name,
  placeholder,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedLabel = options.find(o => o.value === value)?.label || placeholder || '';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIsOpen(v => !v); }
    if (e.key === 'Escape') setIsOpen(false);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const idx = options.findIndex(o => o.value === value);
      if (idx < options.length - 1) onChange(options[idx + 1].value);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const idx = options.findIndex(o => o.value === value);
      if (idx > 0) onChange(options[idx - 1].value);
    }
  };

  const isDark = variant === 'dark';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Hidden native select for form submission */}
      <select
        id={id}
        name={name}
        required={required}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      {/* Trigger button */}
      <button
        type="button"
        onKeyDown={handleKeyDown}
        onClick={() => setIsOpen(v => !v)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`
          w-full flex items-center justify-between gap-2 px-4 py-3 transition-all duration-200 outline-none focus:ring-2
          ${isDark
            ? 'bg-black/50 text-white border-l border-white/10 hover:bg-brand-orange/20 focus:ring-brand-orange/50 font-heading font-bold text-sm'
            : 'bg-gray-50 border border-gray-200 text-gray-900 rounded-sm hover:border-brand-orange focus:ring-brand-orange/30 focus:border-brand-orange'
          }
        `}
      >
        <span className={`truncate ${!value && placeholder ? (isDark ? 'text-white/40' : 'text-gray-400') : ''}`}>
          {selectedLabel || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''} ${isDark ? 'text-white/50' : 'text-gray-400'}`}
        />
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div
          role="listbox"
          className={`
            absolute z-[200] mt-1 w-full overflow-hidden shadow-2xl
            ${isDark
              ? 'bg-gray-950 border border-white/10 min-w-[140px]'
              : 'bg-white border border-gray-200 rounded-sm'
            }
          `}
        >
          {options.map(option => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => { onChange(option.value); setIsOpen(false); }}
                className={`
                  w-full text-left px-4 py-3 transition-all duration-150 flex items-center justify-between gap-2
                  ${isDark
                    ? isSelected
                      ? 'bg-brand-orange text-white font-bold'
                      : 'text-white hover:bg-brand-orange/20'
                    : isSelected
                      ? 'bg-brand-orange/10 text-brand-orange font-bold border-l-2 border-brand-orange'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-brand-orange'
                  }
                  ${isDark ? 'text-xs font-heading tracking-widest uppercase' : 'text-sm'}
                `}
              >
                <span>{option.label}</span>
                {isSelected && (
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isDark ? 'bg-white' : 'bg-brand-orange'}`} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
