
import {Calendar, MessageCircle, Star, TrendingUp, Users} from 'lucide-react';
import {Badge, BadgeLevel} from '@/lib/types';

export const allBadges: Badge[] = [
  {
    id: 'booking-master',
    name: 'Booking Master',
    description: 'Rewards providers for the number of completed bookings.',
    icon: Calendar,
    level: BadgeLevel.BRONZE,
  },
  {
    id: 'review-enthusiast',
    name: 'Review Enthusiast',
    description: 'Recognizes providers who consistently receive high ratings.',
    icon: Star,
    level: BadgeLevel.BRONZE,
  },
  {
    id: 'fast-responder',
    name: 'Fast Responder',
    description: 'Highlights providers who are quick to respond to messages.',
    icon: MessageCircle,
    level: BadgeLevel.BRONZE,
  },
  {
    id: 'top-earner',
    name: 'Top Earner',
    description: 'Celebrates providers who have reached significant earning milestones.',
    icon: TrendingUp,
    level: BadgeLevel.BRONZE,
  },
  {
    id: 'playlist-pioneer',
    name: 'Playlist Pioneer',
    description: 'Awarded to providers who are frequently included in user-created playlists.',
    icon: Users,
    level: BadgeLevel.BRONZE,
  },
];
