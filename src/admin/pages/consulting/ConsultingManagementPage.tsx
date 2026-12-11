import { useEffect, useState, type FormEvent } from "react"
import { Eye, EyeOff, Pencil, Plus, RefreshCw, Send } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/shared/components/ui/button"

import { consultingService } from "@/features/consulting/api/consulting-service"
import type {
  ConsultingCategory,
  ConsultingEngagement,
  ConsultingEnquiry,
  ConsultingProject,
  ConsultingService,
  ConsultingSummary,
  EngagementConversionRequest,
  EngagementRequest,
  ProjectRequest,
  ServiceRequest,
} from "@/features/consulting/types"
import { usePermissions } from "@/features/auth/hooks/use-permissions"
import { PERMISSIONS } from "@/config/permissions.config"
import { routes } from "@/config/routes.config"
import { engagementRequestFromForm, isUuid } from "@/features/consulting/utils/engagement-request"

type Tab = "overview" | "services" | "enquiries" | "engagements" | "projects"

const enquiryStatuses = ["NEW", "UNDER_REVIEW", "ASSIGNED", "PROPOSAL_SENT", "CONVERTED", "DECLINED", "ARCHIVED"] as const
const engagementStatuses = ["PLANNED", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED"] as const
const projectStatuses = ["INITIATED", "IN_PROGRESS", "AT_RISK", "COMPLETED", "CANCELLED"] as const

export default function ConsultingManagementPage() {
  const { hasPermission } = usePermissions()
  const canCreate = hasPermission(PERMISSIONS.CONSULTING_CREATE)
  const canUpdate = hasPermission(PERMISSIONS.CONSULTING_UPDATE)
  const canManage = hasPermission(PERMISSIONS.CONSULTING_MANAGE)

  const [tab, setTab] = useState<Tab>("overview")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [summary, setSummary] = useState<ConsultingSummary | null>(null)
  const [categories, setCategories] = useState<ConsultingCategory[]>([])
  const [services, setServices] = useState<ConsultingService[]>([])
  const [enquiries, setEnquiries] = useState<ConsultingEnquiry[]>([])
  const [engagements, setEngagements] = useState<ConsultingEngagement[]>([])
  const [projects, setProjects] = useState<ConsultingProject[]>([])

  async function refresh() {
    setLoading(true)
    setError("")
    try {
      const [categoryData, serviceData, enquiryData, engagementData] = await Promise.all([
        consultingService.listPublicCategories(),
        consultingService.listAdminServices({ page: 0, size: 20 }),
        consultingService.listEnquiries({ page: 0, size: 20 }),
        consultingService.listEngagements({ page: 0, size: 20 }),
      ])
      setSummary({
        totalEnquiries: enquiryData.totalElements,
        newEnquiries: enquiryData.content.filter((item) => item.status === "NEW").length,
        convertedEnquiries: enquiryData.content.filter((item) => item.status === "CONVERTED").length,
        totalEngagements: engagementData.totalElements,
        activeEngagements: engagementData.content.filter((item) => item.status === "ACTIVE").length,
        completedEngagements: engagementData.content.filter((item) => item.status === "COMPLETED").length,
        activeProjects: projects.filter((item) => item.status === "IN_PROGRESS" || item.status === "AT_RISK").length,
        completedProjects: projects.filter((item) => item.status === "COMPLETED").length,
      })
      setCategories(categoryData)
      setServices(serviceData.content)
      setEnquiries(enquiryData.content)
      setEngagements(engagementData.content)
      if (engagementData.content[0]) {
        const projectData = await consultingService.listProjects(engagementData.content[0].id, { page: 0, size: 20 })
        setProjects(projectData.content)
      } else setProjects([])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load consultancy data.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void refresh() }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="page-title text-gray-900">Consultancy Management</h1>
          <p className="mt-1 text-sm text-gray-500">Manage public services, enquiries, engagements and delivery.</p>
        </div>
        <button onClick={() => void refresh()} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-gray-50">
          <RefreshCw className="size-4" /> Refresh
        </button>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1">
        {(["overview", "services", "enquiries", "engagements", "projects"] as Tab[]).map((item) => (
          <button key={item} onClick={() => setTab(item)} className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${tab === item ? "bg-[#168447] text-white" : "text-gray-600 hover:bg-gray-50"}`}>
            {item}
          </button>
        ))}
      </div>

      {loading ? <p className="py-12 text-center text-sm text-gray-500">Loading consultancy data...</p> : (
        <>
          {tab === "overview" && (
            <Overview summary={summary} />
          )}
          {tab === "services" && <ServicesTab services={services} categories={categories} canCreate={canCreate} canUpdate={canUpdate} onChanged={refresh} />}
          {tab === "enquiries" && <EnquiriesTab enquiries={enquiries} canUpdate={canUpdate} canManage={canManage} onChanged={refresh} />}
          {tab === "engagements" && <EngagementsTab engagements={engagements} enquiries={enquiries} services={services} canCreate={canCreate} canUpdate={canUpdate} onChanged={refresh} />}
          {tab === "projects" && <ProjectsTab projects={projects} engagements={engagements} canCreate={canCreate} canUpdate={canUpdate} onChanged={refresh} />}
        </>
      )}
    </div>
  )
}

function Overview({
  summary,
}: {
  summary: ConsultingSummary | null
}) {
  const items = [
    ["Total enquiries", summary?.totalEnquiries ?? 0],
    ["New enquiries", summary?.newEnquiries ?? 0],
    ["Active engagements", summary?.activeEngagements ?? 0],
    ["Active projects", summary?.activeProjects ?? 0],
  ] as const
  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-2 text-3xl font-bold text-[#292D2B]">{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ServicesTab({ services, categories, canCreate, canUpdate, onChanged }: {
  services: ConsultingService[]
  categories: ConsultingCategory[]
  canCreate: boolean
  canUpdate: boolean
  onChanged: () => Promise<void>
}) {
  const [showForm, setShowForm] = useState(false)
  const [categoryForm, setCategoryForm] = useState(false)
  const [editingService, setEditingService] = useState<ConsultingService | null>(null)
  const [error, setError] = useState("")

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await consultingService.createCategory({
        name: String(form.get("name")),
        description: String(form.get("description") || "") || undefined,
        displayOrder: Number(form.get("displayOrder") || 0),
        active: true,
      })
      setCategoryForm(false)
      await onChanged()
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to create category.") }
  }

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (
      editingService?.published &&
      form.get("published") !== "on" &&
      !window.confirm(`Unpublish "${editingService.title}" from the public website?`)
    ) return
    const payload: ServiceRequest = {
      categoryId: String(form.get("categoryId") || "") || null,
      departmentId: editingService?.departmentId,
      title: String(form.get("title")),
      summary: String(form.get("summary") || "") || undefined,
      description: String(form.get("description")),
      objectives: String(form.get("objectives") || "") || undefined,
      scope: String(form.get("scope") || "") || undefined,
      requirements: String(form.get("requirements") || "") || undefined,
      featured: form.get("featured") === "on",
      published: form.get("published") === "on",
    }
    try {
      if (editingService) {
        await consultingService.updateService(editingService.id, payload)
      } else {
        await consultingService.createService(payload)
      }
      setShowForm(false)
      setEditingService(null)
      await onChanged()
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to save service.") }
  }

  async function changePublication(service: ConsultingService, published: boolean) {
    if (service.published && !window.confirm(`Unpublish "${service.title}" from the public website?`)) return
    setError("")
    try {
      await consultingService.updateService(service.id, {
        categoryId: service.categoryId,
        departmentId: service.departmentId,
        title: service.title,
        summary: service.summary ?? undefined,
        description: service.description,
        objectives: service.objectives ?? undefined,
        scope: service.scope ?? undefined,
        requirements: service.requirements ?? undefined,
        featured: service.featured,
        published,
      })
      await onChanged()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update service publication status.")
    }
  }

  const inputClass = "mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-600">{error}</p>}
      {(canCreate || canUpdate) && (
        <div className="flex flex-wrap gap-2">
          {canCreate && <Button onClick={() => { setEditingService(null); setShowForm(true); }}><Plus /> New service</Button>}
          {canCreate && <Button variant="outline" onClick={() => setCategoryForm(true)}>New category</Button>}
        </div>
      )}
      {categoryForm && <form onSubmit={saveCategory} className="grid gap-3 rounded-xl border bg-card p-5 sm:grid-cols-3"><label className="text-sm font-medium">Name *<input name="name" required maxLength={120} className={inputClass} /></label><label className="text-sm font-medium">Description<textarea name="description" maxLength={600} className={inputClass} /></label><label className="text-sm font-medium">Display order<input name="displayOrder" type="number" defaultValue={0} className={inputClass} /></label><Button type="submit" className="self-end">Create category</Button></form>}
      {showForm && <form onSubmit={saveService} className="grid gap-4 rounded-xl border bg-card p-5 md:grid-cols-2"><h2 className="text-base font-semibold md:col-span-2">{editingService ? "Edit service" : "Create service"}</h2><label className="text-sm font-medium">Title *<input name="title" required maxLength={180} defaultValue={editingService?.title} className={inputClass} /></label><label className="text-sm font-medium">Category<select name="categoryId" defaultValue={editingService?.categoryId ?? ""} className={inputClass}><option value="">No category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label className="text-sm font-medium md:col-span-2">Summary<textarea name="summary" maxLength={500} defaultValue={editingService?.summary ?? ""} className={inputClass} /></label><label className="text-sm font-medium md:col-span-2">Description *<textarea name="description" required rows={5} defaultValue={editingService?.description} className={inputClass} /></label><label className="text-sm font-medium">Objectives<textarea name="objectives" defaultValue={editingService?.objectives ?? ""} className={inputClass} /></label><label className="text-sm font-medium">Scope<textarea name="scope" defaultValue={editingService?.scope ?? ""} className={inputClass} /></label><label className="text-sm font-medium">Requirements<textarea name="requirements" defaultValue={editingService?.requirements ?? ""} className={inputClass} /></label><div className="flex items-center gap-6 self-end"><label className="text-sm"><input type="checkbox" name="featured" defaultChecked={editingService?.featured} className="mr-2" />Featured</label><label className="text-sm"><input type="checkbox" name="published" defaultChecked={editingService?.published} className="mr-2" />Published</label></div><div className="flex flex-wrap gap-2 md:col-span-2"><Button type="submit">{editingService ? "Save changes" : "Create service"}</Button><Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingService(null); }}>Cancel</Button></div></form>}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b bg-muted/40 text-muted-foreground"><tr><th className="px-5 py-3">Service</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Visibility</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-border">{services.map((service) => <tr key={service.id} className="hover:bg-muted/20"><td className="px-5 py-4"><p className="font-semibold">{service.title}</p><p className="mt-1 text-xs text-muted-foreground">{service.slug}</p></td><td className="px-5 py-4">{service.categoryName || "-"}</td><td className="px-5 py-4">{service.published ? "Published" : "Draft"}</td><td className="px-5 py-4"><div className="flex flex-wrap justify-end gap-2">{service.published && <Button type="button" size="sm" variant="ghost" render={<Link to={routes.consultancyServiceFor(service.slug)} target="_blank" rel="noreferrer" />}><Eye /> Preview</Button>}{canUpdate && <Button type="button" size="sm" variant="outline" onClick={() => { setEditingService(service); setShowForm(true); }}><Pencil /> Edit</Button>}{canUpdate && <Button type="button" size="sm" variant={service.published ? "outline" : "default"} onClick={() => void changePublication(service, !service.published)}>{service.published ? <><EyeOff /> Unpublish</> : <><Send /> Publish</>}</Button>}</div></td></tr>)}</tbody></table>
        </div>
        {services.length === 0 && <p className="p-10 text-center text-gray-500">No consultancy services found.</p>}
      </div>
    </div>
  )
}

function EnquiriesTab({ enquiries, canUpdate, canManage, onChanged }: {
  enquiries: ConsultingEnquiry[]
  canUpdate: boolean
  canManage: boolean
  onChanged: () => Promise<void>
}) {
  const [error, setError] = useState("")
  async function updateEnquiry(id: string, status: string) {
    try { await consultingService.updateEnquiry(id, { status }); await onChanged() } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to update enquiry.") }
  }
  async function convertEnquiry(enquiry: ConsultingEnquiry) {
    const title = window.prompt("Engagement title", enquiry.subject)
    const organizationId = window.prompt("Client organization UUID")
    if (!title || !organizationId) return
    if (!isUuid(organizationId.trim()) || !isUuid(enquiry.id)) {
      setError("Client organization and enquiry identifiers must be valid UUIDs.")
      return
    }
    const payload: EngagementConversionRequest = {
      title,
      clientOrganizationId: organizationId.trim(),
      clientOrganizationName: enquiry.organizationName,
      serviceId: enquiry.serviceId,
      sourceEnquiryId: enquiry.id,
      status: "PLANNED",
    }
    try { await consultingService.convertEnquiry(enquiry.id, payload); await onChanged() } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to convert enquiry.") }
  }
  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-red-600">{error}</p>}
      {enquiries.map((enquiry) => <article key={enquiry.id} className="rounded-xl border border-gray-200 bg-white p-5"><div className="flex flex-col justify-between gap-4 sm:flex-row"><div><div className="flex items-center gap-2"><h3 className="font-bold">{enquiry.organizationName}</h3><span className="text-xs text-gray-500">{enquiry.referenceCode}</span></div><p className="mt-1 text-sm text-gray-600">{enquiry.subject}</p><p className="mt-2 text-sm text-gray-500">{enquiry.contactName} · {enquiry.contactEmail}</p></div>{canUpdate && <select value={enquiry.status} onChange={(event) => void updateEnquiry(enquiry.id, event.target.value)} className="h-10 rounded-lg border border-gray-300 px-3 text-sm">{enquiryStatuses.map((status) => <option key={status}>{status}</option>)}</select>}</div>{enquiry.scopeDetails && <p className="mt-4 border-t pt-4 text-sm text-gray-600">{enquiry.scopeDetails}</p>}{canManage && enquiry.status !== "CONVERTED" && <button onClick={() => void convertEnquiry(enquiry)} className="mt-4 rounded-lg bg-[#292D2B] px-4 py-2 text-sm font-semibold text-white">Convert to engagement</button>}</article>)}
      {enquiries.length === 0 && <p className="rounded-xl border border-dashed p-10 text-center text-gray-500">No enquiries found.</p>}
    </div>
  )
}

function EngagementsTab({ engagements, enquiries, services, canCreate, canUpdate, onChanged }: {
  engagements: ConsultingEngagement[]
  enquiries: ConsultingEnquiry[]
  services: ConsultingService[]
  canCreate: boolean
  canUpdate: boolean
  onChanged: () => Promise<void>
}) {
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState("")
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    try {
      const payload = engagementRequestFromForm(new FormData(event.currentTarget))
      await consultingService.createEngagement(payload)
      setShowForm(false)
      await onChanged()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create engagement.")
    }
  }
  const inputClass = "mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
  return <div className="space-y-4">{error && <p role="alert" className="text-sm text-red-600">{error}</p>}{canCreate && <button onClick={() => { setError(""); setShowForm(true) }} className="inline-flex items-center gap-2 rounded-lg bg-[#168447] px-4 py-2.5 text-sm font-semibold text-white"><Plus className="size-4" /> New engagement</button>}{showForm && <form onSubmit={save} className="grid gap-4 rounded-xl border bg-white p-5 md:grid-cols-2"><label className="text-sm font-medium md:col-span-2">Title *<input name="title" required maxLength={220} className={inputClass} /></label><label className="text-sm font-medium">Client organization UUID *<input name="clientOrganizationId" required className={inputClass} /></label><label className="text-sm font-medium">Client organization name *<input name="clientOrganizationName" required maxLength={180} className={inputClass} /></label><label className="text-sm font-medium">Service *<select name="service" required className={inputClass}><option value="">Select a service</option>{services.map((service) => <option key={service.id} value={service.title}>{service.title}</option>)}</select></label><label className="text-sm font-medium">Enquiry<select name="enquiryId" className={inputClass}><option value="">No enquiry</option>{enquiries.map((enquiry) => <option key={enquiry.id} value={enquiry.id}>{enquiry.referenceCode} - {enquiry.subject}</option>)}</select></label><label className="text-sm font-medium">Department UUID<input name="departmentId" className={inputClass} /></label><label className="text-sm font-medium">Lead consultant UUID<input name="leadConsultantId" className={inputClass} /></label><label className="text-sm font-medium">Start date<input type="date" name="startDate" required className={inputClass} /></label><label className="text-sm font-medium">End date<input type="date" name="endDate" required className={inputClass} /></label><label className="text-sm font-medium">Contract value<input type="number" min={0} step="0.01" name="contractValue" required className={inputClass} /></label><label className="text-sm font-medium">Progress %<input type="number" min={0} max={100} step={1} name="progressPercentage" defaultValue={0} className={inputClass} /></label><label className="text-sm font-medium">Status<select name="status" className={inputClass}>{engagementStatuses.map((status) => <option key={status}>{status}</option>)}</select></label><button className="h-11 rounded-lg bg-[#168447] px-5 text-sm font-semibold text-white md:col-span-2">Create engagement</button></form>}<div className="grid gap-4 md:grid-cols-2">{engagements.map((engagement) => <article key={engagement.id} className="rounded-xl border border-gray-200 bg-white p-5"><p className="text-xs text-gray-500">{engagement.engagementCode}</p><h3 className="mt-1 font-bold">{engagement.title}</h3><p className="mt-2 text-sm text-gray-600">{engagement.clientOrganizationName}</p><div className="mt-4 flex items-center justify-between"><span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold">{engagement.status}</span><span className="text-sm font-semibold">{engagement.progressPercentage}%</span></div></article>)}</div>{engagements.length === 0 && <p className="rounded-xl border border-dashed p-10 text-center text-gray-500">No engagements found.</p>}</div>
}

function ProjectsTab({ projects, engagements, canCreate, canUpdate, onChanged }: {
  projects: ConsultingProject[]
  engagements: ConsultingEngagement[]
  canCreate: boolean
  canUpdate: boolean
  onChanged: () => Promise<void>
}) {
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState("")
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const payload: ProjectRequest = { engagementId: String(form.get("engagementId")), name: String(form.get("name")), description: String(form.get("description") || "") || undefined, projectManagerId: String(form.get("projectManagerId") || "") || null, startDate: String(form.get("startDate") || "") || undefined, targetEndDate: String(form.get("targetEndDate") || "") || undefined, completionPercentage: Number(form.get("completionPercentage") || 0), status: String(form.get("status")) as ProjectRequest["status"] }
    try { await consultingService.createProject(payload); setShowForm(false); await onChanged() } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to create project.") }
  }
  const inputClass = "mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
  return <div className="space-y-4">{error && <p className="text-sm text-red-600">{error}</p>}{canCreate && <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#168447] px-4 py-2.5 text-sm font-semibold text-white"><Plus className="size-4" /> New project</button>}{showForm && <form onSubmit={save} className="grid gap-4 rounded-xl border bg-white p-5 md:grid-cols-2"><label className="text-sm font-medium">Engagement *<select name="engagementId" required className={inputClass}>{engagements.map((engagement) => <option key={engagement.id} value={engagement.id}>{engagement.title}</option>)}</select></label><label className="text-sm font-medium">Project name *<input name="name" required maxLength={200} className={inputClass} /></label><label className="text-sm font-medium md:col-span-2">Description<textarea name="description" className={inputClass} /></label><label className="text-sm font-medium">Project manager UUID<input name="projectManagerId" className={inputClass} /></label><label className="text-sm font-medium">Completion %<input type="number" min={0} max={100} name="completionPercentage" defaultValue={0} className={inputClass} /></label><label className="text-sm font-medium">Start date<input type="date" name="startDate" className={inputClass} /></label><label className="text-sm font-medium">Target end date<input type="date" name="targetEndDate" className={inputClass} /></label><label className="text-sm font-medium">Status<select name="status" className={inputClass}>{projectStatuses.map((status) => <option key={status}>{status}</option>)}</select></label><button className="h-11 rounded-lg bg-[#168447] px-5 text-sm font-semibold text-white md:col-span-2">Create project</button></form>}<div className="grid gap-4 md:grid-cols-2">{projects.map((project) => <article key={project.id} className="rounded-xl border border-gray-200 bg-white p-5"><p className="text-xs text-gray-500">{project.projectCode}</p><h3 className="mt-1 font-bold">{project.name}</h3><p className="mt-2 text-sm text-gray-600">{project.engagementTitle}</p><div className="mt-4 flex justify-between"><span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold">{project.status}</span><span className="text-sm font-semibold">{project.completionPercentage}%</span></div></article>)}</div>{projects.length === 0 && <p className="rounded-xl border border-dashed p-10 text-center text-gray-500">No projects found.</p>}</div>
}
