
'use client';

import {useState, useEffect} from 'react';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {Service} from '@/lib/types';

interface EditServiceDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onUpdateService: (service: Service) => void;
    service: Service | null;
}

export function EditServiceDialog({isOpen, onClose, onUpdateService, service}: EditServiceDialogProps) {
  const [editedService, setEditedService] = useState(service);

  useEffect(() => {
    setEditedService(service);
  }, [service]);

  const handleSave = () => {
    if (editedService) {
      onUpdateService(editedService);
      onClose();
    }
  };

  if (!editedService) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Service</DialogTitle>
          <DialogDescription>
            Update the details of your service here. Click save when you are done.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Input
            placeholder="Service Name"
            value={editedService.name}
            onChange={(e) => setEditedService({...editedService, name: e.target.value})}
          />
          <Input
            placeholder="Description"
            value={editedService.description}
            onChange={(e) => setEditedService({...editedService, description: e.target.value})}
          />
          <Input
            type="number"
            placeholder="Price"
            value={editedService.price}
            onChange={(e) => setEditedService({...editedService, price: Number(e.target.value)})}
          />
          <Input
            type="number"
            placeholder="Duration (minutes)"
            value={editedService.duration}
            onChange={(e) => setEditedService({...editedService, duration: Number(e.target.value)})}
          />
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
