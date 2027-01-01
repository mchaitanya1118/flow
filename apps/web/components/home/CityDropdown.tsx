'use client';

import React from 'react';
import { MapPin } from 'lucide-react';
import { SelectMenu } from './SelectMenu';

interface CityDropdownProps<T extends string> {
  value: T;
  options: readonly T[];
  onChange: (city: T) => void;
  testId?: string;
  className?: string;
}

/** City picker used in the hero search bar and the Buy page. */
export function CityDropdown<T extends string>({ value, options, onChange, testId, className = 'sm:mr-2' }: CityDropdownProps<T>) {
  return (
    <SelectMenu
      name="City"
      icon={MapPin}
      value={value}
      options={options.map((c) => ({ value: c, label: c }))}
      onChange={onChange}
      testId={testId}
      className={className}
      buttonClassName="sm:w-auto"
    />
  );
}
