
'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {Button} from '@/components/ui/button';
import {Bell} from 'lucide-react';
import {useQuery, useMutation, useQueryClient} from '@tanstack/react-query';
import {getNotifications} from '@/app/actions/notifications';
import {useUserStore} from '@/hooks/use-user-store';
import Link from 'next/link';
import {getNotificationLink} from '@/lib/utils';
import type {Notification} from '@/lib/types';
import {formatDistanceToNow} from 'date-fns';

function NotificationItem({notification}: {notification: Notification}) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => console.log(`Notification ${notification.id} clicked`),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['notifications']});
    },
  });

  const handleClick = () => {
    mutation.mutate();
  };

  return (
    <Link href={getNotificationLink(notification)} onClick={handleClick}>
      <div className="p-2 hover:bg-accent rounded-md">
        <p className="font-semibold">{notification.title}</p>
        <p className="text-sm text-muted-foreground">{notification.message}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {formatDistanceToNow(new Date(notification.createdAt), {addSuffix: true})}
        </p>
      </div>
    </Link>
  );
}

export function NotificationsDropdown() {
  const {user} = useUserStore();

  const {data: notifications, isLoading} = useQuery({
    queryKey: ['notifications'],
    queryFn: () => getNotifications(),
    enabled: !!user,
  });

  const unreadCount = notifications?.filter((n: Notification) => !n.isRead).length || 0;

  const renderContent = () => {
    if (isLoading) {
      return <div className="p-4 text-center text-sm text-muted-foreground">Loading...</div>;
    }

    if (notifications && notifications.length > 0) {
      return (
        <div className="max-h-96 overflow-y-auto">
          {notifications.map((notification: Notification) => (
            <NotificationItem key={notification.id} notification={notification} />
          ))}
        </div>
      );
    }

    return <div className="p-4 text-center text-sm text-muted-foreground">No new notifications.</div>;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
              {unreadCount}
            </span>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {renderContent()}
        <DropdownMenuSeparator />
        <Link href="/notifications">
          <Button variant="ghost" className="w-full">View all notifications</Button>
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
