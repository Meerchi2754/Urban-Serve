/*
  Warnings:

  - You are about to drop the column `bankAccountName` on the `providers` table. All the data in the column will be lost.
  - You are about to drop the column `bankAccountNo` on the `providers` table. All the data in the column will be lost.
  - You are about to drop the column `bankIfsc` on the `providers` table. All the data in the column will be lost.
  - You are about to drop the `withdrawals` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
ALTER TYPE "WithdrawalStatus" ADD VALUE 'APPROVED';

-- DropForeignKey
ALTER TABLE "withdrawals" DROP CONSTRAINT "withdrawals_providerId_fkey";

-- AlterTable
ALTER TABLE "providers" DROP COLUMN "bankAccountName",
DROP COLUMN "bankAccountNo",
DROP COLUMN "bankIfsc",
ADD COLUMN     "bankAccountHolderName" TEXT,
ADD COLUMN     "bankAccountNumber" TEXT,
ADD COLUMN     "bankIfscCode" TEXT,
ADD COLUMN     "bankName" TEXT;

-- DropTable
DROP TABLE "withdrawals";

-- CreateTable
CREATE TABLE "withdrawal_requests" (
    "id" SERIAL NOT NULL,
    "providerId" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "status" "WithdrawalStatus" NOT NULL DEFAULT 'PENDING',
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),
    "notes" TEXT,

    CONSTRAINT "withdrawal_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "withdrawal_requests_providerId_idx" ON "withdrawal_requests"("providerId");

-- CreateIndex
CREATE INDEX "withdrawal_requests_status_idx" ON "withdrawal_requests"("status");

-- AddForeignKey
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
