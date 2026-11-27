
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

// Re-introduce type-safety with a const assertion and a derived union type
const serviceCategories = [
  'Hair',
  'Nails',
  'Skin Care',
  'Makeup',
  'Massage',
  'Wellness',
] as const;

type ServiceCategory = typeof serviceCategories[number];

export default function ServicesPage() {
  const [selectedServices, setSelectedServices] = useState<ServiceCategory[]>([]);
  const router = useRouter();
  const { toast } = useToast();

  const handleServiceToggle = (service: ServiceCategory) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    );
  };

  const handleSubmit = () => {
    if (selectedServices.length === 0) {
      toast({
        title: 'No services selected',
        description: 'Please select at least one service to offer.',
        variant: 'destructive',
      });
      return;
    }
    // Here you would typically save the selected services to your backend
    console.log('Selected services:', selectedServices);
    router.push('/auth/provider-signup/availability');
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">What services will you offer?</h1>
      <p className="text-muted-foreground mb-8">
        Select all that apply. You can add more details and specific services later.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {serviceCategories.map((service) => (
          <div key={service}>
            <Checkbox
              id={service}
              checked={selectedServices.includes(service)}
              onCheckedChange={() => handleServiceToggle(service)}
              className="hidden"
            />
            <Label
              htmlFor={service}
              className={`block p-6 border rounded-lg cursor-pointer transition-colors ${
                selectedServices.includes(service)
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-accent'
              }`}
            >
              <span className="font-semibold text-lg">{service}</span>
            </Label>
          </div>
        ))}
      </div>

      <div className="mt-12 flex justify-end">
        <Button onClick={handleSubmit}>Continue</Button>
      </div>
    </div>
  );
}
