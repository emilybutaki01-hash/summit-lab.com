import { Link } from "react-router-dom"
import { useState } from "react"
import { ChevronDown, KeyRound, LogOut, MonitorSmartphone } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu"
import { Separator } from "@/shared/components/ui/separator"
import { SidebarTrigger } from "@/shared/components/ui/sidebar"
import { useAuth } from "@/features/auth/context/auth-provider"
import { humanize, initials } from "@/shared/utils/format"
import { routes } from "@/config/routes.config"

export function AdminHeader({ title }: { title: string }) {
  const { user, logout, logoutAll } = useAuth()
  const [busy, setBusy] = useState(false)
  if (!user) return null

  async function handleLogoutAll() {
    setBusy(true)
    try {
      await logoutAll()
    } catch (error) {
      toast.error("Couldn't sign out everywhere", {
        description: error instanceof Error ? error.message : "Please try again.",
      })
      setBusy(false)
    }
  }

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-md sm:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="h-5" />
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
        <Link to={routes.dashboard} className="hidden text-muted-foreground transition-colors hover:text-foreground sm:inline">
          Summit Lab
        </Link>
        <span aria-hidden="true" className="hidden text-muted-foreground/50 sm:inline">/</span>
        <span className="truncate font-medium">{title}</span>
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" className="h-10 gap-2.5 px-2" disabled={busy} />}
            aria-label="Open profile menu"
          >
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                {initials(user.fullName)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden flex-col items-start leading-tight sm:flex">
              <span className="text-sm font-medium">{user.fullName}</span>
              <span className="text-xs text-muted-foreground">{user.roles[0] ? humanize(user.roles[0]) : "Member"}</span>
            </span>
            <ChevronDown data-icon="inline-end" className="text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col gap-1.5 py-2">
                <span className="text-sm font-medium text-foreground">{user.fullName}</span>
                <span className="truncate text-xs font-normal">{user.email}</span>
                <span className="flex flex-wrap gap-1">
                  {user.roles.map((role) => (
                    <Badge key={role} variant="secondary">
                      {humanize(role)}
                    </Badge>
                  ))}
                </span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem render={<Link to={routes.changePassword} />}>
                <KeyRound />
                Change password
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogoutAll}>
                <MonitorSmartphone />
                Sign out of all devices
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive" onClick={() => void logout()}>
                <LogOut />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
