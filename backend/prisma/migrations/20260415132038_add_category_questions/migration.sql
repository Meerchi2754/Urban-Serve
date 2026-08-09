-- CreateEnum
CREATE TYPE "public"."QuestionStep" AS ENUM ('SPACE', 'REQUIREMENTS', 'HISTORY', 'OUTCOME');

-- CreateEnum
CREATE TYPE "public"."QuestionType" AS ENUM ('SINGLE_CHOICE', 'MULTI_CHOICE', 'TEXT');

-- CreateTable
CREATE TABLE "public"."category_questions" (
    "id" SERIAL NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "step" "public"."QuestionStep" NOT NULL,
    "type" "public"."QuestionType" NOT NULL,
    "question" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "category_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."question_options" (
    "id" SERIAL NOT NULL,
    "questionId" INTEGER NOT NULL,
    "optionId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "question_options_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "category_questions_categoryId_idx" ON "public"."category_questions"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "category_questions_categoryId_step_key" ON "public"."category_questions"("categoryId", "step");

-- CreateIndex
CREATE INDEX "question_options_questionId_idx" ON "public"."question_options"("questionId");

-- AddForeignKey
ALTER TABLE "public"."category_questions" ADD CONSTRAINT "category_questions_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."question_options" ADD CONSTRAINT "question_options_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "public"."category_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
