
'use client';

import {useState, useEffect, useCallback} from 'react';
import Link from 'next/link';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Bell, CheckCircle, MessageSquare, XCircle, CreditCard, Star} from 'lucide-react';
import {getNotifications} from '@/app/actions/notifications';
import type {Notification} from '@/lib/types';
import {Button} from '@/components/ui/button';
import {cn} from '@/lib/utils';
import {useUserStore} from '@/hooks/use-user-store';
import {formatDistanceToNow} from 'date-fns';
import { UserRole } from '@/lib/types';


interface NotificationListProps {
  items: Notification[];
  onItemClick: (id: string) => void;
  role: UserRole | 'guest';
}

const NotificationList = ({items, onItemClick, role}: NotificationListProps) => {
  const getIcon = (icon: Notification['icon']) => {
    switch (icon) {
      case 'new-booking':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'cancellation':
        return <XCircle className="h-6 w-6 text-red-500" />;
      case 'message':
        return <MessageSquare className="h-6 w-6 text-primary" />;
      case 'confirmation':
        return <CheckCircle className="h-6 w-6 text-blue-500" />;
      case 'payment':
        return <CreditCard className="h-6 w-6 text-orange-500" />;
      case 'review':
        return <Star className="h-6 w-6 text-yellow-500" />;
      default:
        return <Bell className="h-6 w-6 text-muted-foreground" />;
    }
  };

  const getNotificationLink = (notification: Notification) => {
    if (role === 'provider' && notification.icon === 'message') {
      const clientName = notification.title?.replace('New Message from ', '');
      return `/messages?clientId=${encodeURIComponent(clientName || '')}`;
    }

    if (notification.relatedEntityId) {
      if (notification.icon === 'review' && role === 'provider') {
        return `/provider/${notification.relatedEntityId}`;
      }
      return `/booking/manage/${notification.relatedEntityId}`;
    }

    if (notification.icon === 'message') {
      return '/messages';
    }

    return '#';
  };

  return (
    <div className="space-y-4">
      {items.length > 0 ? (
        items.map((notification) => {
          const isClickable = !!notification.relatedEntityId || notification.icon === 'message';

          const handleClick = () => {
            if (notification.title) {
              console.log(`Notification clicked: ${notification.title}`);
            }
            onItemClick(notification.id);
          };

          const notificationContent = (
            <div
              className={cn(
                  'flex items-start gap-4 p-4 rounded-lg border transition-colors',
                  !notification.isRead ? 'bg-muted/50 border-muted-foreground/20' : 'border-transparent',
                  isClickable && 'hover:bg-accent hover:border-accent-foreground/30 cursor-pointer'
              )}
            >
              <div className="mt-1">{getIcon(notification.icon)}</div>
              <div className="flex-grow">
                <p className="font-semibold">{notification.title}</p>
                <p className="text-sm text-muted-foreground">{notification.description}</p>
                {notification.createdAt && <p className="text-xs text-muted-foreground mt-1">{formatDistanceToNow(new Date(notification.createdAt), {addSuffix: true})}</p>}
              </div>
              {!notification.isRead && <div className="w-2.5 h-2.5 rounded-full bg-primary shrink-0 mt-2"></div>}
            </div>
          );

          if (isClickable) {
            return (
              <Link href={getNotificationLink(notification)} key={notification.id} onClick={handleClick} className="block">
                {notificationContent}
              </Link>
            );
          } else {
            return (
              <div key={notification.id} className="block">
                {notificationContent}
              </div>
            );
          }
        })
      ) : (
        <p className="text-muted-foreground text-center py-8">No new notifications.</p>
      )}
    </div>
  );
};

export function NotificationsPageClient() {
  const {user, isLoading} = useUserStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const isUserAuthenticated = !isLoading && !!user;

  const fetchNotifications = useCallback(async () => {
    // Guard clause to ensure this only runs for authenticated users.
    if (!isUserAuthenticated) {
      setNotifications([]);
      return;
    }
    try {
      const userNotifications = await getNotifications();
      setNotifications(userNotifications);
    } catch (error) {
      console.error('[NotificationsPage] Failed to fetch notifications:', error);
      setNotifications([]); // Clear notifications on error
    }
  }, [isUserAuthenticated]);

  useEffect(() => {
    fetchNotifications();

    // Add a focus listener to refetch notifications when the user returns to the tab.
    window.addEventListener('focus', fetchNotifications);
    return () => {
      window.removeEventListener('focus', fetchNotifications);
    };
  }, [fetchNotifications]);

  const handleItemClick = async (id: string) => {
    // Re-fetch to update UI
  };

  // Return a loading state or a message if the user is not authenticated
  if (isLoading) {
    return <div>Loading notifications...</div>; // You can replace this with a skeleton loader
  }

  if (!isUserAuthenticated) {
    return <p className="text-muted-foreground text-center py-8">Please log in to see your notifications.</p>;
  }

  const role = user?.role;
  const listRole: UserRole | 'guest' = role === UserRole.Provider ? UserRole.Provider : (role === UserRole.User ? UserRole.User : 'guest');

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="max-w-[800px] mx-auto">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <Bell className="w-6 h-6" />
                  Recent Updates
                </CardTitle>
                <CardDescription>Stay up-to-date with your bookings and messages.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <NotificationList items={notifications} onItemClick={handleItemClick} role={listRole} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
