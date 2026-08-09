-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "finalPayableAmount" DOUBLE PRECISION,
ADD COLUMN     "loyaltyDiscountAmount" DOUBLE PRECISION NOT NULL DEFAULT 0;
