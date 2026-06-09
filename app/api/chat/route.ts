import { NextResponse } from "next/server"
import { OpenRouter } from "@openrouter/sdk"
import { randomBytes } from "node:crypto"
import { z } from "zod"
import { cookies } from "next/headers"
import { getCurrentUser } from "@/lib/auth"
import { stringArrayFromJson } from "@/lib/json-arrays"
import { prisma } from "@/lib/prisma"

const guestCookieName = "m14_chat_guest"
const guestCookieMaxAge = 60 * 60 * 24 * 30
const authenticatedMessageLimit = 15
const authenticatedHistoryLimit = 5
const defaultModel = "~openai/gpt-latest"

const chatRequestSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().trim().min(1).max(2000),
  currentPath: z.string().trim().max(500).optional(),
  guestContact: z
    .object({
      name: z.string().trim().min(1).max(120),
      email: z.string().trim().email().max(254),
      phone: z.string().trim().max(40).optional(),
    })
    .optional(),
})

const websiteContext = `
M14 inc is a nearshore software development company for U.S. and global businesses.
The website presents M14 inc as a trusted nearshore technology partner specializing in custom software development and staff augmentation.
Services: custom software development for web, mobile, and enterprise software; staff augmentation with pre-vetted engineers; dedicated teams managed by project leads; technology consulting for architecture, roadmaps, best practices, and performance optimization.
Nearshore advantages: overlapping business hours, cultural compatibility, strong English proficiency, cost-effective scaling, access to top-tier Latin American talent, agile delivery, quality assurance, and integration with existing workflows.
Proof points shown on the website: 98% client satisfaction, hundreds of successful projects, 500+ certified engineers, up to 60% cost savings, 6-8 hours of daily business-hour overlap, and 95% English fluency.
Technologies: React, Angular, Vue.js, TypeScript, Next.js, Tailwind CSS, Node.js, Python, Java, .NET, PHP, Go, microservices, AWS, Azure, GCP, Docker, Kubernetes, CI/CD, Terraform, PostgreSQL, and MongoDB.
Case studies shown: e-commerce platform transformation for a Fortune 500 retailer with 300% conversion increase, 50% faster load times, and 99.9% uptime; healthcare management system for a regional healthcare network serving 100,000+ patients with HIPAA compliance and 40% efficiency gain; fintech mobile application for a digital banking startup with 50,000+ daily users, bank-grade security, and a 4.8 app store rating.
Contact details shown: hello@m14.pro, +1 (555) 123-4567, Mon-Fri 9AM-6PM EST, 123 Tech Street, San Francisco, CA 94105, United States.
The site also has a jobs area where authenticated users can search active roles and apply with an M14 account.
`

function getSystemPrompt(currentPageContext: string) {
  return `
You are the M14 inc website chat assistant.
You may only answer questions about the content, services, claims, technologies, case studies, contact information, jobs area, and nearshore software development topics explicitly represented on the current M14 inc website.
Make this boundary clear when needed.
If a user asks about anything outside the website content, politely refuse and say you can only help with information from the M14 inc website.
Do not invent prices, timelines, private company facts, team members, client names beyond what the website says, or capabilities not present in the website context.
When current page context is provided, prioritize it because it represents the document the user is looking at right now.
Keep answers concise, helpful, and business-friendly.

Website context:
${websiteContext}

Current page context:
${currentPageContext}
`
}

type ChatMessage = {
  role: "system" | "user" | "assistant"
  content: string
}

function getAssistantText(result: Awaited<ReturnType<OpenRouter["chat"]["send"]>>) {
  const content = "choices" in result ? result.choices[0]?.message?.content : null

  if (typeof content === "string") {
    return content
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") {
          return item
        }

        if (item && typeof item === "object" && "text" in item && typeof item.text === "string") {
          return item.text
        }

        return ""
      })
      .join("")
      .trim()
  }

  return "I can help with questions about M14 inc's website content. What would you like to know?"
}

function createOpenRouterClient() {
  return new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY ?? "",
    httpReferer: process.env.NEXT_PUBLIC_SITE_URL ?? "https://m14.pro",
    appTitle: "M14 inc",
  })
}

async function getGuestId() {
  const cookieStore = await cookies()
  const existingGuestId = cookieStore.get(guestCookieName)?.value

  if (existingGuestId) {
    return { guestId: existingGuestId, isNewGuest: false }
  }

  return { guestId: randomBytes(24).toString("base64url"), isNewGuest: true }
}

async function sendToAgent(messages: ChatMessage[], sessionId: string) {
  const client = createOpenRouterClient()
  const model = process.env.OPENROUTER_MODEL || defaultModel

  const result = await client.chat.send({
    chatRequest: {
      model,
      messages,
      maxTokens: 500,
      sessionId,
    },
  })

  return getAssistantText(result)
}

function normalizePath(path: string | undefined) {
  if (!path) {
    return "/"
  }

  try {
    return new URL(path, "http://m14.local").pathname
  } catch {
    return path.startsWith("/") ? path.split("?")[0] : "/"
  }
}

async function getCurrentPageContext(currentPath: string | undefined, user: Awaited<ReturnType<typeof getCurrentUser>>) {
  const path = normalizePath(currentPath)

  if (path.startsWith("/jobs")) {
    if (!user) {
      return "Current page: Jobs. This page requires sign-in, so no job listing details are available in this chat request."
    }

    const jobs = await prisma.job.findMany({
      where: { active: true },
      select: {
        title: true,
        description: true,
        location: true,
        compensation: true,
        techStack: true,
        category: true,
        benefits: true,
        tags: true,
        createdAt: true,
        applications: {
          where: { userId: user.id },
          select: { id: true },
        },
        _count: {
          select: { applications: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    })

    if (jobs.length === 0) {
      return "Current page: Jobs. There are no active jobs listed right now."
    }

    const jobSummaries = jobs
      .map((job, index) => {
        const details = [
          `${index + 1}. ${job.title}`,
          `Location: ${job.location}`,
          job.compensation ? `Compensation: ${job.compensation}` : null,
          job.category ? `Category: ${job.category}` : null,
          stringArrayFromJson(job.techStack).length > 0
            ? `Tech stack: ${stringArrayFromJson(job.techStack).join(", ")}`
            : null,
          stringArrayFromJson(job.tags).length > 0 ? `Tags: ${stringArrayFromJson(job.tags).join(", ")}` : null,
          job.benefits ? `Benefits: ${job.benefits}` : null,
          `Applicant count: ${job._count.applications}`,
          `Current user has applied: ${job.applications.length > 0 ? "yes" : "no"}`,
          `Description: ${job.description}`,
        ].filter(Boolean)

        return details.join("\n")
      })
      .join("\n\n")

    return `Current page: Jobs. The signed-in user is viewing the active jobs page. Active jobs:\n${jobSummaries}`
  }

  const pageLabels: Record<string, string> = {
    "/": "Homepage with About, Services, Why Nearshore, Success Stories, Technologies, Testimonials, and Contact sections.",
    "/auth": "Authentication page where users request and verify an email OTP to sign in or create an account.",
    "/profile": "Profile page for the signed-in user.",
    "/jobs/manage": "Job management page for admins.",
  }

  return `Current page: ${path}. ${pageLabels[path] ?? "No additional page-specific database context is available."}`
}

export async function GET() {
  const user = await getCurrentUser()

  if (!user) {
    return NextResponse.json({
      isAuthenticated: false,
      conversations: [],
    })
  }

  const conversations = await prisma.chatConversation.findMany({
    where: { userId: user.id },
    orderBy: { lastMessageAt: "desc" },
    take: authenticatedHistoryLimit,
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
      },
    },
  })

  return NextResponse.json({
    isAuthenticated: true,
    conversations: conversations.map((conversation) => ({
      id: conversation.id,
      title: conversation.title ?? "New conversation",
      messages: conversation.messages.map((message) => ({
        id: message.id,
        role: message.role.toLowerCase(),
        content: message.content,
      })),
    })),
  })
}

export async function POST(request: Request) {
  const parsedRequest = chatRequestSchema.safeParse(await request.json())

  if (!parsedRequest.success) {
    return NextResponse.json({ error: "Send a message to start chatting." }, { status: 400 })
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return NextResponse.json({ error: "Chat is not configured yet." }, { status: 500 })
  }

  const user = await getCurrentUser()
  const { conversationId, message, currentPath, guestContact } = parsedRequest.data
  const now = new Date()
  const currentPageContext = await getCurrentPageContext(currentPath, user)
  const currentSystemPrompt = getSystemPrompt(currentPageContext)

  if (!user) {
    if (!guestContact) {
      return NextResponse.json(
        { error: "Please share your name and email before starting the chat." },
        { status: 400 },
      )
    }

    const { guestId, isNewGuest } = await getGuestId()
    const userMessageCount = await prisma.guestChatMessage.count({
      where: {
        role: "USER",
        conversation: { guestId },
      },
    })

    if (userMessageCount >= 1) {
      const response = NextResponse.json(
        {
          isAuthenticated: false,
          guestLimitReached: true,
          message:
            "You have used the free website chat preview. Create an account to keep chatting with the M14 inc assistant.",
        },
        { status: 403 },
      )

      response.cookies.set(guestCookieName, guestId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: guestCookieMaxAge,
      })

      return response
    }

    const conversation = await prisma.guestChatConversation.create({
      data: {
        guestId,
        guestName: guestContact.name,
        guestEmail: guestContact.email.toLowerCase(),
        guestPhone: guestContact.phone || null,
        lastMessageAt: now,
        messages: {
          create: {
            role: "USER",
            content: message,
          },
        },
      },
      include: { messages: true },
    })

    const assistantContent = await sendToAgent(
      [
        { role: "system", content: currentSystemPrompt },
        { role: "user", content: message },
      ],
      conversation.id,
    )

    const assistantMessage = await prisma.guestChatMessage.create({
      data: {
        conversationId: conversation.id,
        role: "ASSISTANT",
        content: assistantContent,
      },
    })

    await prisma.guestChatConversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() },
    })

    const response = NextResponse.json({
      isAuthenticated: false,
      guestLimitReached: true,
      conversationId: conversation.id,
      messages: [
        {
          id: conversation.messages[0].id,
          role: "user",
          content: message,
        },
        {
          id: assistantMessage.id,
          role: "assistant",
          content: assistantContent,
        },
      ],
    })

    if (isNewGuest) {
      response.cookies.set(guestCookieName, guestId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: guestCookieMaxAge,
      })
    }

    return response
  }

  const conversation = conversationId
    ? await prisma.chatConversation.findFirst({
        where: { id: conversationId, userId: user.id },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      })
    : await prisma.chatConversation.create({
        data: {
          userId: user.id,
          title: message.slice(0, 60),
          lastMessageAt: now,
        },
        include: { messages: true },
      })

  if (!conversation) {
    return NextResponse.json({ error: "Conversation was not found." }, { status: 404 })
  }

  const conversationUserMessageCount = conversation.messages.filter((storedMessage) => storedMessage.role === "USER").length

  if (conversationUserMessageCount >= authenticatedMessageLimit) {
    return NextResponse.json(
      {
        isAuthenticated: true,
        authenticatedLimitReached: true,
        message: "This conversation has reached the 15-message limit. Open a new chat conversation to keep going.",
      },
      { status: 403 },
    )
  }

  const userMessage = await prisma.chatMessage.create({
    data: {
      conversationId: conversation.id,
      role: "USER",
      content: message,
    },
  })

  const historyMessages: ChatMessage[] = conversation.messages.map((storedMessage) => ({
    role: storedMessage.role === "ASSISTANT" ? "assistant" : "user",
    content: storedMessage.content,
  }))

  const assistantContent = await sendToAgent(
    [{ role: "system", content: currentSystemPrompt }, ...historyMessages, { role: "user", content: message }],
    conversation.id,
  )

  const assistantMessage = await prisma.chatMessage.create({
    data: {
      conversationId: conversation.id,
      role: "ASSISTANT",
      content: assistantContent,
    },
  })

  await prisma.chatConversation.update({
    where: { id: conversation.id },
    data: {
      title: conversation.title ?? message.slice(0, 60),
      lastMessageAt: new Date(),
    },
  })

  return NextResponse.json({
    isAuthenticated: true,
    authenticatedLimitReached: conversationUserMessageCount + 1 >= authenticatedMessageLimit,
    conversationId: conversation.id,
    messages: [
      {
        id: userMessage.id,
        role: "user",
        content: message,
      },
      {
        id: assistantMessage.id,
        role: "assistant",
        content: assistantContent,
      },
    ],
  })
}
