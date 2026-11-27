
import {type ClassValue, clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';
import {BadgeLevel} from './types';
import type {Notification} from '@/lib/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const serializeFirestoreTimestamps = (data: unknown): unknown => {
  if (data === null || data === undefined) {
    return data;
  }

  if (typeof data !== 'object') {
    return data;
  }

  // Firestore Timestamps have toDate method
  if (typeof (data as { toDate?: () => Date }).toDate === 'function') {
    return (data as { toDate: () => Date }).toDate().toISOString();
  }

  if (Array.isArray(data)) {
    return data.map(serializeFirestoreTimestamps);
  }

  const newObj: { [key: string]: unknown } = {};
  for (const key in data as object) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      newObj[key] = serializeFirestoreTimestamps((data as Record<string, unknown>)[key]);
    }
  }

  return newObj;
};

export const getBadgeLevelName = (level: BadgeLevel): string => {
  return level.toString();
};

export const getNotificationLink = (notification: Notification): string => {
  // Based on the notification type, we can return a more specific link
  // For now, we'll just return the notifications page
  return '/notifications';
};
