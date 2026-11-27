
'use client';

import {useState} from 'react';
import {useUserStore} from '@/hooks/use-user-store';
import {createBooking} from '@/app/actions/mutations';
import {Button} from '@/components/ui/button';

export default function BookPage({params}: { params: { providerId: string } }) {
  const {user} = useUserStore();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const handleBooking = async () => {
    if (!user) {
      alert('You must be logged in to book.');
      return;
    }

    try {
      await createBooking({
        providerId: params.providerId,
        clientId: user.uid,
        startTime: new Date(`${date}T${time}`).toISOString(),
        endTime: new Date(new Date(`${date}T${time}`).getTime() + 60 * 60 * 1000).toISOString(), // Placeholder for an hour
        serviceId: 'some-service-id', // This should be dynamically selected
        totalPrice: 50, // This should come from the selected service
      });
      alert('Booking successful!');
    } catch (error) {
      console.error('Booking failed:', error);
      alert('Booking failed. Please try again.');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Book an Appointment</h1>
      <div className="space-y-4">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="p-2 border rounded" />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="p-2 border rounded" />
        <Button onClick={handleBooking}>Confirm Booking</Button>
      </div>
    </div>
  );
}
