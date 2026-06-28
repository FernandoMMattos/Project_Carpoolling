/*
  Warnings:

  - Made the column `departure_time` on table `Schedule` required. This step will fail if there are existing NULL values in that column.
  - Made the column `return_time` on table `Schedule` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Schedule" ADD COLUMN     "departure_time_alt" TEXT,
ADD COLUMN     "return_time_alt" TEXT,
ALTER COLUMN "departure_time" SET NOT NULL,
ALTER COLUMN "return_time" SET NOT NULL;
