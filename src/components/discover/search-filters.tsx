
'use client';

import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

interface SearchFiltersProps {
  onSearch: (query: string) => void;
}

export function SearchFilters({ onSearch }: SearchFiltersProps) {
  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      <Input
        type="search"
        placeholder="Search by name, specialty..."
        className="pl-10 pr-4 py-2 w-full border rounded-md"
        onChange={(e) => onSearch(e.target.value)}
      />
    </div>
  );
}
