import { z } from "zod"

export const potentialClientSchema = z.object({
  companyName: z.string().trim().min(1),
  contactName: z.string().trim().min(1).nullable().optional(),
  contactTitle: z.string().trim().min(1).nullable().optional(),
  linkedinUrl: z.string().url().nullable().optional(),
  companyWebsite: z.string().url().nullable().optional(),
  location: z.string().trim().min(1).nullable().optional(),
  hiringSignal: z.string().trim().min(1),
  engineeringRoles: z.array(z.string().trim().min(1)).default([]),
  technologies: z.array(z.string().trim().min(1)).default([]),
  seniority: z.array(z.string().trim().min(1)).default([]),
  confidenceScore: z.number().min(0).max(1),
  matchReason: z.string().trim().min(1),
  outreachAngle: z.string().trim().min(1).nullable().optional(),
  sourceUrls: z.array(z.string().url()).default([]),
})

export const potentialClientsResponseSchema = z.object({
  potentialClients: z.array(potentialClientSchema),
})

export const getPotentialClientsRequestSchema = z.object({
  query: z.string().trim().min(1).optional(),
  limit: z.number().int().min(1).max(20).default(10),
  locations: z.array(z.string().trim().min(1)).max(10).default([]),
  technologies: z.array(z.string().trim().min(1)).max(20).default([]),
  roles: z.array(z.string().trim().min(1)).max(20).default([]),
  allowedDomains: z.array(z.string().trim().min(1)).max(100).default([]),
})

export type PotentialClientInput = z.infer<typeof potentialClientSchema>

export const potentialClientsJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["potentialClients"],
  properties: {
    potentialClients: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "companyName",
          "contactName",
          "contactTitle",
          "linkedinUrl",
          "companyWebsite",
          "location",
          "hiringSignal",
          "engineeringRoles",
          "technologies",
          "seniority",
          "confidenceScore",
          "matchReason",
          "outreachAngle",
          "sourceUrls",
        ],
        properties: {
          companyName: { type: "string", minLength: 1 },
          contactName: { type: ["string", "null"] },
          contactTitle: { type: ["string", "null"] },
          linkedinUrl: { type: ["string", "null"] },
          companyWebsite: { type: ["string", "null"] },
          location: { type: ["string", "null"] },
          hiringSignal: { type: "string", minLength: 1 },
          engineeringRoles: {
            type: "array",
            items: { type: "string", minLength: 1 },
          },
          technologies: {
            type: "array",
            items: { type: "string", minLength: 1 },
          },
          seniority: {
            type: "array",
            items: { type: "string", minLength: 1 },
          },
          confidenceScore: { type: "number", minimum: 0, maximum: 1 },
          matchReason: { type: "string", minLength: 1 },
          outreachAngle: { type: ["string", "null"] },
          sourceUrls: {
            type: "array",
            items: { type: "string" },
          },
        },
      },
    },
  },
} as const
