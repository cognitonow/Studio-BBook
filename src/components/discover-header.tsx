
'use client';

import {useState} from 'react';
import {useDiscoverStore} from '@/hooks/use-discover-store';
import {Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Button} from '@/components/ui/button';
import {Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose} from '@/components/ui/sheet';
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from '@/components/ui/collapsible';
import {SlidersHorizontal, ChevronsUpDown} from 'lucide-react';

interface FilterControlsProps {
  location: string | null;
  category: string | null;
  service: string | null;
  locations: string[];
  categories: string[];
  services: string[];
  onLocationChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onServiceChange: (value: string) => void;
}

function FilterControls(props: FilterControlsProps) {
  const {
    location,
    category,
    service,
    locations,
    categories,
    services,
    onLocationChange,
    onCategoryChange,
    onServiceChange,
  } = props;
  return (
    <div className="flex flex-wrap -mx-2">
      <div className="w-full md:w-1/3 px-2 mb-4 md:mb-0">
        <label htmlFor="location-filter" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
        <Select onValueChange={onLocationChange} value={location || 'all'}>
          <SelectTrigger id="location-filter">
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="all">All Locations</SelectItem>
            <SelectSeparator />
            {(locations || []).map((loc) => (
              <SelectItem key={loc} value={loc}>{loc}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="w-full md:w-1/3 px-2 mb-4 md:mb-0">
        <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <Select onValueChange={onCategoryChange} value={category || 'all'}>
          <SelectTrigger id="category-filter">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="all">All Categories</SelectItem>
            <SelectSeparator />
            {(categories || []).map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="w-full md:w-1/3 px-2">
        <label htmlFor="service-filter" className="block text-sm font-medium text-gray-700 mb-1">Service</label>
        <Select onValueChange={onServiceChange} value={service || 'all'}>
          <SelectTrigger id="service-filter">
            <SelectValue placeholder="All Services" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="all">All Services</SelectItem>
            <SelectSeparator />
            {(services || []).map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function DiscoverHeader() {
  const [isCollapsibleOpen, setIsCollapsibleOpen] = useState(true);
  const {
    location,
    category,
    service,
    setLocation,
    setCategory,
    setService,
    locations,
    categories,
    services,
  } = useDiscoverStore();

  const handleLocationChange = (value: string) => {
    setLocation(value === 'all' ? null : value);
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value === 'all' ? null : value);
  };

  const handleServiceChange = (value: string) => {
    setService(value === 'all' ? null : value);
  };

  return (
    <div className="mb-8">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">Find Your Perfect Provider</h1>
        <p className="text-xl text-muted-foreground mb-6">Select a location and service to get started.</p>
      </div>

      {/* Desktop Collapsible Filters */}
      <div className="hidden md:block mb-4">
        <Collapsible open={isCollapsibleOpen} onOpenChange={setIsCollapsibleOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-start text-muted-foreground">
              <ChevronsUpDown className="mr-2 h-4 w-4" />
              {isCollapsibleOpen ? 'Hide Filters' : 'Show Filters'}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="pt-4">
              <FilterControls 
                location={location}
                category={category}
                service={service}
                locations={locations}
                categories={categories}
                services={services}
                onLocationChange={handleLocationChange}
                onCategoryChange={handleCategoryChange}
                onServiceChange={handleServiceChange}
              />
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Mobile Sheet Filters */}
      <div className="md:hidden mb-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="w-full justify-start text-muted-foreground">
              <SlidersHorizontal className="mr-2 h-4 w-4" />
                        Filters
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[85%] flex flex-col">
            <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
            <div className="flex-grow py-4">
              <FilterControls
                location={location}
                category={category}
                service={service}
                locations={locations}
                categories={categories}
                services={services}
                onLocationChange={handleLocationChange}
                onCategoryChange={handleCategoryChange}
                onServiceChange={handleServiceChange}
              />
            </div>
            <SheetClose asChild><Button className="w-full">View Results</Button></SheetClose>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
