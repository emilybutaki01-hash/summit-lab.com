import type { ReactNode } from "react"
import { AdminHeader } from "./AdminHeader"
import { AdminSidebar } from "./AdminSidebar"
import { SidebarInset, SidebarProvider } from "@/shared/components/ui/sidebar"

export function AdminLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="admin-theme min-h-svh bg-background text-foreground">
      <SidebarProvider>
        <AdminSidebar />
        <SidebarInset>
          <AdminHeader title={title} />
          <main className="flex-1 bg-muted/30 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto w-full max-w-[1400px]">{children}</div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
