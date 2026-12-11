import { useCallback, useEffect, useState, type FormEvent } from "react"
import { Eye, Pencil, Plus, Trash2, Upload, X } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Input } from "@/shared/components/forms/input"
import { Textarea } from "@/shared/components/ui/textarea"
import { ImageEditorDialog } from "@/features/blog/components/ImageEditorDialog"
import { usePermissions } from "@/features/auth/hooks/use-permissions"
import { PERMISSIONS } from "@/config/permissions.config"
import { galleryService } from "@/features/gallery/api/gallery-service"
import { routes } from "@/config/routes.config"
import type {
  GalleryAlbum,
  GalleryAlbumRequest,
  GalleryCategory,
  GalleryImage,
  GalleryImageMetadataRequest,
  GalleryPublicationStatus,
  GalleryVideo,
  YouTubeVideoRequest,
} from "@/features/gallery/types"

type GalleryTab = "albums" | "images" | "videos" | "categories"
const tabs: { id: GalleryTab; label: string }[] = [
  { id: "albums", label: "Albums" },
  { id: "images", label: "Images" },
  { id: "videos", label: "Videos" },
  { id: "categories", label: "Categories" },
]
const statuses: GalleryPublicationStatus[] = ["DRAFT", "PUBLISHED", "ARCHIVED"]
const controlClass = "mt-1 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
const textAreaClass = "mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"

function formString(data: FormData, name: string) {
  return String(data.get(name) ?? "").trim()
}

function formNumber(data: FormData, name: string) {
  return Number(data.get(name) || 0)
}

function formBoolean(data: FormData, name: string) {
  return data.get(name) === "on"
}

function statusFrom(data: FormData): GalleryPublicationStatus {
  const value = formString(data, "status")
  return statuses.find((item) => item === value) ?? "DRAFT"
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-medium">{label}{children}</label>
}

function ActionButton({
  label,
  onClick,
  disabled,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <Button type="button" size="sm" variant="outline" aria-label={label} onClick={onClick} disabled={disabled}>
      <Pencil /> {label}
    </Button>
  )
}

export default function GalleryManagementPage() {
  const { hasPermission } = usePermissions()
  const canCreateCategory = hasPermission(PERMISSIONS.GALLERY_CREATE) || hasPermission(PERMISSIONS.GALLERY_MANAGE)
  const canCreateAlbum = hasPermission(PERMISSIONS.GALLERY_CREATE)
  const canUpdateAlbum = hasPermission(PERMISSIONS.GALLERY_UPDATE)
  const canPublishAlbum = hasPermission(PERMISSIONS.GALLERY_PUBLISH)
  const canDeleteAlbum = hasPermission(PERMISSIONS.GALLERY_DELETE)
  const canCreateImage = hasPermission(PERMISSIONS.GALLERY_CREATE)
  const canUpdateImage = hasPermission(PERMISSIONS.GALLERY_UPDATE)
  const canPublishImage = hasPermission(PERMISSIONS.GALLERY_PUBLISH)
  const canDeleteImage = hasPermission(PERMISSIONS.GALLERY_DELETE)
  const canViewVideos = hasPermission(PERMISSIONS.VIDEO_VIEW)
  const canCreateVideo = hasPermission(PERMISSIONS.VIDEO_CREATE)
  const canUpdateVideo = hasPermission(PERMISSIONS.VIDEO_UPDATE) || hasPermission(PERMISSIONS.VIDEO_MANAGE)
  const canPublishVideo = hasPermission(PERMISSIONS.VIDEO_PUBLISH)
  const canDeleteVideo = hasPermission(PERMISSIONS.VIDEO_DELETE)
  const [activeTab, setActiveTab] = useState<GalleryTab>("albums")
  const [categories, setCategories] = useState<GalleryCategory[]>([])
  const [albums, setAlbums] = useState<GalleryAlbum[]>([])
  const [images, setImages] = useState<GalleryImage[]>([])
  const [videos, setVideos] = useState<GalleryVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [editingAlbum, setEditingAlbum] = useState<GalleryAlbum | null>(null)
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null)
  const [editingVideo, setEditingVideo] = useState<GalleryVideo | null>(null)
  const [imageFileToEdit, setImageFileToEdit] = useState<File | null>(null)
  const [editedImageFile, setEditedImageFile] = useState<File | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const [categoryList, albumList, imageList, videoList] = await Promise.all([
        galleryService.listAdminCategories(),
        galleryService.listAdminAlbums(),
        galleryService.listAdminImages(),
        canViewVideos ? galleryService.listAdminVideos() : Promise.resolve([]),
      ])
      setCategories(categoryList)
      setAlbums(albumList)
      setImages(imageList)
      setVideos(videoList)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load gallery management data.")
    } finally {
      setLoading(false)
    }
  }, [canViewVideos])

  useEffect(() => {
    void load()
  }, [load])

  async function runAction(action: () => Promise<unknown>): Promise<boolean> {
    setSaving(true)
    setError("")
    try {
      await action()
      await load()
      setEditingAlbum(null)
      setEditingImage(null)
      setEditingVideo(null)
      setImageFileToEdit(null)
      setEditedImageFile(null)
      return true
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The gallery action could not be completed.")
      return false
    } finally {
      setSaving(false)
    }
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const saved = await runAction(() => galleryService.createCategory({
      name: formString(data, "name"),
      description: formString(data, "description"),
      displayOrder: formNumber(data, "displayOrder"),
      active: formBoolean(data, "active"),
    }))
    if (saved) form.reset()
  }

  async function saveAlbum(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const payload: GalleryAlbumRequest = {
      title: formString(data, "title"),
      description: formString(data, "description"),
      categoryId: formString(data, "categoryId") || undefined,
      featured: formBoolean(data, "featured"),
      displayOrder: formNumber(data, "displayOrder"),
      status: canPublishAlbum ? statusFrom(data) : editingAlbum?.status ?? "DRAFT",
    }
    if (editingAlbum) {
      await runAction(() => galleryService.updateAlbum(editingAlbum.id, payload))
    } else {
      await runAction(() => galleryService.createAlbum(payload))
    }
  }

  async function saveImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const selectedFile = editedImageFile ?? data.get("file")
    const metadata: GalleryImageMetadataRequest = {
      albumId: formString(data, "albumId") || undefined,
      categoryId: formString(data, "categoryId") || undefined,
      title: formString(data, "title"),
      caption: formString(data, "caption"),
      description: formString(data, "description"),
      altText: formString(data, "altText"),
      featured: formBoolean(data, "featured"),
      displayOrder: formNumber(data, "displayOrder"),
      status: canPublishImage ? statusFrom(data) : editingImage?.status ?? "DRAFT",
    }
    if (editingImage) {
      if (selectedFile instanceof File && selectedFile.size > 0) {
        await runAction(() => galleryService.replaceImage(editingImage.id, selectedFile, metadata))
      } else {
        await runAction(() => galleryService.updateImage(editingImage.id, metadata))
      }
    } else if (selectedFile instanceof File && selectedFile.size > 0) {
      await runAction(() => galleryService.uploadImage(selectedFile, metadata))
    } else {
      setError("Choose an image file to upload.")
    }
  }

  async function saveVideo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const publicationDate = formString(data, "publicationDate")
    const payload: YouTubeVideoRequest = {
      youtubeUrlOrId: formString(data, "youtubeUrlOrId") || undefined,
      title: formString(data, "title"),
      description: formString(data, "description"),
      thumbnailUrl: formString(data, "thumbnailUrl"),
      publicationDate: publicationDate ? new Date(publicationDate).toISOString() : undefined,
      categoryId: formString(data, "categoryId") || undefined,
      displayOrder: formNumber(data, "displayOrder"),
      featured: formBoolean(data, "featured"),
      status: canPublishVideo ? statusFrom(data) : editingVideo?.status ?? "DRAFT",
    }
    if (editingVideo) {
      await runAction(() => galleryService.updateVideo(editingVideo.id, payload))
    } else {
      await runAction(() => galleryService.createVideo(payload))
    }
  }

  async function changeVideoStatus(videoId: string, value: string) {
    const nextStatus = statuses.find((item) => item === value)
    if (nextStatus) await runAction(() => galleryService.setVideoStatus(videoId, nextStatus))
  }

  async function changeImageStatus(image: GalleryImage, nextStatus: GalleryPublicationStatus) {
    await runAction(() => galleryService.updateImage(image.id, {
      albumId: image.albumId ?? undefined,
      categoryId: image.categoryId ?? undefined,
      title: image.title,
      caption: image.caption,
      description: image.description,
      altText: image.altText,
      featured: image.featured ?? false,
      displayOrder: image.displayOrder ?? 0,
      status: nextStatus,
    }))
  }

  async function changeAlbumStatus(album: GalleryAlbum, nextStatus: GalleryPublicationStatus) {
    await runAction(() => galleryService.updateAlbum(album.id, {
      title: album.title,
      description: album.description,
      categoryId: album.categoryId ?? undefined,
      featured: album.featured ?? false,
      displayOrder: album.displayOrder ?? 0,
      status: nextStatus,
    }))
  }

  const showError = error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Gallery management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage albums, images, categories, and YouTube videos.</p>
        </div>
        <Button type="button" variant="outline" onClick={() => void load()} disabled={loading}>
          Refresh
        </Button>
      </div>
      <nav aria-label="Gallery management sections" className="flex flex-wrap gap-2 border-b pb-3">
        {tabs.filter((tab) => tab.id !== "videos" || canViewVideos).map((tab) => (
          <Button
            key={tab.id}
            type="button"
            variant={activeTab === tab.id ? "default" : "outline"}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </nav>
      {showError}
      {loading ? <p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading gallery…</p> : (
        <>
          {activeTab === "categories" && (
            <section className="space-y-5">
              {canCreateCategory && (
                <Card>
                  <CardHeader><CardTitle>Create category</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={saveCategory} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <Field label="Name *"><Input name="name" required maxLength={100} /></Field>
                      <Field label="Description"><Input name="description" maxLength={400} /></Field>
                      <Field label="Display order"><Input name="displayOrder" type="number" defaultValue={0} /></Field>
                      <label className="flex items-center gap-2 self-end pb-2 text-sm"><input name="active" type="checkbox" defaultChecked /> Active</label>
                      <Button type="submit" disabled={saving} className="sm:col-span-2 lg:col-span-4"><Plus /> Create category</Button>
                    </form>
                  </CardContent>
                </Card>
              )}
              <Card>
                <CardHeader><CardTitle>Active categories</CardTitle></CardHeader>
                <CardContent>
                  {categories.length ? <ul className="divide-y">{categories.map((category) => (
                    <li key={category.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                      <span className="font-medium">{category.name}{category.description && <span className="ml-2 font-normal text-muted-foreground">{category.description}</span>}</span>
                      <span className="text-muted-foreground">Order {category.displayOrder}</span>
                    </li>
                  ))}</ul> : <p className="text-sm text-muted-foreground">No active categories are available.</p>}
                  <p className="mt-3 text-xs text-muted-foreground">The API does not provide category listing or update operations for inactive categories.</p>
                </CardContent>
              </Card>
            </section>
          )}

          {activeTab === "albums" && (
            <section className="space-y-5">
              {(canCreateAlbum || editingAlbum) && (
                <Card>
                  <CardHeader><CardTitle>{editingAlbum ? "Edit album" : "Create album"}</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={saveAlbum} className="grid gap-4 sm:grid-cols-2">
                      <Field label="Title *"><Input name="title" required maxLength={160} defaultValue={editingAlbum?.title} /></Field>
                      <Field label="Category">
                        <select name="categoryId" defaultValue={editingAlbum?.categoryId ?? ""} className={controlClass}>
                          <option value="">No category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                        </select>
                      </Field>
                      <Field label="Description"><Textarea name="description" maxLength={1000} defaultValue={editingAlbum?.description} className={textAreaClass} /></Field>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Display order"><Input name="displayOrder" type="number" defaultValue={editingAlbum?.displayOrder ?? 0} /></Field>
                        {canPublishAlbum && <Field label="Status"><select name="status" defaultValue={editingAlbum?.status ?? "DRAFT"} className={controlClass}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></Field>}
                        <label className="flex items-center gap-2 text-sm"><input name="featured" type="checkbox" defaultChecked={editingAlbum?.featured} /> Featured</label>
                      </div>
                      <div className="flex flex-wrap gap-2 sm:col-span-2">
                        <Button type="submit" disabled={saving}><Plus /> {editingAlbum ? "Save album" : "Create album"}</Button>
                        {editingAlbum && <Button type="button" variant="outline" onClick={() => setEditingAlbum(null)}><X /> Cancel</Button>}
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}
              <Card>
                <CardHeader><CardTitle>Albums ({albums.length})</CardTitle></CardHeader>
                <CardContent>
                  {albums.length ? <ul className="divide-y">{albums.map((album) => (
                    <li key={album.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div><p className="font-medium">{album.title}</p><p className="mt-1 text-xs text-muted-foreground">{album.status} · {album.categoryName || "No category"} · {album.images.length} images</p></div>
                      <div className="flex flex-wrap gap-2">
                        {album.status === "PUBLISHED" && (
                          <Button size="sm" variant="ghost" render={<Link to={routes.galleryAlbumFor(album.slug)} />}>
                            <Eye /> View
                          </Button>
                        )}
                        {canUpdateAlbum && <ActionButton label="Edit" onClick={() => { setEditingAlbum(album); setActiveTab("albums") }} />}
                        {canPublishAlbum && album.status === "PUBLISHED" ? (
                          <Button size="sm" variant="outline" disabled={saving} onClick={() => void changeAlbumStatus(album, "DRAFT")}>Unpublish</Button>
                        ) : canPublishAlbum && (
                          <Button size="sm" disabled={saving} onClick={() => void runAction(() => galleryService.publishAlbum(album.id))}>Publish</Button>
                        )}
                        {canDeleteAlbum && <Button size="sm" variant="destructive" disabled={saving} onClick={() => window.confirm(`Delete “${album.title}” and its images?`) && void runAction(() => galleryService.deleteAlbum(album.id))}><Trash2 /> Delete</Button>}
                      </div>
                    </li>
                  ))}</ul> : <p className="text-sm text-muted-foreground">No albums found.</p>}
                </CardContent>
              </Card>
            </section>
          )}

          {activeTab === "images" && (
            <section className="space-y-5">
              {(canCreateImage || editingImage) && (
                <Card>
                  <CardHeader><CardTitle>{editingImage ? "Edit image" : "Upload image"}</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={saveImage} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <Field label={editingImage ? "Replace file (optional)" : "Image file *"}>
                        <Input
                          name="file"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          required={!editingImage && !editedImageFile}
                          onChange={(event) => {
                            const file = event.currentTarget.files?.[0]
                            setEditedImageFile(null)
                            if (file) setImageFileToEdit(file)
                            event.currentTarget.value = ""
                          }}
                        />
                      </Field>
                      <Field label="Album"><select name="albumId" defaultValue={editingImage?.albumId ?? ""} className={controlClass}><option value="">No album</option>{albums.map((album) => <option key={album.id} value={album.id}>{album.title}</option>)}</select></Field>
                      <Field label="Category"><select name="categoryId" defaultValue={editingImage?.categoryId ?? ""} className={controlClass}><option value="">No category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></Field>
                      <Field label="Title"><Input name="title" maxLength={180} defaultValue={editingImage?.title} /></Field>
                      <Field label="Caption"><Input name="caption" maxLength={400} defaultValue={editingImage?.caption} /></Field>
                      <Field label="Alt text *"><Input name="altText" required maxLength={300} defaultValue={editingImage?.altText} /></Field>
                      <Field label="Description"><Textarea name="description" maxLength={1500} defaultValue={editingImage?.description} className={textAreaClass} /></Field>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Display order"><Input name="displayOrder" type="number" defaultValue={editingImage?.displayOrder ?? 0} /></Field>
                        {canPublishImage && <Field label="Status"><select name="status" defaultValue={editingImage?.status ?? "DRAFT"} className={controlClass}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></Field>}
                        <label className="flex items-center gap-2 text-sm"><input name="featured" type="checkbox" defaultChecked={editingImage?.featured} /> Featured</label>
                      </div>
                      <div className="flex flex-wrap items-end gap-2">
                        <Button type="submit" disabled={saving}><Upload /> {editingImage ? "Save image" : "Upload image"}</Button>
                        {editingImage && <Button type="button" variant="outline" onClick={() => { setEditingImage(null); setEditedImageFile(null); }}><X /> Cancel</Button>}
                      </div>
                    </form>
                    <p className="mt-3 text-xs text-muted-foreground">
                      JPEG, PNG, WEBP, and GIF up to 10 MiB. Selected files open the crop and adjustment editor before saving.
                      Alt text is required.
                    </p>
                  </CardContent>
                </Card>
              )}
              <Card>
                <CardHeader><CardTitle>Images ({images.length})</CardTitle></CardHeader>
                <CardContent>
                  {images.length ? <ul className="divide-y">{images.map((image) => (
                    <li key={image.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        {image.media?.secureUrl && (
                          <img
                            src={image.media.secureUrl}
                            alt={image.altText}
                            className="size-16 shrink-0 rounded-lg border object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium">{image.title || image.altText}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{image.status} · {image.albumTitle || "Unassigned"}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {canUpdateImage && (
                          <ActionButton
                            label="Edit"
                            onClick={() => {
                              setImageFileToEdit(null)
                              setEditedImageFile(null)
                              setEditingImage(image)
                            }}
                          />
                        )}
                        {canPublishImage && (
                          <Button
                            size="sm"
                            variant={image.status === "PUBLISHED" ? "outline" : "default"}
                            disabled={saving}
                            onClick={() => void changeImageStatus(image, image.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED")}
                          >
                            {image.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                          </Button>
                        )}
                        {canDeleteImage && <Button size="sm" variant="destructive" disabled={saving} onClick={() => window.confirm("Delete this image?") && void runAction(() => galleryService.deleteImage(image.id))}><Trash2 /> Delete</Button>}
                      </div>
                    </li>
                  ))}</ul> : <p className="text-sm text-muted-foreground">No images found.</p>}
                </CardContent>
              </Card>
            </section>
          )}

          {activeTab === "videos" && canViewVideos && (
            <section className="space-y-5">
              {(canCreateVideo || editingVideo) && (
                <Card>
                  <CardHeader><CardTitle>{editingVideo ? "Edit video" : "Add YouTube video"}</CardTitle></CardHeader>
                  <CardContent>
                    <form onSubmit={saveVideo} className="grid gap-4 sm:grid-cols-2">
                      {!editingVideo && <Field label="YouTube video URL *"><Input name="youtubeUrlOrId" required maxLength={500} placeholder="https://www.youtube.com/watch?v=..." /></Field>}
                      <Field label="Title"><Input name="title" maxLength={220} defaultValue={editingVideo?.title} /></Field>
                      <Field label="Category"><select name="categoryId" defaultValue={editingVideo?.categoryId ?? ""} className={controlClass}><option value="">No category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></Field>
                      <Field label="Description"><Textarea name="description" maxLength={3000} defaultValue={editingVideo?.description} className={textAreaClass} /></Field>
                      <Field label="Thumbnail URL"><Input name="thumbnailUrl" maxLength={600} defaultValue={editingVideo?.thumbnailUrl} /></Field>
                      <Field label="Publication date"><Input name="publicationDate" type="datetime-local" defaultValue={editingVideo?.publicationDate ? editingVideo.publicationDate.slice(0, 16) : ""} /></Field>
                      <Field label="Display order"><Input name="displayOrder" type="number" defaultValue={editingVideo?.displayOrder ?? 0} /></Field>
                      {canPublishVideo && <Field label="Status"><select name="status" defaultValue={editingVideo?.status ?? "DRAFT"} className={controlClass}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></Field>}
                      <label className="flex items-center gap-2 text-sm"><input name="featured" type="checkbox" defaultChecked={editingVideo?.featured} /> Featured</label>
                      <div className="flex flex-wrap gap-2 sm:col-span-2">
                        <Button type="submit" disabled={saving}><Plus /> {editingVideo ? "Save video" : "Add video"}</Button>
                        {editingVideo && <Button type="button" variant="outline" onClick={() => setEditingVideo(null)}><X /> Cancel</Button>}
                      </div>
                    </form>
                    {!editingVideo && <p className="mt-3 text-xs text-muted-foreground">Paste a YouTube watch, short, embed, or youtu.be link. The video ID is validated automatically.</p>}
                  </CardContent>
                </Card>
              )}
              <Card>
                <CardHeader><CardTitle>YouTube videos ({videos.length})</CardTitle></CardHeader>
                <CardContent>
                  {videos.length ? <ul className="divide-y">{videos.map((video) => (
                    <li key={video.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div><p className="font-medium">{video.title || video.youtubeVideoId}</p><a href={video.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">{video.sourceUrl}</a></div>
                      <div className="flex flex-wrap items-center gap-2">
                        {canPublishVideo && (
                          <Button
                            size="sm"
                            variant={video.status === "PUBLISHED" ? "outline" : "default"}
                            disabled={saving}
                            onClick={() => void changeVideoStatus(video.id, video.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED")}
                          >
                            {video.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                          </Button>
                        )}
                        {canUpdateVideo && <Button size="sm" variant="outline" disabled={saving} onClick={() => void runAction(() => galleryService.setVideoFeatured(video.id, !video.featured))}>{video.featured ? "Unfeature" : "Feature"}</Button>}
                        {canUpdateVideo && <ActionButton label="Edit" onClick={() => setEditingVideo(video)} />}
                        {canDeleteVideo && <Button size="sm" variant="destructive" disabled={saving} onClick={() => window.confirm("Remove this video from Summit Lab?") && void runAction(() => galleryService.deleteVideo(video.id))}><Trash2 /> Delete</Button>}
                      </div>
                    </li>
                  ))}</ul> : <p className="text-sm text-muted-foreground">No videos found.</p>}
                </CardContent>
              </Card>
            </section>
          )}
        </>
      )}
      {imageFileToEdit && (
        <ImageEditorDialog
          file={imageFileToEdit}
          open
          aspect={4 / 3}
          presetAspects={[16 / 9, 4 / 3, 1]}
          onCancel={() => setImageFileToEdit(null)}
          onApply={(blob) => {
            const name = imageFileToEdit.name.replace(/\.[^.]+$/, "") || "gallery-image"
            setEditedImageFile(new File([blob], `${name}.png`, { type: "image/png" }))
            setImageFileToEdit(null)
          }}
        />
      )}
    </div>
  )
}
