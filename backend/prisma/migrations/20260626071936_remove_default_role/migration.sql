/*
  Warnings:

  - You are about to drop the column `default_role` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "default_role";

-- DropEnum
DROP TYPE "DefaultRole";
