import { Link, useLocation } from "react-router-dom"
import { Badge } from "@/shared/components/ui/badge"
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
import { getAdminNavigation, type AdminNavigationItem } from "@/admin/navigation/admin-navigation"
import { routes } from "@/config/routes.config"

function NavGroup({ label, items }: { label: string; items: AdminNavigationItem[] }) {
  const pathname = useLocation().pathname
  const visible = items.filter((item) => item.visible !== false)
  if (visible.length === 0) return null

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {visible.map((item) => (
            <SidebarMenuItem key={item.title}>
              {item.href ? (
                <SidebarMenuButton
                  tooltip={item.title}
                  isActive={pathname === item.href}
                  render={<Link to={item.href} />}
                >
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
          ))}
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
        <NavGroup label="Workspace" items={navigation.workspace} />
        <NavGroup label="Account" items={navigation.account} />
      </SidebarContent>
      <SidebarFooter>
        <div className="flex flex-col gap-2 rounded-xl bg-sidebar-accent p-3 group-data-[collapsible=icon]:hidden">
          <Badge className="self-start bg-sidebar-primary text-sidebar-primary-foreground">Secure session</Badge>
          <p className="text-xs leading-relaxed text-sidebar-foreground/70">
            Sessions sign out automatically after a period of inactivity.
          </p>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
