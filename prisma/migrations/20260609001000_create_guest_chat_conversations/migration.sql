-- CreateTable
CREATE TABLE "GuestChatConversation" (
    "id" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "agentModel" TEXT,
    "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuestChatConversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuestChatMessage" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "role" "ChatMessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GuestChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GuestChatConversation_guestId_idx" ON "GuestChatConversation"("guestId");

-- CreateIndex
CREATE INDEX "GuestChatConversation_lastMessageAt_idx" ON "GuestChatConversation"("lastMessageAt");

-- CreateIndex
CREATE INDEX "GuestChatMessage_conversationId_idx" ON "GuestChatMessage"("conversationId");

-- CreateIndex
CREATE INDEX "GuestChatMessage_createdAt_idx" ON "GuestChatMessage"("createdAt");

-- AddForeignKey
ALTER TABLE "GuestChatMessage" ADD CONSTRAINT "GuestChatMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "GuestChatConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
