import { Toaster } from "@/shared/components/ui/sonner"
import { TooltipProvider } from "@/shared/components/ui/tooltip"
import { AuthProvider } from "@/features/auth/context/auth-provider"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useWebsitePreferences, WebsitePreferencesProvider } from "@/website/context/WebsitePreferences"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
})

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <WebsitePreferencesProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>{children}</AuthProvider>
          <ThemedToaster />
        </TooltipProvider>
      </QueryClientProvider>
    </WebsitePreferencesProvider>
  )
}

function ThemedToaster() {
  const { theme } = useWebsitePreferences()
  return <Toaster theme={theme} position="top-right" richColors closeButton />
}
