import { ShieldCheck } from "lucide-react"
import { Badge } from "@/shared/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Separator } from "@/shared/components/ui/separator"
import { useAuth } from "@/features/auth/context/auth-provider"
import { formatDateTime, humanize } from "@/shared/utils/format"

export function AccessSummary() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <Card className="h-full bg-forest text-forest-foreground ring-0">
      <CardHeader>
        <div className="flex items-center gap-2">
          <ShieldCheck aria-hidden="true" className="size-4 text-brand" />
          <CardTitle>Your access</CardTitle>
        </div>
        <CardDescription className="text-forest-muted">Loaded from your current session profile</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium uppercase tracking-widest text-forest-muted">Roles</span>
          <div className="flex flex-wrap gap-1.5">
            {user.roles.length ? (
              user.roles.map((role) => (
                <Badge key={role} className="bg-brand text-brand-foreground">
                  {humanize(role)}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-forest-muted">No roles assigned</span>
            )}
          </div>
        </div>
        <Separator className="bg-white/10" />
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium uppercase tracking-widest text-forest-muted">
            Permissions ({user.permissions.length})
          </span>
          <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
            {user.permissions.length ? (
              user.permissions.map((permission) => (
                <Badge key={permission} variant="outline" className="border-white/15 text-forest-foreground">
                  {permission}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-forest-muted">No explicit permissions</span>
            )}
          </div>
        </div>
        <Separator className="bg-white/10" />
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col gap-1">
            <dt className="text-xs text-forest-muted">Account status</dt>
            <dd className="font-medium">{humanize(user.accountStatus)}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs text-forest-muted">Token expires</dt>
            <dd className="font-medium">{formatDateTime(user.accessTokenExpiresAt)}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}
