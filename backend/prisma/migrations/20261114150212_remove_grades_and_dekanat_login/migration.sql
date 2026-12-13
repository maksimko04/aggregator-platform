/*
  Warnings:

  - You are about to drop the column `dekanat_login` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `dekanat_password_enc` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `grades` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `grades_fetched_at` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "users" DROP COLUMN "dekanat_login",
DROP COLUMN "dekanat_password_enc",
DROP COLUMN "grades",
DROP COLUMN "grades_fetched_at";
