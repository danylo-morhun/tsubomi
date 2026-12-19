-- CreateEnum
CREATE TYPE "SubmissionStage" AS ENUM ('DRAFT', 'FINAL');

-- CreateEnum
CREATE TYPE "RecallResult" AS ENUM ('KNEW', 'PARTLY', 'NO');

-- CreateEnum
CREATE TYPE "CheckBy" AS ENUM ('SELF', 'AI', 'MENTOR');

-- CreateEnum
CREATE TYPE "MeetingDecision" AS ENUM ('NEXT', 'REPEAT_PART');

-- AlterTable
ALTER TABLE "Submission" ADD COLUMN     "previousId" TEXT,
ADD COLUMN     "stage" "SubmissionStage" NOT NULL DEFAULT 'DRAFT';

-- CreateTable
CREATE TABLE "StepProgress" (
    "userId" TEXT NOT NULL,
    "stepId" TEXT NOT NULL,
    "doneAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StepProgress_pkey" PRIMARY KEY ("userId","stepId")
);

-- CreateTable
CREATE TABLE "RecallReview" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cardId" TEXT NOT NULL,
    "result" "RecallResult" NOT NULL,
    "reviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecallReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExitTicket" (
    "userId" TEXT NOT NULL,
    "dayId" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "unclear" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExitTicket_pkey" PRIMARY KEY ("userId","dayId")
);

-- CreateTable
CREATE TABLE "RubricCheck" (
    "submissionId" TEXT NOT NULL,
    "criterionId" TEXT NOT NULL,
    "by" "CheckBy" NOT NULL,
    "met" BOOLEAN NOT NULL,

    CONSTRAINT "RubricCheck_pkey" PRIMARY KEY ("submissionId","criterionId","by")
);

-- CreateTable
CREATE TABLE "MentorSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "week" INTEGER NOT NULL,
    "explainTerms" BOOLEAN NOT NULL DEFAULT false,
    "explainExample" BOOLEAN NOT NULL DEFAULT false,
    "explainFollowUp" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "decision" "MeetingDecision" NOT NULL,
    "repeatCriteria" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MentorSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RecallReview_userId_cardId_idx" ON "RecallReview"("userId", "cardId");

-- CreateIndex
CREATE UNIQUE INDEX "MentorSession_userId_week_key" ON "MentorSession"("userId", "week");

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_previousId_fkey" FOREIGN KEY ("previousId") REFERENCES "Submission"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StepProgress" ADD CONSTRAINT "StepProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecallReview" ADD CONSTRAINT "RecallReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExitTicket" ADD CONSTRAINT "ExitTicket_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricCheck" ADD CONSTRAINT "RubricCheck_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MentorSession" ADD CONSTRAINT "MentorSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
