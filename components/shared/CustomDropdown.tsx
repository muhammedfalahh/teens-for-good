import React, { useState, useRef, useEffect } from 'react';

interface Option {
  value: string | number;
  label: React.ReactNode;
}

interface CustomDropdownProps {
  options: Option[];
  value: string | number | null;
  onChange: (value: string | number) => void;
  placeholder?: string;
  className?: string;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({ options, value, onChange, placeholder = "Select an option", className = '' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (optionValue: string | number) => {
        onChange(optionValue);
        setIsOpen(false);
    };

    const selectedOption = options.find(option => option.value === value);
    const displayLabel = selectedOption ? selectedOption.label : placeholder;

    const baseClasses = "block w-full px-4 py-3 text-sm text-left text-[var(--text-primary)] bg-gray-100/80 border border-gray-300 rounded-lg focus:ring-2 focus:ring-offset-1 focus:ring-[var(--primary-accent)] focus:border-[var(--primary-accent)] transition-all duration-200 shadow-sm";

    return (
        <div className="relative" ref={dropdownRef}>
            <button type="button" onClick={() => setIsOpen(!isOpen)} className={`${baseClasses} ${className} flex items-center justify-between`}>
                <span className="truncate">{displayLabel}</span>
                <svg className={`h-5 w-5 text-gray-500 transform transition-transform duration-200 flex-shrink-0 ml-2 ${isOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
            </button>
            {isOpen && (
                <div className="absolute z-20 mt-1 w-full bg-white shadow-lg border rounded-md max-h-60 overflow-auto animate-fadeIn" style={{ animationDuration: '200ms' }}>
                    <ul className="py-1">
                        {options.map(option => (
                            <li key={option.value} onClick={() => handleSelect(option.value)} className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--primary-accent)] hover:text-white cursor-pointer transition-colors">
                                {option.label}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default CustomDropdown;
