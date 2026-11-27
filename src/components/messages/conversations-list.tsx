import type {Conversation} from '@/lib/types';

interface ConversationsListProps {
  conversations: Conversation[];
  onSelectConversation: (conversation: Conversation) => void;
  activeConversationId?: string | null;
}

export const ConversationsList = ({conversations, onSelectConversation, activeConversationId}: ConversationsListProps) => {
  return (
    <div className="overflow-y-auto">
      {conversations.map((c) => {
        return (
          <button
            key={c.id}
            type="button"
            className={`w-full text-left p-4 cursor-pointer hover:bg-gray-100 ${c.id === activeConversationId ? 'bg-gray-200' : ''}`}
            onClick={() => onSelectConversation(c)}
            aria-current={c.id === activeConversationId ? "true" : undefined}
          >
            <div className="font-bold">{c.otherParticipant?.name || 'Unknown User'}</div>
            <div className="text-sm text-gray-500 truncate">{c.lastMessage?.content || 'No messages yet'}</div>
          </button>
        );
      })}
    </div>
  );
};
