ALTER TABLE "User" ADD COLUMN "phoneVerifiedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "themeColor" TEXT NOT NULL DEFAULT 'purple';
ALTER TABLE "User" ADD COLUMN "themeFont" TEXT NOT NULL DEFAULT 'Geist';
ALTER TABLE "User" ADD COLUMN "websiteCompletedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "bookingsReadyAt" TIMESTAMP(3);

CREATE TYPE "PaymentStatus" AS ENUM ('UNPAID', 'AUTHORIZED', 'PAID', 'REFUND_PENDING', 'REFUNDED');
ALTER TABLE "Booking" ADD COLUMN "fanHandle" TEXT;
ALTER TABLE "Booking" ADD COLUMN "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'UNPAID';

CREATE TABLE "AvatarAsset" (
  "userId" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "bytes" BYTEA NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AvatarAsset_pkey" PRIMARY KEY ("userId")
);
ALTER TABLE "AvatarAsset" ADD CONSTRAINT "AvatarAsset_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "PhoneOtp" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "phone" TEXT NOT NULL,
  "codeHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PhoneOtp_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "PhoneOtp_phone_expiresAt_idx" ON "PhoneOtp"("phone", "expiresAt");
ALTER TABLE "PhoneOtp" ADD CONSTRAINT "PhoneOtp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
