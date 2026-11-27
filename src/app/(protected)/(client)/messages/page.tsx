
'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useFirebase } from '@/context/firebase-context';
import { getConversations, getMessagesForConversation, sendMessage } from '@/app/actions/messages';
import { Conversation, Message } from '@/lib/types';
import { MessageInput } from '@/components/messages/message-input';
import { AiMessage, ProviderMessage, UserMessage } from '@/components/message-bubbles';

export default function MessagesPage() {
  const { user } = useFirebase();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (user) {
      const fetchConversations = async () => {
        try {
          const convos = await getConversations();
          setConversations(convos);
          if (convos.length > 0 && !selectedConversation) {
            setSelectedConversation(convos[0]);
          }
        } catch (error) {
          console.error('Error fetching conversations:', error);
        }
      };
      fetchConversations();
    }
  }, [user, selectedConversation]);

  useEffect(() => {
    if (selectedConversation) {
      const fetchMessages = async () => {
        try {
          const msgs = await getMessagesForConversation(selectedConversation.id);
          setMessages(msgs);
        } catch (error) {
          console.error('Error fetching messages:', error);
          setMessages([]);
        }
      };
      fetchMessages();
    } else {
      setMessages([]);
    }
  }, [selectedConversation]);

  const handleSendMessage = async () => {
    if (newMessage.trim() && selectedConversation && user && selectedConversation.otherParticipant) {
      setIsSending(true);
      try {
        const sentMessage = await sendMessage({ content: newMessage }, selectedConversation.otherParticipant.id);
        setMessages((prev) => [...prev, sentMessage]);
        setNewMessage('');
      } catch (error) {
        console.error('Error sending message:', error);
      } finally {
        setIsSending(false);
      }
    }
  };

  const currentChatPartner = useMemo(() => {
    return selectedConversation?.otherParticipant;
  }, [selectedConversation]);

  return (
    <div className="container mx-auto max-w-4xl space-y-8 px-4 py-8">
      <h2 className="text-3xl font-bold tracking-tight">Messages</h2>
      <div className="grid grid-cols-[minmax(250px,1fr)_3fr] h-[70vh] border rounded-lg overflow-hidden">
        {/* Conversation List */}
        <div className="flex flex-col border-r border-border bg-muted/50">
          <div className="p-4 border-b border-border">
            <h3 className="text-lg font-semibold">Conversations</h3>
          </div>
          <ul className="overflow-y-auto">
            {conversations.map((convo) => (
              <li key={convo.id}>
                <button
                  type="button"
                  onClick={() => setSelectedConversation(convo)}
                  className={`w-full text-left p-4 hover:bg-muted/50 ${
                    selectedConversation?.id === convo.id ? 'bg-muted' : ''
                  }`}>
                  <p className="font-bold">{convo.otherParticipant?.name || 'Unknown User'}</p>
                  <p className="text-sm text-muted-foreground truncate">{convo.lastMessage?.content || 'No messages yet'}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Main Chat Area */}
        <div className="flex flex-col h-full bg-background text-foreground">
          {selectedConversation && currentChatPartner ? (
            <>
              <div className="p-4 border-b border-border flex items-center">
                <h3 className="text-lg font-semibold">{currentChatPartner.name}</h3>
              </div>

              <div className="flex-1 overflow-y-auto py-4">
                <div className="max-w-[800px] mx-auto w-full px-4 space-y-4">
                  {user && messages.map((msg) => {
                    if (msg.senderId === 'ai') {
                      return <AiMessage key={msg.id} message={msg} activeConversation={selectedConversation} />;
                    }
                    if (msg.senderId === user.uid) {
                      return <UserMessage key={msg.id} message={msg} />;
                    }
                    return <ProviderMessage key={msg.id} message={msg} activeConversation={selectedConversation} />;
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              <MessageInput
                newMessage={newMessage}
                setNewMessage={setNewMessage}
                handleSendMessage={handleSendMessage}
                isSending={isSending}
              />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-muted-foreground">
              <p>Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
