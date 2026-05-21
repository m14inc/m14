"use client"

import { useMemo, useState } from "react"
import { BriefcaseBusiness, CalendarDays, CheckCircle2, Layers3, MapPin, Search, Sparkles, UsersRound } from "lucide-react"
import { applyToJobAction } from "@/app/jobs/actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export type JobsBrowserJob = {
  id: string
  title: string
  description: string
  location: string
  compensation: string | null
  techStack: string[]
  category: string | null
  benefits: string | null
  tags: string[]
  applicantCount: number
  hasApplied: boolean
  createdAt: string
  createdBy?: {
    email: string
  } | null
  applicants?: {
    id: string
    email: string
    appliedAt: string
  }[]
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

function formatRelativeDate(value: string) {
  const diffInSeconds = Math.round((new Date(value).getTime() - Date.now()) / 1000)
  const divisions = [
    { amount: 60, name: "second" },
    { amount: 60, name: "minute" },
    { amount: 24, name: "hour" },
    { amount: 7, name: "day" },
    { amount: 4.345, name: "week" },
    { amount: 12, name: "month" },
    { amount: Number.POSITIVE_INFINITY, name: "year" },
  ] as const

  let duration = diffInSeconds

  for (const division of divisions) {
    if (Math.abs(duration) < division.amount) {
      return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(Math.round(duration), division.name)
    }

    duration /= division.amount
  }

  return formatDateTime(value)
}

function matchesJob(job: JobsBrowserJob, query: string) {
  const haystack = [
    job.title,
    job.description,
    job.location,
    job.compensation,
    job.category,
    job.benefits,
    ...job.techStack,
    ...job.tags,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()

  return haystack.includes(query.toLowerCase())
}

function ApplyControl({ job }: { job: JobsBrowserJob }) {
  if (job.hasApplied) {
    return (
      <Badge className="gap-2">
        <CheckCircle2 className="h-3 w-3" />
        Applied
      </Badge>
    )
  }

  return (
    <form action={applyToJobAction}>
      <input type="hidden" name="jobId" value={job.id} />
      <Button type="submit">Apply</Button>
    </form>
  )
}

function EmptyDetail({ jobsCount }: { jobsCount: number }) {
  return (
    <Card className="h-full rounded-lg">
      <CardContent className="flex min-h-[420px] flex-col items-center justify-center gap-5 p-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Sparkles className="h-8 w-8" />
        </div>
        <div className="max-w-md space-y-2">
          <h2 className="text-2xl font-semibold">Find your next role with M14</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Select a job from the list to review the full description, benefits, stack, and application status.
          </p>
        </div>
        <div className="grid w-full max-w-md gap-3 sm:grid-cols-2">
          <div className="rounded-md border p-4">
            <div className="text-2xl font-semibold">{jobsCount}</div>
            <div className="text-sm text-muted-foreground">active roles</div>
          </div>
          <div className="rounded-md border p-4">
            <div className="text-2xl font-semibold">1x</div>
            <div className="text-sm text-muted-foreground">application per role</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function JobDetail({ job, showSuperAdminDetails }: { job: JobsBrowserJob; showSuperAdminDetails: boolean }) {
  return (
    <Card className="h-full rounded-lg">
      <CardContent className="space-y-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {job.category ? <Badge variant="secondary">{job.category}</Badge> : null}
              {job.compensation ? <Badge variant="outline">{job.compensation}</Badge> : null}
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-normal">{job.title}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {job.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <BriefcaseBusiness className="h-4 w-4" />
                  {job.applicantCount} applicants
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" />
                  {formatRelativeDate(job.createdAt)}
                </span>
              </div>
            </div>
          </div>
          <ApplyControl job={job} />
        </div>

        <section className="space-y-2">
          <h3 className="text-sm font-semibold uppercase text-muted-foreground">Description</h3>
          <p className="whitespace-pre-line text-sm leading-7">{job.description}</p>
        </section>

        {job.benefits ? (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold uppercase text-muted-foreground">Benefits</h3>
            <p className="whitespace-pre-line text-sm leading-7">{job.benefits}</p>
          </section>
        ) : null}

        {job.techStack.length > 0 ? (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold uppercase text-muted-foreground">Tech stack</h3>
            <div className="flex flex-wrap gap-2">
              {job.techStack.map((item) => (
                <Badge key={`${job.id}-stack-${item}`} variant="outline">
                  {item}
                </Badge>
              ))}
            </div>
          </section>
        ) : null}

        {job.tags.length > 0 ? (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold uppercase text-muted-foreground">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {job.tags.map((item) => (
                <Badge key={`${job.id}-tag-${item}`} variant="secondary">
                  {item}
                </Badge>
              ))}
            </div>
          </section>
        ) : null}

        {showSuperAdminDetails ? (
          <section className="space-y-4 border-t pt-5">
            <div className="flex items-center gap-2">
              <UsersRound className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold uppercase text-muted-foreground">Super admin details</h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border p-4">
                <div className="mb-1 text-sm font-medium text-muted-foreground">Created by</div>
                <p className="break-all text-sm font-semibold">{job.createdBy?.email ?? "Unknown user"}</p>
              </div>
              <div className="rounded-md border p-4">
                <div className="mb-1 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <CalendarDays className="h-4 w-4" />
                  Created
                </div>
                <p className="text-sm font-semibold">{formatDateTime(job.createdAt)}</p>
              </div>
            </div>

            <div className="rounded-md border">
              <div className="border-b px-4 py-3">
                <h4 className="text-sm font-semibold">Applicants</h4>
              </div>
              {job.applicants && job.applicants.length > 0 ? (
                <div className="divide-y">
                  {job.applicants.map((applicant) => (
                    <div key={applicant.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                      <span className="break-all text-sm font-medium">{applicant.email}</span>
                      <span className="text-sm text-muted-foreground">{formatDateTime(applicant.appliedAt)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-6 text-sm text-muted-foreground">No users have applied yet.</div>
              )}
            </div>
          </section>
        ) : null}
      </CardContent>
    </Card>
  )
}

export function JobsBrowser({ jobs, showSuperAdminDetails = false }: { jobs: JobsBrowserJob[]; showSuperAdminDetails?: boolean }) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "applied">("all")
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)

  const filteredJobs = useMemo(
    () =>
      jobs.filter((job) => {
        const matchesFilter = filter === "all" || job.hasApplied
        const matchesSearch = query.trim() ? matchesJob(job, query.trim()) : true

        return matchesFilter && matchesSearch
      }),
    [filter, jobs, query],
  )
  const selectedJob = filteredJobs.find((job) => job.id === selectedJobId) ?? null
  const appliedJobsCount = jobs.filter((job) => job.hasApplied).length

  return (
    <section className="grid min-h-[640px] gap-4 lg:grid-cols-[minmax(280px,30%)_1fr]">
      <aside className="flex min-h-0 flex-col rounded-lg border bg-card">
        <div className="space-y-3 border-b p-3">
          <div className="flex rounded-md border bg-background p-1">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={cn(
                "h-8 flex-1 rounded-sm px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                filter === "all" && "bg-accent text-accent-foreground",
              )}
            >
              All
              <span className="ml-1 text-xs opacity-75">{jobs.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setFilter("applied")}
              className={cn(
                "h-8 flex-1 rounded-sm px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                filter === "applied" && "bg-accent text-accent-foreground",
              )}
            >
              Applied
              <span className="ml-1 text-xs opacity-75">{appliedJobsCount}</span>
            </button>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search jobs"
              className="pl-9"
            />
          </div>
        </div>
        <div className="max-h-[560px] min-h-0 overflow-y-auto p-2">
          {filteredJobs.length > 0 ? (
            <div className="grid gap-2">
              {filteredJobs.map((job) => {
                const isSelected = selectedJobId === job.id

                return (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => setSelectedJobId(job.id)}
                    className={cn(
                      "w-full rounded-md border p-3 text-left transition-colors hover:border-accent hover:bg-accent/10",
                      isSelected && "border-accent bg-accent/15",
                    )}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="line-clamp-2 text-sm font-semibold">{job.title}</h2>
                        {job.hasApplied ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : null}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="truncate">{job.location}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5" />
                        <span>{formatRelativeDate(job.createdAt)}</span>
                      </div>
                      <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">{job.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {job.category ? <Badge variant="secondary">{job.category}</Badge> : null}
                        {job.techStack.slice(0, 2).map((item) => (
                          <Badge key={`${job.id}-preview-${item}`} variant="outline">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
              <Layers3 className="h-8 w-8" />
              {filter === "applied" ? "No applied jobs match your search." : "No active jobs match your search."}
            </div>
          )}
        </div>
      </aside>

      <div className="min-h-[520px]">
        {selectedJob ? (
          <JobDetail job={selectedJob} showSuperAdminDetails={showSuperAdminDetails} />
        ) : (
          <EmptyDetail jobsCount={jobs.length} />
        )}
      </div>
    </section>
  )
}
