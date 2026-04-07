import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";

// Pages
import Home from "./pages/home";
import Research from "./pages/research";
import NagarVaaniDashboard from "./pages/nagarvaani/dashboard";
import NagarVaaniGrievances from "./pages/nagarvaani/grievances";
import AquaSentinelDashboard from "./pages/aquasentinel/dashboard";
import WardDetail from "./pages/aquasentinel/ward-detail";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function NavLink({ href, children, exact = false }: { href: string, children: React.ReactNode, exact?: boolean }) {
  const [location] = useLocation();
  const isActive = exact ? location === href : location.startsWith(href);
  
  return (
    <Link href={href} className={`text-sm font-medium transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
      {children}
    </Link>
  );
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-background text-foreground dark selection:bg-primary/30">
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-xl font-bold text-foreground tracking-tight hover:text-primary transition-colors flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">C</div>
            CivicAI
          </Link>
          <nav className="hidden md:flex items-center gap-6 ml-8">
            <NavLink href="/" exact>Platform</NavLink>
            <NavLink href="/nagarvaani">NagarVaani</NavLink>
            <NavLink href="/aquasentinel">AquaSentinel</NavLink>
            <NavLink href="/research">Research</NavLink>
          </nav>
        </div>
        <div className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded border border-border">
          STATUS: ONLINE
        </div>
      </header>
      <main className="flex-1 w-full flex flex-col">
        {children}
      </main>
      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground bg-card mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <p>CivicAI Research Platform &copy; 2025</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> API Connected</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/research" component={Research} />
        
        {/* NagarVaani Routes */}
        <Route path="/nagarvaani" component={NagarVaaniDashboard} />
        <Route path="/nagarvaani/grievances" component={NagarVaaniGrievances} />
        
        {/* AquaSentinel Routes */}
        <Route path="/aquasentinel" component={AquaSentinelDashboard} />
        <Route path="/aquasentinel/wards/:id" component={WardDetail} />
        
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
