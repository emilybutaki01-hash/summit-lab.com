import { Link, useLocation } from "react-router-dom"
import { ShieldCheck } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/shared/components/ui/sidebar"
import { BrandMark } from "@/shared/components/branding/brand-mark"
import { usePermissions } from "@/features/auth/hooks/use-permissions"
import { getAdminNavigation, type AdminNavigationGroup } from "@/admin/navigation/admin-navigation"
import { routes } from "@/config/routes.config"

function NavGroup({ group }: { group: AdminNavigationGroup }) {
  const { pathname } = useLocation()
  const visible = group.items.filter((item) => item.visible !== false)
  if (visible.length === 0) return null

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {visible.map((item) => {
            const isActive = item.href
              ? item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
              : false

            return (
              <SidebarMenuItem key={item.title}>
                {item.href ? (
                  <SidebarMenuButton tooltip={item.title} isActive={isActive} render={<Link to={item.href} />}>
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                ) : (
                  <>
                    <SidebarMenuButton tooltip={`${item.title} (coming soon)`} aria-disabled="true" className="opacity-60">
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>Soon</SidebarMenuBadge>
                  </>
                )}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

export function AdminSidebar() {
  const { hasPermission } = usePermissions()
  const navigation = getAdminNavigation(hasPermission)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to={routes.dashboard} />}>
              <BrandMark className="size-8" />
              <div className="flex flex-col gap-0.5 leading-none">
                <span className="font-semibold">Summit Lab</span>
                <span className="text-xs text-sidebar-foreground/60">Admin Console</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {navigation.map((group) => <NavGroup key={group.label} group={group} />)}
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-start gap-2.5 rounded-xl bg-sidebar-accent p-3 group-data-[collapsible=icon]:hidden">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <ShieldCheck className="size-4" />
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold">Secure session</span>
            <p className="text-xs leading-relaxed text-sidebar-foreground/70">
              You&apos;ll be signed out automatically after a period of inactivity.
            </p>
          </div>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
