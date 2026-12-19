import type { User } from "@prisma/client";

export type PublicUser = {
  id: string;
  email: string | null;
  phone: string | null;
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
  role: User["role"];
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  avatarUrl: string | null;
  bio: string | null;
  timezone: string;
  themeColor: string;
  themeFont: string;
  websiteCompletedAt: Date | null;
  bookingsReadyAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export function publicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    emailVerifiedAt: user.emailVerifiedAt,
    phoneVerifiedAt: user.phoneVerifiedAt,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    timezone: user.timezone,
    themeColor: user.themeColor,
    themeFont: user.themeFont,
    websiteCompletedAt: user.websiteCompletedAt,
    bookingsReadyAt: user.bookingsReadyAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}
