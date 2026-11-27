
'use client';

import {useState} from 'react';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {Service, ServiceCategoryEnum} from '@/lib/types';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';

interface AddServiceDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onAddService: (service: Omit<Service, 'id'>) => void;
}

export function AddServiceDialog({isOpen, onClose, onAddService}: AddServiceDialogProps) {
  const [newService, setNewService] = useState<Omit<Service, 'id'>>({
    name: '',
    description: '',
    price: 0,
    duration: 30,
    category: ServiceCategoryEnum.HAIR, // Default category
  });

  const handleSave = () => {
    onAddService(newService);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Service</DialogTitle>
           <DialogDescription>
            Fill in the details of the new service. Click save when you are done.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Input
            placeholder="Service Name"
            value={newService.name}
            onChange={(e) => setNewService({...newService, name: e.target.value})}
          />
          <Input
            placeholder="Description"
            value={newService.description}
            onChange={(e) => setNewService({...newService, description: e.target.value})}
          />
          <Input
            type="number"
            placeholder="Price"
            value={newService.price}
            onChange={(e) => setNewService({...newService, price: Number(e.target.value)})}
          />
          <Input
            type="number"
            placeholder="Duration (minutes)"
            value={newService.duration}
            onChange={(e) => setNewService({...newService, duration: Number(e.target.value)})}
          />
          <Select
            value={newService.category}
            onValueChange={(value: ServiceCategoryEnum) => setNewService({...newService, category: value as ServiceCategoryEnum})}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Category" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(ServiceCategoryEnum).map((category) => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleSave}>Save Service</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
