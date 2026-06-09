-- AlterTable
ALTER TABLE "GuestChatConversation"
ADD COLUMN "guestName" TEXT,
ADD COLUMN "guestEmail" TEXT,
ADD COLUMN "guestPhone" TEXT;

-- CreateIndex
CREATE INDEX "GuestChatConversation_guestEmail_idx" ON "GuestChatConversation"("guestEmail");
