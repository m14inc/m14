import { NextResponse } from "next/server"
import { z } from "zod"
import type { Prisma } from "@prisma/client"
import { getCurrentUser } from "@/lib/auth"
import { jsonStringFromStringArray } from "@/lib/json-arrays"
import { prisma } from "@/lib/prisma"
import {
  getPotentialClientsRequestSchema,
  potentialClientsJsonSchema,
  potentialClientsResponseSchema,
  type PotentialClientInput,
} from "@/lib/potential-clients/schema"

export const runtime = "nodejs"

const ollamaGenerateUrl = process.env.OLLAMA_URL ?? "http://localhost:11434/api/generate"
const ollamaModel = process.env.POTENTIAL_CLIENTS_OLLAMA_MODEL ?? "llama3.2"
const isDevelopment = process.env.NODE_ENV === "development"
const duplicateCooldownMonths = 1
const maxScrapePagesPerClient = 4
const scrapeTimeoutMs = 8_000

type OllamaGenerateResponse = {
  response?: string
  error?: {
    message?: string
  } | string
}

type OllamaStreamChunk = {
  response?: string
  done?: boolean
  error?: {
    message?: string
  } | string
}

type ScrapedPage = {
  url: string
  text: string
  links: string[]
}

type WebScrapeEvidence = {
  provider: "public-web-scraper"
  retrievedAt: string
  pages: Array<{
    url: string
    excerpt: string
    linkedinCompanyUrls: string[]
  }>
}

type EnrichedPotentialClientInput = PotentialClientInput & {
  webScrapeEvidence?: WebScrapeEvidence
}

function logProgress(message: string, data?: Record<string, unknown>) {
  if (!isDevelopment) {
    return
  }

  if (data) {
    console.log(`[get-potential-clients] ${message}`, data)
    return
  }

  console.log(`[get-potential-clients] ${message}`)
}

function normalizeNullable(value: string | null | undefined) {
  return value && value.trim().length > 0 ? value.trim() : null
}

function normalizeDomain(domain: string) {
  return domain
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "")
    .toLowerCase()
}

function normalizeLinkedinUrl(url: string) {
  return url
    .trim()
    .replace(/^http:\/\//, "https://")
    .replace(/[?#].*$/, "")
    .replace(/\/$/, "")
}

function normalizeCompanyName(companyName: string) {
  return companyName
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[.,'"]/g, "")
    .replace(/\b(inc|incorporated|llc|ltd|limited|corp|corporation|co|company)\b/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

function isLinkedinCompanyUrl(url: string | null | undefined) {
  if (!url) {
    return false
  }

  try {
    const parsed = new URL(url)
    const hostname = parsed.hostname.replace(/^www\./, "").toLowerCase()

    return (
      hostname.endsWith("linkedin.com") &&
      (parsed.pathname.startsWith("/company/") || parsed.pathname.startsWith("/organization-guest/company/"))
    )
  } catch {
    return false
  }
}

function isScrapableUrl(url: string | null | undefined) {
  if (!url) {
    return false
  }

  try {
    const parsed = new URL(url)
    const hostname = parsed.hostname.replace(/^www\./, "").toLowerCase()

    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      !hostname.endsWith("linkedin.com") &&
      !hostname.endsWith("facebook.com") &&
      !hostname.endsWith("instagram.com") &&
      !hostname.endsWith("x.com") &&
      !hostname.endsWith("twitter.com")
    )
  } catch {
    return false
  }
}

function getDuplicateCooldownCutoff() {
  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - duplicateCooldownMonths)
  return cutoff
}

function defaultQuery(input: z.infer<typeof getPotentialClientsRequestSchema>) {
  const roleText = input.roles.length > 0 ? input.roles.join(", ") : "software engineers and software developers"
  const techText = input.technologies.length > 0 ? ` with ${input.technologies.join(", ")} experience` : ""
  const locationText = input.locations.length > 0 ? ` in ${input.locations.join(", ")}` : ""

  return `Find companies and decision makers publicly indicating they are hiring ${roleText}${techText}${locationText}. Prioritize startups, agencies, and product companies with current hiring signals.`
}

function buildPrompt(input: z.infer<typeof getPotentialClientsRequestSchema>, excludedCompanyNames: string[]) {
  const query = input.query ?? defaultQuery(input)

  const allowedDomains =
    input.allowedDomains.length > 0
      ? `Only use these domains when source URLs are available: ${input.allowedDomains.map(normalizeDomain).join(", ")}.`
      : "When source URLs are available, include public source URLs."
  const exclusionText =
    excludedCompanyNames.length > 0
      ? `Do not return these companies because they were already saved in the last month: ${excludedCompanyNames.join(", ")}.`
      : "Avoid repeating common obvious companies; return fresh prospects for this request."

  return [
    `Find up to ${input.limit} potential B2B clients for a nearshore software engineering services company.`,
    `Search target: ${query}`,
    allowedDomains,
    exclusionText,
    "Target small to medium-sized companies only.",
    "Do not include large enterprises, Fortune 500 companies, FAANG companies, multinational corporations, or companies with very large engineering organizations.",
    "Prefer startups, scale-ups, agencies, SaaS companies, and growing product companies with lean or mid-sized teams.",
    "Prioritize companies with approximately 10–500 employees or engineering teams that are likely to benefit from nearshore augmentation.",
    "Only include companies or contacts with public evidence that they are hiring engineers, software developers, or technical product builders.",
    "Include a real companyWebsite and at least one public sourceUrl such as a careers page, jobs page, hiring announcement, blog post, or company page that can be fetched without login.",
    "Prefer prospects where an outreach angle can be tied to the hiring signal.",
    "Do not invent LinkedIn URLs. Leave linkedinUrl null unless it is present on a public company page.",
    "Do not include individual contact names or titles unless they are clearly public business-contact context.",
    "Return only strict JSON that matches this schema. Do not include markdown, commentary, or code fences. Use null when a field is unknown.",
    JSON.stringify(potentialClientsJsonSchema),
  ].join("\n")
}

function getOllamaErrorMessage(response: OllamaGenerateResponse) {
  if (typeof response.error === "string") {
    return response.error
  }

  return response.error?.message
}

function getOllamaStreamErrorMessage(chunk: OllamaStreamChunk) {
  if (typeof chunk.error === "string") {
    return chunk.error
  }

  return chunk.error?.message
}

function extractJsonObject(text: string) {
  const trimmed = text.trim()

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed
  }

  const start = trimmed.indexOf("{")
  const end = trimmed.lastIndexOf("}")

  if (start === -1 || end === -1 || end <= start) {
    return trimmed
  }

  return trimmed.slice(start, end + 1)
}

async function readOllamaStream(response: Response) {
  if (!response.body) {
    const json = (await response.json()) as OllamaGenerateResponse

    if (!response.ok) {
      throw new Error(getOllamaErrorMessage(json) ?? "Ollama generation failed.")
    }

    return json.response ?? ""
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  let outputText = ""
  let chunkCount = 0
  let lastLoggedLength = 0

  while (true) {
    const { done, value } = await reader.read()

    if (done) {
      break
    }

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""

    for (const line of lines) {
      if (!line.trim()) {
        continue
      }

      const chunk = JSON.parse(line) as OllamaStreamChunk
      const errorMessage = getOllamaStreamErrorMessage(chunk)

      if (errorMessage) {
        throw new Error(errorMessage)
      }

      if (chunk.response) {
        outputText += chunk.response
        chunkCount += 1
      }

      if (outputText.length - lastLoggedLength >= 500 || chunk.done) {
        lastLoggedLength = outputText.length
        logProgress("Ollama stream progress", {
          chunks: chunkCount,
          characters: outputText.length,
          done: Boolean(chunk.done),
        })
      }
    }
  }

  const remaining = buffer.trim()

  if (remaining) {
    const chunk = JSON.parse(remaining) as OllamaStreamChunk
    const errorMessage = getOllamaStreamErrorMessage(chunk)

    if (errorMessage) {
      throw new Error(errorMessage)
    }

    outputText += chunk.response ?? ""
  }

  if (!response.ok) {
    throw new Error("Ollama generation failed.")
  }

  return outputText
}

function clientToCreateInput(
  client: EnrichedPotentialClientInput,
  createdById: string,
  searchQuery: string,
  fallbackSourceUrls: string[],
) {
  const sourceUrls = client.sourceUrls.length > 0 ? client.sourceUrls : fallbackSourceUrls

  return {
    companyName: client.companyName,
    contactName: normalizeNullable(client.contactName),
    contactTitle: normalizeNullable(client.contactTitle),
    linkedinUrl: normalizeNullable(client.linkedinUrl),
    companyWebsite: normalizeNullable(client.companyWebsite),
    location: normalizeNullable(client.location),
    hiringSignal: client.hiringSignal,
    engineeringRoles: jsonStringFromStringArray(client.engineeringRoles),
    technologies: jsonStringFromStringArray(client.technologies),
    seniority: jsonStringFromStringArray(client.seniority),
    confidenceScore: client.confidenceScore,
    matchReason: client.matchReason,
    outreachAngle: normalizeNullable(client.outreachAngle),
    sourceUrls: jsonStringFromStringArray(sourceUrls),
    searchQuery,
    createdById,
    data: JSON.stringify({
      ...client,
      sourceUrls,
      schemaVersion: 1,
      webScrapeEvidence: client.webScrapeEvidence,
    }),
  }
}

function toAbsoluteUrl(url: string, baseUrl: string) {
  try {
    return new URL(url, baseUrl).toString()
  } catch {
    return null
  }
}

function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, "\"")
    .replace(/\s+/g, " ")
    .trim()
}

function extractLinks(html: string, baseUrl: string) {
  const links = new Set<string>()
  const hrefPattern = /href=["']([^"']+)["']/gi
  let match: RegExpExecArray | null

  while ((match = hrefPattern.exec(html)) !== null) {
    const absoluteUrl = toAbsoluteUrl(match[1], baseUrl)

    if (absoluteUrl) {
      links.add(absoluteUrl)
    }
  }

  return Array.from(links)
}

function buildScrapeUrls(client: PotentialClientInput) {
  const urls = new Set<string>()

  for (const url of [client.companyWebsite, ...client.sourceUrls]) {
    if (isScrapableUrl(url)) {
      urls.add(url)
    }
  }

  if (client.companyWebsite && isScrapableUrl(client.companyWebsite)) {
    const website = new URL(client.companyWebsite)

    for (const pathname of ["/careers", "/jobs", "/join-us", "/company/careers"]) {
      urls.add(new URL(pathname, website.origin).toString())
    }
  }

  return Array.from(urls).slice(0, maxScrapePagesPerClient)
}

async function scrapePage(url: string) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), scrapeTimeoutMs)

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "text/html,text/plain;q=0.9,*/*;q=0.1",
        "User-Agent": "M14PotentialClientsBot/1.0 (+https://m14.io)",
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      return null
    }

    const contentType = response.headers.get("content-type") ?? ""

    if (!contentType.includes("text/html") && !contentType.includes("text/plain")) {
      return null
    }

    const html = await response.text()
    const links = extractLinks(html, response.url)
    const text = stripHtml(html).slice(0, 20_000)

    return {
      url: response.url,
      text,
      links,
    } satisfies ScrapedPage
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

function findLinkedinCompanyUrlFromPages(pages: ScrapedPage[]) {
  const linkedinUrl = pages
    .flatMap((page) => page.links)
    .find((link) => isLinkedinCompanyUrl(link))

  return linkedinUrl ? normalizeLinkedinUrl(linkedinUrl) : null
}

function hasHiringEvidence(text: string, client: PotentialClientInput) {
  const lowerText = text.toLowerCase()
  const roleMatches = client.engineeringRoles.some((role) => lowerText.includes(role.toLowerCase()))
  const technologyMatches = client.technologies.some((technology) => lowerText.includes(technology.toLowerCase()))

  return (
    /\b(hiring|careers|jobs|open roles|open positions|join our team|we're looking|we are looking|engineer|developer|software)\b/i.test(
      text,
    ) ||
    roleMatches ||
    technologyMatches
  )
}

function mergeScrapedData(client: PotentialClientInput, pages: ScrapedPage[]) {
  const combinedText = pages.map((page) => page.text).join(" ")
  const linkedinUrl = findLinkedinCompanyUrlFromPages(pages)
  const sourceUrls = Array.from(new Set([...client.sourceUrls, ...pages.map((page) => page.url), linkedinUrl].filter(Boolean)))
  const webScrapeEvidence: WebScrapeEvidence = {
    provider: "public-web-scraper",
    retrievedAt: new Date().toISOString(),
    pages: pages.map((page) => ({
      url: page.url,
      excerpt: page.text.slice(0, 700),
      linkedinCompanyUrls: page.links.filter((link) => isLinkedinCompanyUrl(link)).map(normalizeLinkedinUrl),
    })),
  }

  return {
    ...client,
    contactName: null,
    contactTitle: null,
    linkedinUrl,
    hiringSignal: hasHiringEvidence(combinedText, client)
      ? `${client.hiringSignal} Verified from scraped public web pages.`
      : client.hiringSignal,
    confidenceScore: hasHiringEvidence(combinedText, client)
      ? Math.max(client.confidenceScore, 0.72)
      : Math.min(client.confidenceScore, 0.55),
    matchReason: `${client.matchReason} Verified by scraping public pages: ${pages.map((page) => page.url).join(", ")}.`,
    sourceUrls,
    webScrapeEvidence,
  } satisfies EnrichedPotentialClientInput
}

async function enrichClientsWithWebScrapeData(clients: PotentialClientInput[]) {
  const enrichedClients: EnrichedPotentialClientInput[] = []
  const skippedUnenrichedClients: PotentialClientInput[] = []

  for (const client of clients) {
    const scrapeUrls = buildScrapeUrls(client)
    const scrapedPages: ScrapedPage[] = []

    if (scrapeUrls.length === 0) {
      logProgress("Skipping client without scrapable public URLs", { companyName: client.companyName })
      skippedUnenrichedClients.push(client)
      continue
    }

    logProgress("Scraping public company pages", { companyName: client.companyName, pages: scrapeUrls.length })

    for (const url of scrapeUrls) {
      const scrapedPage = await scrapePage(url)

      if (scrapedPage && scrapedPage.text.length > 0) {
        scrapedPages.push(scrapedPage)
      }
    }

    if (scrapedPages.length === 0) {
      logProgress("Skipping client because no public pages could be scraped", { companyName: client.companyName })
      skippedUnenrichedClients.push(client)
      continue
    }

    enrichedClients.push(mergeScrapedData(client, scrapedPages))
  }

  return {
    enrichedClients,
    skippedUnenrichedClients,
  }
}

async function getRecentlyStoredClients(cutoff: Date) {
  return prisma.potentialClient.findMany({
    where: {
      createdAt: {
        gte: cutoff,
      },
    },
    select: {
      companyName: true,
      linkedinUrl: true,
      companyWebsite: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  })
}

async function getRecentlyStoredClientsForTransaction(
  tx: Prisma.TransactionClient,
  cutoff: Date,
) {
  return tx.potentialClient.findMany({
    where: {
      createdAt: {
        gte: cutoff,
      },
    },
    select: {
      companyName: true,
      linkedinUrl: true,
      companyWebsite: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  })
}

function filterDuplicateClients(
  clients: EnrichedPotentialClientInput[],
  recentlyStoredClients: Awaited<ReturnType<typeof getRecentlyStoredClients>>,
) {
  const seenCompanyNames = new Set(recentlyStoredClients.map((client) => normalizeCompanyName(client.companyName)))
  const seenLinkedinUrls = new Set(
    recentlyStoredClients
      .map((client) => (client.linkedinUrl ? normalizeLinkedinUrl(client.linkedinUrl) : null))
      .filter((url): url is string => Boolean(url)),
  )
  const seenDomains = new Set(
    recentlyStoredClients
      .map((client) => (client.companyWebsite ? normalizeDomain(client.companyWebsite) : null))
      .filter((domain): domain is string => Boolean(domain)),
  )
  const acceptedCompanyNames = new Set<string>()
  const acceptedDomains = new Set<string>()
  const potentialClients: EnrichedPotentialClientInput[] = []
  const skippedDuplicateClients: EnrichedPotentialClientInput[] = []

  for (const client of clients) {
    const companyName = normalizeCompanyName(client.companyName)
    const linkedinUrl = client.linkedinUrl ? normalizeLinkedinUrl(client.linkedinUrl) : null
    const companyDomain = client.companyWebsite ? normalizeDomain(client.companyWebsite) : null
    const isDuplicate =
      seenCompanyNames.has(companyName) ||
      acceptedCompanyNames.has(companyName) ||
      Boolean(linkedinUrl && seenLinkedinUrls.has(linkedinUrl)) ||
      Boolean(companyDomain && (seenDomains.has(companyDomain) || acceptedDomains.has(companyDomain)))

    if (isDuplicate) {
      skippedDuplicateClients.push(client)
      continue
    }

    potentialClients.push(client)
    acceptedCompanyNames.add(companyName)

    if (linkedinUrl) {
      seenLinkedinUrls.add(linkedinUrl)
    }

    if (companyDomain) {
      acceptedDomains.add(companyDomain)
    }
  }

  return {
    potentialClients,
    skippedDuplicateClients,
  }
}

async function saveUniquePotentialClients(
  clients: EnrichedPotentialClientInput[],
  createdById: string,
  searchQuery: string,
  sourceUrls: string[],
  cutoff: Date,
) {
  return prisma.$transaction(async (tx) => {
    const recentlyStoredClients = await getRecentlyStoredClientsForTransaction(tx, cutoff)
    const filteredResult = filterDuplicateClients(clients, recentlyStoredClients)
    const created = await Promise.all(
      filteredResult.potentialClients.map((client) =>
        tx.potentialClient.create({
          data: clientToCreateInput(client, createdById, searchQuery, sourceUrls),
        }),
      ),
    )

    return {
      created,
      skippedDuplicateClients: filteredResult.skippedDuplicateClients,
    }
  })
}

async function getPotentialClients(input: z.infer<typeof getPotentialClientsRequestSchema>, excludedCompanyNames: string[]) {
  const body = {
    model: ollamaModel,
    prompt: buildPrompt(input, excludedCompanyNames),
    stream: true,
    format: potentialClientsJsonSchema,
    options: {
      temperature: 0.2,
    },
  }

  logProgress("Starting Ollama generation", {
    model: ollamaModel,
    url: ollamaGenerateUrl,
    limit: input.limit,
  })

  const response = await fetch(ollamaGenerateUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  })

  logProgress("Connected to Ollama", { status: response.status })

  const outputText = await readOllamaStream(response)
  logProgress("Ollama generation complete", { characters: outputText.length })
  const parsedJson = JSON.parse(extractJsonObject(outputText)) as unknown
  logProgress("Validating AI response")
  const parsed = potentialClientsResponseSchema.parse(parsedJson)
  logProgress("AI response validated", { potentialClients: parsed.potentialClients.length })

  return {
    potentialClients: parsed.potentialClients,
    sourceUrls: [],
  }
}

export async function POST(request: Request) {
  logProgress("POST request received")
  const user = await getCurrentUser()

  if (!user) {
    logProgress("Request rejected: missing authenticated user")
    return NextResponse.json({ error: "Authentication is required." }, { status: 401 })
  }

  if (user.role !== "ADMIN" && user.role !== "SUPER") {
    logProgress("Request rejected: insufficient role", { role: user.role })
    return NextResponse.json({ error: "Admin access is required." }, { status: 403 })
  }

  try {
    logProgress("Parsing request body")
    const body = (await request.json().catch(() => ({}))) as unknown
    const input = getPotentialClientsRequestSchema.parse(body)
    const searchQuery = input.query ?? defaultQuery(input)
    logProgress("Request validated", {
      limit: input.limit,
      locations: input.locations.length,
      technologies: input.technologies.length,
      roles: input.roles.length,
      allowedDomains: input.allowedDomains.length,
    })
    const duplicateCooldownCutoff = getDuplicateCooldownCutoff()
    const recentlyStoredClients = await getRecentlyStoredClients(duplicateCooldownCutoff)
    const excludedCompanyNames = Array.from(new Set(recentlyStoredClients.map((client) => client.companyName))).slice(0, 200)

    logProgress("Loaded duplicate cooldown list", {
      recentClients: recentlyStoredClients.length,
      cutoff: duplicateCooldownCutoff.toISOString(),
    })

    const result = await getPotentialClients(input, excludedCompanyNames)
    const enrichmentResult = await enrichClientsWithWebScrapeData(result.potentialClients)

    logProgress("Saving potential clients", {
      candidates: enrichmentResult.enrichedClients.length,
      skippedUnenriched: enrichmentResult.skippedUnenrichedClients.length,
    })
    const saveResult = await saveUniquePotentialClients(
      enrichmentResult.enrichedClients,
      user.id,
      searchQuery,
      result.sourceUrls,
      duplicateCooldownCutoff,
    )

    logProgress("Potential clients saved", {
      count: saveResult.created.length,
      skippedDuplicates: saveResult.skippedDuplicateClients.length,
    })

    return NextResponse.json({
      count: saveResult.created.length,
      potentialClients: saveResult.created,
      skippedDuplicateClients: saveResult.skippedDuplicateClients,
      skippedUnenrichedClients: enrichmentResult.skippedUnenrichedClients,
      jsonSchema: potentialClientsJsonSchema,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      logProgress("Request or AI response failed validation", { issues: error.issues.length })
      return NextResponse.json({ error: "Invalid request or AI response.", issues: error.issues }, { status: 400 })
    }

    if (error instanceof SyntaxError) {
      logProgress("AI response was not valid JSON", { message: error.message })
      return NextResponse.json({ error: "The AI response was not valid JSON." }, { status: 502 })
    }

    logProgress("Request failed", { message: error instanceof Error ? error.message : "Unknown error" })

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not get potential clients." },
      { status: 500 },
    )
  }
}
