"use server"

import { Prisma } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { getCurrentUser } from "@/lib/auth"
import { jsonStringFromStringArray } from "@/lib/json-arrays"
import { prisma } from "@/lib/prisma"

const jobSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  description: z.string().trim().min(1, "Description is required."),
  location: z.string().trim().min(1, "Location is required."),
  compensation: z.string().trim().optional(),
  category: z.string().trim().optional(),
  benefits: z.string().trim().optional(),
})

function optionalText(value: string | undefined) {
  return value && value.length > 0 ? value : null
}

function listFromForm(formData: FormData, name: string) {
  return String(formData.get(name) ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
}

async function requireJobManager() {
  const user = await getCurrentUser()

  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER")) {
    redirect("/jobs")
  }

  return user
}

async function requireSuperUser() {
  const user = await getCurrentUser()

  if (!user || user.role !== "SUPER") {
    redirect("/jobs")
  }

  return user
}

export async function createJobAction(formData: FormData) {
  const user = await requireJobManager()
  const parsed = jobSchema.parse({
    title: formData.get("title"),
    description: formData.get("description"),
    location: formData.get("location"),
    compensation: formData.get("compensation"),
    category: formData.get("category"),
    benefits: formData.get("benefits"),
  })

  await prisma.job.create({
    data: {
      title: parsed.title,
      description: parsed.description,
      location: parsed.location,
      active: formData.get("active") === "on",
      compensation: optionalText(parsed.compensation),
      techStack: jsonStringFromStringArray(listFromForm(formData, "techStack")),
      category: optionalText(parsed.category),
      benefits: optionalText(parsed.benefits),
      tags: jsonStringFromStringArray(listFromForm(formData, "tags")),
      createdById: user.id,
    },
  })

  revalidatePath("/jobs")
  revalidatePath("/jobs/manage")
}

export async function updateJobAction(formData: FormData) {
  await requireJobManager()
  const id = z.string().min(1).parse(formData.get("id"))
  const parsed = jobSchema.parse({
    title: formData.get("title"),
    description: formData.get("description"),
    location: formData.get("location"),
    compensation: formData.get("compensation"),
    category: formData.get("category"),
    benefits: formData.get("benefits"),
  })

  await prisma.job.update({
    where: { id },
    data: {
      title: parsed.title,
      description: parsed.description,
      location: parsed.location,
      active: formData.get("active") === "on",
      compensation: optionalText(parsed.compensation),
      techStack: jsonStringFromStringArray(listFromForm(formData, "techStack")),
      category: optionalText(parsed.category),
      benefits: optionalText(parsed.benefits),
      tags: jsonStringFromStringArray(listFromForm(formData, "tags")),
    },
  })

  revalidatePath("/jobs")
  revalidatePath("/jobs/manage")
}

export async function deleteJobAction(formData: FormData) {
  await requireSuperUser()
  const id = z.string().min(1).parse(formData.get("id"))

  await prisma.job.delete({ where: { id } })

  revalidatePath("/jobs")
  revalidatePath("/jobs/manage")
}

export async function applyToJobAction(formData: FormData) {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/auth")
  }

  const jobId = z.string().min(1).parse(formData.get("jobId"))
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: { active: true },
  })

  if (!job?.active) {
    redirect("/jobs")
  }

  try {
    await prisma.jobApplication.create({
      data: {
        jobId,
        userId: user.id,
      },
    })
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) {
      throw error
    }
  }

  revalidatePath("/jobs")
}
