import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter} from '@/components/ui/dialog';
import {Button} from '@/components/ui/button';
import type {User} from '@/lib/types';

interface NewConversationModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: User[];
  onCreateConversation: (contactId: string) => void;
}

export const NewConversationModal = ({isOpen, onClose, contacts, onCreateConversation}: NewConversationModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Start a new conversation</DialogTitle>
          <DialogDescription>
            Select a contact from the list below to start a new private conversation.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {contacts.length > 0 ? (
            <ul>
              {contacts.map((contact) => (
                <li key={contact.uid} className="flex justify-between items-center p-2 hover:bg-gray-100 rounded-md">
                  <span>{contact.name} ({contact.role})</span>
                  <Button onClick={() => onCreateConversation(contact.uid)}>Message</Button>
                </li>
              ))}
            </ul>
          ) : (
            <p>No contacts available to message.</p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
