
'use client';

import {useState} from 'react';
import {BookingSummaryProvider} from './booking-summary-provider';
import {ServiceManagement} from './service-management';
import {confirmBooking, cancelBooking, addService, updateService, deleteService} from '@/app/actions/mutations';
import {Booking, Service, Provider} from '@/lib/types';

interface ManageBookingPageProviderProps {
    initialBookings: Booking[];
    initialServices: Service[];
    provider: Provider;
}

export function ManageBookingPageProvider({initialBookings, initialServices, provider}: ManageBookingPageProviderProps) {
  const [bookings, setBookings] = useState(initialBookings);
  const [services, setServices] = useState(initialServices);

  const handleConfirmBooking = async (bookingId: string) => {
    const updatedBooking = await confirmBooking(bookingId);
    if (updatedBooking != null) {
      setBookings(bookings.map((b) => b.id === bookingId ? updatedBooking : b));
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    const updatedBooking = await cancelBooking(bookingId);
    if (updatedBooking != null) {
      setBookings(bookings.map((b) => b.id === bookingId ? updatedBooking : b));
    }
  };

  const handleAddService = async (service: Omit<Service, 'id'>) => {
    const newService = await addService(service);
    setServices([...services, newService]);
  };

  const handleUpdateService = async (service: Service) => {
    try {
        const updated = await updateService(provider.id, service.id, service);
        if (updated != null) {
            setServices(services.map((s) => s.id === service.id ? updated : s));
        }
    } catch (error) {
        console.error("Failed to update service:", error);
        // Here you would typically show a toast or notification to the user
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    try {
        await deleteService(provider.id, serviceId);
        setServices(services.filter((s) => s.id !== serviceId));
    } catch (error) {
        console.error("Failed to delete service:", error);
        // Here you would typically show a toast or notification to the user
    }
  };

  return (
    <div className="container mx-auto p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4">Booking Requests</h2>
          {bookings.filter((b) => b.status === 'pending').map((booking) => (
            <BookingSummaryProvider
              key={booking.id}
              booking={booking}
              onConfirm={handleConfirmBooking}
              onCancel={handleCancelBooking}
            />
          ))}
        </div>
        <div>
          <ServiceManagement
            services={services}
            onAddService={handleAddService}
            onUpdateService={handleUpdateService}
            onDeleteService={handleDeleteService}
            providerId={provider.id}
          />
        </div>
      </div>
    </div>
  );
}
