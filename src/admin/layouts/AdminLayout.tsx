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
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
