'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProviderSignUpStore } from '@/hooks/use-provider-signup-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { ArrowRight } from 'lucide-react';
import { Availability, TimeSlot } from '@/lib/types';

const daysOfWeek: Exclude<keyof Availability, 'exceptions'>[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function AvailabilityPage() {
  const router = useRouter();
  const { availability, setAvailability } = useProviderSignUpStore();
  
  const [localAvailability, setLocalAvailability] = useState<Availability>(availability);
  const [error, setError] = useState('');

  const handleDayToggle = (day: Exclude<keyof Availability, 'exceptions'>) => {
    setLocalAvailability(prev => {
      const newAvailability = { ...prev };
      if (newAvailability[day]) {
        delete newAvailability[day];
      } else {
        newAvailability[day] = [{ startTime: '09:00', endTime: '17:00' }];
      }
      return newAvailability;
    });
  };

  const handleTimeChange = (day: Exclude<keyof Availability, 'exceptions'>, type: 'startTime' | 'endTime', value: string) => {
    setLocalAvailability(prev => {
        const daySlots = prev[day] as TimeSlot[] | undefined;
        if (!daySlots) return prev;

        const newSlots = [...daySlots];
        newSlots[0] = { ...newSlots[0], [type]: value };

        return {
            ...prev,
            [day]: newSlots,
        };
    });
  };

  const handleNext = () => {
    if (Object.keys(localAvailability).filter(k => k !== 'exceptions').length === 0) {
      setError('Please select at least one available day.');
      return;
    }

    for (const day of daysOfWeek) {
        if (Object.prototype.hasOwnProperty.call(localAvailability, day)) {
            const slots = localAvailability[day] as TimeSlot[];
            for (const slot of slots) {
                if (!slot.startTime || !slot.endTime) {
                    setError(`Please set a start and end time for ${day}.`);
                    return;
                }

                const startParts = slot.startTime.split(':');
                const endParts = slot.endTime.split(':');
                
                if (startParts.length !== 2 || endParts.length !== 2) {
                    setError(`Invalid time format for ${day}.`);
                    return;
                }
                
                const startMinutes = parseInt(startParts[0], 10) * 60 + parseInt(startParts[1], 10);
                const endMinutes = parseInt(endParts[0], 10) * 60 + parseInt(endParts[1], 10);
                
                if (isNaN(startMinutes) || isNaN(endMinutes)) {
                    setError(`Invalid time values for ${day}.`);
                    return;
                }

                if (startMinutes >= endMinutes) {
                    setError(`Start time must be before end time for ${day}.`);
                    return;
                }
            }
        }
    }

    setError('');
    setAvailability(localAvailability);
    router.push('/auth/provider-signup/portfolio');
  };

  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] py-12 px-4">
      <div className="w-full max-w-2xl">
        <Progress value={75} className="mb-4" />
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold font-headline">Set Your Weekly Availability</CardTitle>
            <CardDescription>
              Let clients know when you&apos;re available. You can always adjust this later.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              {daysOfWeek.map(day => {
                const daySlots = localAvailability[day] as TimeSlot[] | undefined;
                const isAvailable = !!daySlots;

                return (
                  <div key={day} className="flex flex-col space-y-2 rounded-md border p-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={`check-${day}`} className="text-lg font-medium">
                        {day.charAt(0).toUpperCase() + day.slice(1)}
                      </Label>
                      <Checkbox
                        id={`check-${day}`}
                        checked={isAvailable}
                        onCheckedChange={() => handleDayToggle(day)}
                      />
                    </div>
                    {isAvailable && daySlots && daySlots[0] && (
                      <div className="grid grid-cols-2 gap-4 pt-2">
                        <div>
                          <Label htmlFor={`start-${day}`}>Start Time</Label>
                          <Input
                            id={`start-${day}`}
                            type="time"
                            value={daySlots[0].startTime ?? ''}
                            onChange={e => handleTimeChange(day, 'startTime', e.target.value)}
                          />
                        </div>
                        <div>
                          <Label htmlFor={`end-${day}`}>End Time</Label>
                          <Input
                            id={`end-${day}`}
                            type="time"
                            value={daySlots[0].endTime ?? ''}
                            onChange={e => handleTimeChange(day, 'endTime', e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div className="flex justify-between">
                <Button variant="outline" onClick={() => router.back()}>
                    Back
                </Button>
                <Button size="lg" onClick={handleNext}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
