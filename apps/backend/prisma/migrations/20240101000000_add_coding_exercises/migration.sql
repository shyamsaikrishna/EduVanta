-- AlterEnum
ALTER TYPE "QuestionType" ADD VALUE 'CODING_EXERCISE';

-- AlterTable
ALTER TABLE "Question" ADD COLUMN "codeTemplate" TEXT;
ALTER TABLE "Question" ADD COLUMN "testCases" JSONB;
ALTER TABLE "Question" ADD COLUMN "expectedOutput" JSONB;
ALTER TABLE "Question" ADD COLUMN "language" TEXT;