import type { User } from "@prisma/client";

export function publicUser(user: User): Omit<User, "passwordHash"> {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    emailVerifiedAt: user.emailVerifiedAt,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    timezone: user.timezone,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}
