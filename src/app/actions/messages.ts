'use server';

import 'firebase-admin';
import { getDb } from '@/lib/firebase-server';
import { getAuthenticatedUser } from '@/lib/auth-server';
import { Conversation, Message } from '@/lib/types';
import { FieldValue, QueryDocumentSnapshot } from 'firebase-admin/firestore';

// Create a new conversation, ensuring no duplicates are made
export async function createConversation(participantIds: string[]): Promise<string> {
  const currentUserId = await getAuthenticatedUser();
  if (!currentUserId) {
    throw new Error('User is not authenticated.');
  }

  const uniqueParticipantIds = [...new Set([...participantIds, currentUserId])].sort();

  if (uniqueParticipantIds.length < 2) {
    throw new Error('A conversation requires at least two unique participants.');
  }

  const db = await getDb();
  const q = db.collection('conversations').where('participantIds', '==', uniqueParticipantIds);
  const querySnapshot = await q.get();

  if (!querySnapshot.empty) {
    return querySnapshot.docs[0].id;
  }

  for (const pId of uniqueParticipantIds) {
    if (typeof pId !== 'string' || pId.trim() === '') {
      throw new Error('Participant IDs must be non-empty strings.');
    }
  }
  
  const userDocs = await Promise.all(uniqueParticipantIds.map(id => db.collection('users').doc(id).get()));
  const providerDocs = await Promise.all(uniqueParticipantIds.map(id => db.collection('providers').doc(id).get()));
  
  for (let i = 0; i < uniqueParticipantIds.length; i++) {
    if (!userDocs[i].exists && !providerDocs[i].exists) {
      throw new Error(`Participant with ID ${uniqueParticipantIds[i]} does not exist.`);
    }
  }

  const conversationRef = db.collection('conversations');
  const newConversation = {
    participantIds: uniqueParticipantIds,
    createdAt: FieldValue.serverTimestamp(),
  };
  const docRef = await conversationRef.add(newConversation);
  return docRef.id;
}

// Get all conversations for a user
export async function getConversations(): Promise<Conversation[]> {
  const userId = await getAuthenticatedUser();
  if (!userId) {
    return [];
  }

  const db = await getDb();
  const q = db.collection('conversations').where('participantIds', 'array-contains', userId);
  const querySnapshot = await q.get();
  const conversations: Conversation[] = [];

  for (const document of querySnapshot.docs) {
    const convoData = document.data();
    const otherParticipantIds = convoData.participantIds.filter((p: string) => p !== userId);

    const lastMessage = convoData.lastMessage ? {
      ...convoData.lastMessage,
      createdAt: convoData.lastMessage.createdAt?.toDate().toISOString(),
    } : undefined;

    let conversation: Partial<Conversation> = {
      id: document.id,
      participantIds: convoData.participantIds,
      createdAt: convoData.createdAt,
      lastMessage,
    };

    if (otherParticipantIds.length === 1) {
      const otherParticipantId = otherParticipantIds[0];
      const userDoc = await db.collection('users').doc(otherParticipantId).get();
      const providerDoc = await db.collection('providers').doc(otherParticipantId).get();

      let participantName = 'Unknown User';
      let participantAvatar = '';

      if (userDoc.exists) {
        participantName = userDoc.data()?.name || participantName;
        participantAvatar = userDoc.data()?.profilePictureUrl || '';
      } else if (providerDoc.exists) {
        participantName = providerDoc.data()?.name || participantName;
        participantAvatar = providerDoc.data()?.profilePictureUrl || '';
      }

      conversation.otherParticipant = {
        id: otherParticipantId,
        name: participantName,
        profilePictureUrl: participantAvatar,
      };
      conversations.push(conversation as Conversation);
    } else if (otherParticipantIds.length > 1) {
      const participantDetails = await Promise.all(
        otherParticipantIds.map(async (id: string) => {
          const userDoc = await db.collection('users').doc(id).get();
          if (userDoc.exists) return { name: userDoc.data()?.name || 'Unknown' };
          const providerDoc = await db.collection('providers').doc(id).get();
          if (providerDoc.exists) return { name: providerDoc.data()?.name || 'Unknown' };
          return { name: 'Unknown' };
        })
      );
      
      conversation.otherParticipant = {
        id: document.id,
        name: participantDetails.map(p => p.name).join(', '),
        profilePictureUrl: '', 
      };
      conversations.push(conversation as Conversation);
    } else {
      console.warn(`Conversation ${document.id} involves only the current user.`);
    }
  }

  return conversations.sort((a, b) => {
    if (!a.lastMessage?.createdAt && !b.lastMessage?.createdAt) return 0;
    if (!a.lastMessage?.createdAt) return 1;
    if (!b.lastMessage?.createdAt) return -1;
    return new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime();
  });
}


// Get all messages for a specific conversation
export async function getMessagesForConversation(conversationId: string): Promise<Message[]> {
  const userId = await getAuthenticatedUser();
  if (!userId) {
    return [];
  }

  const db = await getDb();
  const conversationRef = db.collection('conversations').doc(conversationId);
  const conversationDoc = await conversationRef.get();

  if (!conversationDoc.exists) {
    throw new Error('Conversation not found.');
  }

  const conversationData = conversationDoc.data();
  if (!conversationData?.participantIds.includes(userId)) {
    throw new Error('User is not authorized to view this conversation.');
  }
  
  const messagesRef = db.collection('conversations').doc(conversationId).collection('messages');
  const q = messagesRef.orderBy('createdAt', 'asc');
  const querySnapshot = await q.get();
  return querySnapshot.docs.map((doc: QueryDocumentSnapshot) => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data?.createdAt?.toDate().toISOString(),
    } as Message
  });
}

// Send a new message in a conversation
export async function sendMessage(messageData: { content: string, bookingId?: string }, conversationId: string): Promise<Message> {
  const currentUserId = await getAuthenticatedUser();
  if (!currentUserId) {
    throw new Error('User is not authenticated.');
  }

  const {content, bookingId} = messageData;

  if (!conversationId) {
    throw new Error('Conversation ID is required to send a message.');
  }

  const db = await getDb();
  const conversationRef = db.collection('conversations').doc(conversationId);
  const conversationDoc = await conversationRef.get();

  if (!conversationDoc.exists) {
    throw new Error('Conversation not found.');
  }

  const conversationData = conversationDoc.data();
  const participantIds = conversationData?.participantIds;

  if (!Array.isArray(participantIds) || !participantIds.includes(currentUserId)) {
    throw new Error('User not authorized to send messages to this conversation.');
  }

  const messagesRef = db.collection('conversations').doc(conversationId).collection('messages');
  const newMessage = {
    conversationId,
    senderId: currentUserId,
    content,
    createdAt: FieldValue.serverTimestamp(),
    isRead: false,
    ...(bookingId && {bookingId}),
  };

  const messageDocRef = await messagesRef.add(newMessage);

  await conversationRef.update({
    lastMessage: {
      content,
      createdAt: FieldValue.serverTimestamp(),
      senderId: currentUserId,
    },
  });

  const sentMessage: Message = {
    id: messageDocRef.id,
    content: newMessage.content,
    senderId: newMessage.senderId,
    createdAt: new Date().toISOString(),
    conversationId: newMessage.conversationId,
    isRead: newMessage.isRead,
  };

  return sentMessage;
}
