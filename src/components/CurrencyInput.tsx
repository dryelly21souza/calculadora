import React from 'react';

interface CurrencyInputProps {
  value: number;
  onChange: (val: number) => void;
  className?: string;
  placeholder?: string;
  required?: boolean;
  id?: string;
  autoFocus?: boolean;
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  value,
  onChange,
  className = '',
  placeholder = 'R$ 0,00',
  required,
  id,
  autoFocus,
}) => {
  const formatBRL = (num: number) => {
    return num.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawDigits = e.target.value.replace(/\D/g, '');
    if (!rawDigits) {
      onChange(0);
      return;
    }
    const cents = parseInt(rawDigits, 10);
    onChange(cents / 100);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    // Place cursor at the end on mobile/desktop tap
    const valLength = e.target.value.length;
    e.target.setSelectionRange(valLength, valLength);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      id={id}
      autoFocus={autoFocus}
      required={required}
      value={value > 0 ? formatBRL(value) : 'R$ 0,00'}
      onChange={handleChange}
      onFocus={handleFocus}
      placeholder={placeholder}
      className={`select-none ${className}`}
    />
  );
};
