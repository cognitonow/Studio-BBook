'use client';

import type {Message, Conversation} from '@/lib/types';
import {UserMessage, ProviderMessage, AiMessage} from '@/components/message-bubbles';
import {useUserStore} from '@/hooks/use-user-store';

interface MessageDisplayProps {
  messages: Message[];
  activeConversation: Conversation;
}

export const MessageDisplay = ({messages, activeConversation}: MessageDisplayProps) => {
  const {user} = useUserStore();

  if (!user) return null;

  // Renders a list of messages without any container or styling.
  // The parent component is now responsible for all layout and scrolling.
  return (
    <>
      {messages.map((msg) => {
        if (msg.senderId === 'ai') {
          return <AiMessage key={msg.id} message={msg} activeConversation={activeConversation} />;
        }

        if (msg.senderId === user.uid) {
          return <UserMessage key={msg.id} message={msg} />;
        }

        return <ProviderMessage key={msg.id} message={msg} activeConversation={activeConversation} />;
      })}
    </>
  );
};
