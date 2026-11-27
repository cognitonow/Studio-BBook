'use client';

import {Avatar, AvatarFallback, AvatarImage} from '@/components/ui/avatar';
import {Button} from '@/components/ui/button';
import {Sparkles} from 'lucide-react';
import type {Message, Conversation, Booking} from '@/lib/types';
import {UserRole} from '@/lib/types';
import {cn} from '@/lib/utils';
import Link from 'next/link';
import {getBookingById} from '@/lib/data';
import {useEffect, useState} from 'react';
import {useUserStore} from '@/hooks/use-user-store';

interface MessageProps {
    message: Message;
}

interface UserMessageProps extends MessageProps {}

interface ProviderMessageProps extends MessageProps {
    activeConversation: Conversation;
}

interface AiMessageProps extends MessageProps {
    activeConversation: Conversation;
}

export const UserMessage = ({message}: UserMessageProps) => {
  const {user} = useUserStore();
  return (
    <div className="flex items-end gap-3 justify-end">
      <div className="flex flex-col gap-1 items-end">
        <div className={cn(
            'rounded-lg px-4 py-3 max-w-md',
            'bg-primary text-primary-foreground'
        )}>
          <p className="text-sm">{message.content}</p>
        </div>
      </div>
      <Avatar className="w-8 h-8">
        <AvatarImage src={user?.profilePictureUrl} />
        <AvatarFallback>{(user?.name || 'U').charAt(0)}</AvatarFallback>
      </Avatar>
    </div>
  );
};

export const ProviderMessage = ({message, activeConversation}: ProviderMessageProps) => {
  const otherParticipant = activeConversation.otherParticipant;

  return (
    <div className="flex items-end gap-3">
      <Avatar className="w-8 h-8">
        <AvatarImage src={otherParticipant?.profilePictureUrl} />
        <AvatarFallback>{(otherParticipant?.name || 'P').charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-1 items-start">
        <div className="rounded-lg px-4 py-3 max-w-md bg-muted">
          <p className="text-sm">{message.content}</p>
        </div>
      </div>
    </div>
  );
};


export const AiMessage = ({message, activeConversation}: AiMessageProps) => {
  const [booking, setBooking] = useState<Booking | null>(null);
  const {user} = useUserStore();
  const otherParticipant = activeConversation.otherParticipant;

  useEffect(() => {
    if (message.bookingId) {
      getBookingById(message.bookingId).then(setBooking);
    }
  }, [message.bookingId]);

  const showButton = booking && ['pending', 'confirmed'].includes(booking.status);

  return (
    <div className="flex items-end gap-3">
      <Avatar className="w-8 h-8">
        <AvatarImage src={otherParticipant?.profilePictureUrl} />
        <AvatarFallback>{(otherParticipant?.name || 'P').charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-1 items-start">
        <div className="rounded-lg px-4 py-3 max-w-md bg-purple-100 border border-purple-200 text-purple-900">
          <p className="text-sm">{message.content}</p>
          {showButton && booking && (
            <Button asChild size="sm" className="mt-3 bg-purple-600 hover:bg-purple-700 text-white">
              <Link href={`/booking/manage/${booking.id}`}>
                {user?.role === UserRole.User && booking.status === 'pending' ? 'Review & Pay' : 'Manage Booking'}
              </Link>
            </Button>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-purple-600 pl-2">
          <Sparkles className="w-3 h-3" />
          <span>Sent by AI Assistant</span>
        </div>
      </div>
    </div>
  );
};
