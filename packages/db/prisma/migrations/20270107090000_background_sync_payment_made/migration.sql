-- AlterTable
ALTER TABLE "bank_connection" ADD COLUMN     "backgroundSyncedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "notification_transaction" ADD COLUMN     "budgetCategory" TEXT,
ADD COLUMN     "budgetCurrency" TEXT,
ADD COLUMN     "budgetLeftMinor" BIGINT;
