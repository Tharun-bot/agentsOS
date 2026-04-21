import { useAuth } from "@/contexts/auth";
import { Link, useLocation } from "wouter";
import { LogOut, MessageSquare, FileText, BarChart3, Database } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const isActive = (path: string) => location.startsWith(path);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-sidebar flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-border shrink-0">
          <div className="flex items-center gap-2 text-primary font-semibold tracking-tight">
            <Database className="h-5 w-5" />
            <span>KG-RAG Console</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <Link href="/chat" className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${isActive("/chat") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"}`}>
            <MessageSquare className="h-4 w-4" />
            Intelligence Chat
          </Link>
          <Link href="/documents" className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${isActive("/documents") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"}`}>
            <FileText className="h-4 w-4" />
            Knowledge Library
          </Link>
          <Link href="/analytics" className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${isActive("/analytics") ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"}`}>
            <BarChart3 className="h-4 w-4" />
            System Analytics
          </Link>
        </nav>

        <div className="p-4 border-t border-border shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate text-foreground">{user?.username}</span>
              <span className={`text-xs truncate ${user?.role === "Executive" ? "text-amber-500" : "text-blue-400"}`}>
                {user?.role === "Executive" ? "Executive Access" : "Junior Developer"}
              </span>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-muted-foreground hover:text-destructive shrink-0">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {children}
      </main>
    </div>
  );
}
