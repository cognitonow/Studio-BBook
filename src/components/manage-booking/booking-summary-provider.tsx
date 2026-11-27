
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Booking, User, Service } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { getUserById } from '@/app/actions/user';
import { getServicesByIds } from '@/lib/data';

interface BookingSummaryProviderProps {
    booking: Booking;
    onConfirm: (bookingId: string) => void;
    onCancel: (bookingId: string) => void;
}

export function BookingSummaryProvider({ booking, onConfirm, onCancel }: BookingSummaryProviderProps) {
    const [client, setClient] = useState<User | null>(null);
    const [service, setService] = useState<Service | null>(null);

    useEffect(() => {
        async function fetchData() {
            const clientData = await getUserById(booking.clientId);
            setClient(clientData);

            const serviceData = await getServicesByIds([booking.serviceId]);
            if (serviceData.length > 0) {
                setService(serviceData[0]);
            }
        }

        fetchData();
    }, [booking.clientId, booking.serviceId]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Booking Request</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col space-y-4">
                    <div className="flex justify-between">
                        <span className="font-semibold">Client:</span>
                        <span>{client?.name || 'Loading...'}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-semibold">Service:</span>
                        <span>{service?.name || 'Loading...'}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-semibold">Date:</span>
                        <span>{new Date(booking.startTime).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-semibold">Time:</span>
                        <span>{new Date(booking.startTime).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex justify-end space-x-2 mt-4">
                        {booking.status === 'pending' && (
                            <>
                                <Button variant="outline" onClick={() => onConfirm(booking.id)}>Confirm</Button>
                                <Button variant="destructive" onClick={() => onCancel(booking.id)}>Cancel</Button>
                            </>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
