import {z} from 'zod';

export enum ServiceCategoryEnum {
  HAIR = 'Hair',
  NAILS = 'Nails',
  SKIN = 'Skin',
  WELLNESS = 'Wellness',
  SPA = 'Spa',
  OTHER = 'Other',
}

export enum UserRole {
    User = 'user',
    Provider = 'provider',
    Guest = 'guest',
}

export enum BadgeLevel {
    BRONZE = 'bronze',
    SILVER = 'silver',
    GOLD = 'gold',
}

const LocationSchema = z.object({
  id: z.string(),
  lat: z.number(),
  lng: z.number(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
});

const ServiceSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number().positive(),
  duration: z.number().positive(), // in minutes
  category: z.nativeEnum(ServiceCategoryEnum).optional(),
});

const PortfolioImageSchema = z.object({
  imageUrl: z.string().url(),
  caption: z.string(),
});

const ReviewSchema = z.object({
    id: z.string(),
    providerId: z.string(),
    clientId: z.string(),
    bookingId: z.string(),
    rating: z.number().min(1).max(5),
    comment: z.string(),
    createdAt: z.string(),
    author: z.string(),
    user: z.any().optional(),
    profilePictureUrl: z.string().optional(),
    userName: z.string().optional(),
});

export const BookingSchema = z.object({
  id: z.string(),
  providerId: z.string(),
  clientId: z.string(),
  serviceId: z.string(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  status: z.enum(['confirmed', 'cancelled', 'completed', 'pending', 'review']),
  totalPrice: z.number().positive(),
  createdAt: z.string().datetime(),
}).refine(data => new Date(data.endTime) > new Date(data.startTime), {
  message: "End time must be after start time"
});

const BadgeSchema = z.object({
    id: z.string(),
    name: z.string(),
    icon: z.any().optional(),
    description: z.string().optional(),
    level: z.nativeEnum(BadgeLevel).optional(),
});

const TimeSlotSchema = z.object({
    startTime: z.string(),
    endTime: z.string(),
  });
  
  const AvailabilitySchema = z.object({
    monday: z.array(TimeSlotSchema),
    tuesday: z.array(TimeSlotSchema),
    wednesday: z.array(TimeSlotSchema),
    thursday: z.array(TimeSlotSchema),
    friday: z.array(TimeSlotSchema),
    saturday: z.array(TimeSlotSchema),
    sunday: z.array(TimeSlotSchema),
    exceptions: z.record(z.string(), z.array(TimeSlotSchema)),
  });

// --- Main Provider Schema ---
export const ProviderSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  bio: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
  website: z.string().url().optional(),
  profilePictureUrl: z.string().url(),
  rating: z.number().min(0).max(5).default(0),
  reviewCount: z.number().min(0).default(0),
  isPublic: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  specialties: z.array(z.string()).default([]),
  
  badges: z.array(BadgeSchema).optional().default([]),
  availability: AvailabilitySchema.optional(),
  locations: z.array(LocationSchema).default([]),
  services: z.array(ServiceSchema).default([]),
  portfolio: z.array(PortfolioImageSchema).optional().default([]),
  reviews: z.array(ReviewSchema).optional().default([]),
});

export const UserSchema = z.object({
  id: z.string(),
  uid: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.nativeEnum(UserRole),
  createdAt: z.string(),
  profilePictureUrl: z.string().url().optional(),
  onboardingCompleted: z.boolean().default(false),
  favouriteProviders: z.array(z.string()).optional().default([]),
  badges: z.array(BadgeSchema).optional().default([]),
});

export const MessageSchema = z.object({
    id: z.string(),
    conversationId: z.string(),
    senderId: z.string(),
    content: z.string(),
    createdAt: z.string(),
    isRead: z.boolean(),
    bookingId: z.string().optional(),
    });

export const ConversationSchema = z.object({
    id: z.string(),
    participantIds: z.array(z.string()),
    otherParticipant: z.any().optional(),
    lastMessage: MessageSchema.optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
    });

export const ClientDashboardDataSchema = z.object({
    upcomingBookings: z.array(BookingSchema),
    pastBookings: z.array(BookingSchema),
    favoriteProviders: z.array(ProviderSchema),
    });

const ProviderStatsSchema = z.object({
    totalEarnings: z.object({ value: z.number(), change: z.number() }),
    totalBookings: z.object({ value: z.number(), change: z.number() }),
    averageRating: z.object({ value: z.number(), change: z.number() }),
});

export const ProviderDashboardDataSchema = z.object({
    upcomingBookings: z.array(BookingSchema),
    pastBookings: z.array(BookingSchema),
    clients: z.array(UserSchema.extend({ totalAppointments: z.number(), totalSpent: z.number() })),
    stats: ProviderStatsSchema,
});

export const NotificationSchema = z.object({
    id: z.string(),
    userId: z.string(),
    message: z.string(),
    createdAt: z.string(),
    isRead: z.boolean(),
    title: z.string(),
    description: z.string().optional(),
    icon: z.string().optional(),
    relatedEntityId: z.string().optional(),
    });


// --- TypeScript Types from Zod Schemas ---
export type Provider = z.infer<typeof ProviderSchema>;
export type User = z.infer<typeof UserSchema>;
export type Location = z.infer<typeof LocationSchema>;
export type Service = z.infer<typeof ServiceSchema>;
export type Review = z.infer<typeof ReviewSchema>;
export type Badge = z.infer<typeof BadgeSchema>;
export type Booking = z.infer<typeof BookingSchema>;
export type Message = z.infer<typeof MessageSchema>;
export type Conversation = z.infer<typeof ConversationSchema>;
export type ClientDashboardData = z.infer<typeof ClientDashboardDataSchema>;
export type ProviderDashboardData = z.infer<typeof ProviderDashboardDataSchema>;
export type Notification = z.infer<typeof NotificationSchema>;
export type Availability = z.infer<typeof AvailabilitySchema>;
export type TimeSlot = z.infer<typeof TimeSlotSchema>;
export type Customer = z.infer<typeof UserSchema> & { totalAppointments: number; totalSpent: number; };
