
'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/providers?query=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="container mx-auto p-4 text-center">
      <h1 className="text-3xl font-bold mb-4">Find Your Perfect Service Provider</h1>
      <form onSubmit={handleSearch} className="flex justify-center">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="p-2 border rounded-l-md w-1/2"
          placeholder="Search for services, providers, or locations..."
        />
        <button type="submit" className="p-2 bg-blue-500 text-white rounded-r-md">Search</button>
      </form>
    </div>
  );
}
