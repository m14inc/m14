import { redirect } from "next/navigation"
import { PlusCircle, Save, Trash2 } from "lucide-react"
import { createJobAction, deleteJobAction, updateJobAction } from "@/app/jobs/actions"
import { AuthenticatedNavigation } from "@/components/authenticated-navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { getCurrentUser } from "@/lib/auth"
import { stringArrayFromJson } from "@/lib/json-arrays"
import { prisma } from "@/lib/prisma"

function csv(values: string[]) {
  return values.join(", ")
}

function JobFields({
  job,
}: {
  job?: {
    title: string
    description: string
    location: string
    active: boolean
    compensation: string | null
    techStack: string[]
    category: string | null
    benefits: string | null
    tags: string[]
  }
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor={job ? `title-${job.title}` : "title-new"}>Title</Label>
        <Input id={job ? `title-${job.title}` : "title-new"} name="title" defaultValue={job?.title} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor={job ? `location-${job.title}` : "location-new"}>Location</Label>
        <Input id={job ? `location-${job.title}` : "location-new"} name="location" defaultValue={job?.location} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor={job ? `compensation-${job.title}` : "compensation-new"}>Compensation</Label>
        <Input id={job ? `compensation-${job.title}` : "compensation-new"} name="compensation" defaultValue={job?.compensation ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={job ? `category-${job.title}` : "category-new"}>Category</Label>
        <Input id={job ? `category-${job.title}` : "category-new"} name="category" defaultValue={job?.category ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={job ? `tech-${job.title}` : "tech-new"}>Tech stack</Label>
        <Input id={job ? `tech-${job.title}` : "tech-new"} name="techStack" defaultValue={job ? csv(job.techStack) : ""} placeholder="React, Node.js, Postgres" />
      </div>
      <div className="space-y-2">
        <Label htmlFor={job ? `tags-${job.title}` : "tags-new"}>Tags</Label>
        <Input id={job ? `tags-${job.title}` : "tags-new"} name="tags" defaultValue={job ? csv(job.tags) : ""} placeholder="Remote, Senior" />
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={job ? `description-${job.title}` : "description-new"}>Description</Label>
        <Textarea id={job ? `description-${job.title}` : "description-new"} name="description" defaultValue={job?.description} required className="min-h-28" />
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={job ? `benefits-${job.title}` : "benefits-new"}>Benefits</Label>
        <Textarea id={job ? `benefits-${job.title}` : "benefits-new"} name="benefits" defaultValue={job?.benefits ?? ""} />
      </div>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input name="active" type="checkbox" defaultChecked={job?.active ?? true} className="h-4 w-4 accent-primary" />
        Active
      </label>
    </div>
  )
}

export default async function ManageJobsPage() {
  const user = await getCurrentUser()

  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER")) {
    redirect("/jobs")
  }

  const jobs = await prisma.job.findMany({
    include: {
      _count: {
        select: { applications: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <main className="min-h-screen bg-background px-4 pb-10 pt-24">
      <AuthenticatedNavigation />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section>
          <h1 className="text-3xl font-bold tracking-normal">Manage jobs</h1>
          <p className="text-muted-foreground">Admins and supers can create and edit jobs. Only supers can remove them.</p>
        </section>

        <Card className="rounded-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <PlusCircle className="h-5 w-5" />
              New job
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createJobAction} className="space-y-5">
              <JobFields />
              <Button type="submit">Create job</Button>
            </form>
          </CardContent>
        </Card>

        <section className="grid gap-4">
          {jobs.map((job) => (
            <Card key={job.id} className="rounded-lg">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle className="text-2xl">{job.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={job.active ? "default" : "secondary"}>{job.active ? "Active" : "Inactive"}</Badge>
                    <Badge variant="outline">{job._count.applications} applicants</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <form action={updateJobAction} className="space-y-5">
                  <input type="hidden" name="id" value={job.id} />
                  <JobFields
                    job={{
                      ...job,
                      techStack: stringArrayFromJson(job.techStack),
                      tags: stringArrayFromJson(job.tags),
                    }}
                  />
                  <Button type="submit">
                    <Save className="h-4 w-4" />
                    Save
                  </Button>
                </form>
                {user.role === "SUPER" ? (
                  <form action={deleteJobAction} className="border-t pt-4">
                    <input type="hidden" name="id" value={job.id} />
                    <Button type="submit" variant="destructive">
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </form>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </section>
      </div>
    </main>
  )
}
