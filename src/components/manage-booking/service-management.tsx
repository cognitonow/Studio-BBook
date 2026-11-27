
'use client';

import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Service} from '@/lib/types';
import {AddServiceDialog} from './add-service-dialog';
import {EditServiceDialog} from './edit-service-dialog';

interface ServiceManagementProps {
    services: Service[];
    providerId: string;
    onAddService: (service: Omit<Service, 'id'>) => void;
    onUpdateService: (service: Service) => void;
    onDeleteService: (serviceId: string) => void;
}

export function ServiceManagement({services, providerId, onAddService, onUpdateService, onDeleteService}: ServiceManagementProps) {
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const handleEditClick = (service: Service) => {
    setSelectedService(service);
    setEditDialogOpen(true);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Manage Services</CardTitle>
        <Button onClick={() => setAddDialogOpen(true)}>Add Service</Button>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {services.map((service) => (
            <li key={service.id} className="flex justify-between items-center p-2 border rounded">
              <div>
                <p className="font-semibold">{service.name}</p>
                <p className="text-sm text-gray-500">{service.description}</p>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={() => handleEditClick(service)}>Edit</Button>
                <Button variant="destructive" size="sm" onClick={() => onDeleteService(service.id)}>Delete</Button>
              </div>
            </li>
          ))}
        </ul>
        <AddServiceDialog
          isOpen={isAddDialogOpen}
          onClose={() => setAddDialogOpen(false)}
          onAddService={onAddService}
        />
        {selectedService && (
          <EditServiceDialog
            isOpen={isEditDialogOpen}
            onClose={() => setEditDialogOpen(false)}
            onUpdateService={onUpdateService}
            service={selectedService}
          />
        )}
      </CardContent>
    </Card>
  );
}
