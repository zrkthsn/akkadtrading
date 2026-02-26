import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface CustomDropdownProps {
    label: string;
    options: string[];
    value: string;
    onChange: (value: string) => void;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({
    label,
    options,
    value,
    onChange,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const displayValue = value === 'all' ? `All ${label}` : value;

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-between bg-gray-50 border transition-all duration-300 px-4 py-3 rounded-sm group
          ${isOpen ? 'border-brand-orange ring-1 ring-brand-orange/20 shadow-lg bg-white' : 'border-gray-100 hover:border-gray-300 hover:bg-white'}`}
            >
                <span className={`text-sm font-bold tracking-wide transition-colors ${isOpen || value !== 'all' ? 'text-gray-900' : 'text-gray-500'}`}>
                    {displayValue}
                </span>
                <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ${isOpen ? 'rotate-180 text-brand-orange' : 'text-gray-400 group-hover:text-gray-600'}`}
                />
            </button>

            {/* Dropdown Menu */}
            <div
                className={`absolute left-0 right-0 mt-2 bg-white border border-gray-100 shadow-2xl rounded-sm z-[100] transition-all duration-300 origin-top
          ${isOpen ? 'opacity-100 scale-100 translate-y-0 visible' : 'opacity-0 scale-95 -translate-y-2 invisible pointer-events-none'}`}
            >
                <div className="max-h-64 overflow-y-auto py-1 custom-scrollbar">
                    {options.map((option) => (
                        <button
                            key={option}
                            type="button"
                            onClick={() => {
                                onChange(option);
                                setIsOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-4 py-3 text-sm transition-all duration-200 hover:bg-gray-50 group
                ${value === option ? 'bg-orange-50 text-brand-orange font-black' : 'text-gray-700 font-bold'}`}
                        >
                            <span className="truncate">
                                {option === 'all' ? `All ${label}` : option}
                            </span>
                            {value === option && (
                                <Check className="h-4 w-4 text-brand-orange animate-in fade-in zoom-in duration-300" />
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CustomDropdown;
