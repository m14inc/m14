import Link from "next/link"
import { redirect } from "next/navigation"
import { AuthenticatedNavigation } from "@/components/authenticated-navigation"
import { JobsBrowser } from "@/components/jobs-browser"
import { Button } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth"
import { stringArrayFromJson } from "@/lib/json-arrays"
import { prisma } from "@/lib/prisma"

export default async function JobsPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/auth")
  }

  const canManageJobs = user.role === "ADMIN" || user.role === "SUPER"
  const isSuperAdmin = user.role === "SUPER"

  const jobs = await prisma.job.findMany({
    where: {
      active: true,
    },
    include: {
      applications: {
        ...(isSuperAdmin ? {} : { where: { userId: user.id } }),
        select: {
          id: true,
          createdAt: true,
          userId: true,
          ...(isSuperAdmin
            ? {
                user: {
                  select: {
                    email: true,
                  },
                },
              }
            : {}),
        },
        orderBy: { createdAt: "desc" },
      },
      createdBy: {
        select: {
          email: true,
        },
      },
      _count: {
        select: { applications: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })
  const jobsForBrowser = jobs.map((job) => ({
    id: job.id,
    title: job.title,
    description: job.description,
    location: job.location,
    compensation: job.compensation,
    techStack: stringArrayFromJson(job.techStack),
    category: job.category,
    benefits: job.benefits,
    tags: stringArrayFromJson(job.tags),
    applicantCount: job._count.applications,
    hasApplied: job.applications.some((application) => application.userId === user.id),
    createdAt: job.createdAt.toISOString(),
    createdBy: isSuperAdmin ? job.createdBy : undefined,
    applicants: isSuperAdmin
      ? job.applications.map((application) => ({
          id: application.id,
          email: application.user?.email ?? "Unknown user",
          appliedAt: application.createdAt.toISOString(),
        }))
      : undefined,
  }))

  return (
    <main className="min-h-screen bg-background px-4 pb-10 pt-24">
      <AuthenticatedNavigation />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold tracking-normal">Jobs</h1>
              <p className="text-muted-foreground">Search active roles and apply once with your M14 account.</p>
            </div>
            {canManageJobs ? (
              <Button asChild variant="outline">
                <Link href="/jobs/manage">Manage jobs</Link>
              </Button>
            ) : null}
          </div>
        </section>

        <JobsBrowser jobs={jobsForBrowser} showSuperAdminDetails={isSuperAdmin} />
      </div>
    </main>
  )
}
