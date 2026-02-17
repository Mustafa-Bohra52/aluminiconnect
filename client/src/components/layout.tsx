import { Link, useLocation } from "wouter";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  GraduationCap, 
  LogOut, 
  Menu, 
  X, 
  LayoutDashboard,
  Building2,
  ShieldCheck,
  Moon,
  Sun
} from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTheme } from "@/components/theme-provider";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { currentUser, logout } = useStore();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  const isAuthPage = location === '/auth' || location === '/';

  if (isAuthPage) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b flex items-center justify-between">
        <Link href="/">
          <div className="flex items-center gap-2 font-serif font-bold text-xl text-primary cursor-pointer">
            <GraduationCap className="h-6 w-6" />
            <span>AlumniConnect</span>
          </div>
        </Link>
      </div>

      <div className="flex-1 py-6 px-4 space-y-2">
        {currentUser?.role === 'admin' && (
          <Link href="/admin">
            <Button 
              variant={location === '/admin' ? 'secondary' : 'ghost'} 
              className="w-full justify-start gap-2"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Dashboard
            </Button>
          </Link>
        )}
        
        <Link href="/dashboard">
          <Button 
            variant={location === '/dashboard' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2"
          >
            <Users className="h-4 w-4" />
            Alumni Directory
          </Button>
        </Link>

        {/* Placeholder for future features */}
        <Button variant="ghost" className="w-full justify-start gap-2" disabled>
          <Building2 className="h-4 w-4" />
          Jobs (Coming Soon)
        </Button>
      </div>

      <div className="p-4 border-t bg-muted/20 space-y-4">
         <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Theme</span>
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.name}`} />
            <AvatarFallback>{currentUser?.name[0]}</AvatarFallback>
          </Avatar>
          <div className="overflow-hidden">
            <p className="font-medium truncate">{currentUser?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{currentUser?.email}</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full gap-2 text-destructive hover:text-destructive" 
          onClick={() => logout()}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-64 border-r bg-card sticky top-0 h-screen">
        <NavContent />
      </div>

      {/* Mobile Nav */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-md p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-serif font-bold text-lg text-primary">
          <GraduationCap className="h-5 w-5" />
          <span>AlumniConnect</span>
        </div>
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72">
            <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:overflow-y-auto pt-16 md:pt-0">
        <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
