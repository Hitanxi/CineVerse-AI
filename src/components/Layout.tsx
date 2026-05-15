import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Film, Home, Search, Bookmark, Star, Menu, Moon, Sun, LogIn, User as UserIcon, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useTheme } from './ThemeContext';
import { useAuth } from './AuthContext';
import { cn } from '@/lib/utils';

export interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { name: 'Discover', href: '/discover', icon: Sparkles },
  { name: 'Search', href: '/search', icon: Search },
  { name: 'Archive', href: '/watchlist', icon: Bookmark },
  { name: 'Reviews', href: '/rated', icon: Star },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, login, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 font-sans selection:bg-primary/30 selection:text-primary">
      {/* Desktop Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-white/5 bg-background/80 backdrop-blur-xl hidden md:flex items-center justify-between px-8">
        <div className="flex items-center gap-10">
          <Link to="/" className="text-2xl font-black tracking-tighter text-primary">CineVerse</Link>
          <div className="flex gap-8 text-sm font-medium">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "transition-colors hover:text-foreground",
                  location.pathname === item.href
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="p-0 h-8 w-8 rounded-full overflow-hidden border border-white/10 ring-ring/20 focus-visible:ring-2 bg-transparent hover:bg-white/5 transition-all flex items-center justify-center cursor-pointer outline-none">
                <Avatar className="h-full w-full pointer-events-none">
                  <AvatarImage src={user.photoURL || ''} />
                  <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass rounded-xl mt-2">
                <DropdownMenuLabel className="font-bold">My Account</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/5" />
                <DropdownMenuItem onClick={signOut} className="text-primary focus:text-primary focus:bg-primary/10 cursor-pointer">
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={login} className="h-9 px-6 bg-primary hover:bg-primary/90 text-white font-bold text-xs rounded-full uppercase tracking-wider">
              Sign In
            </Button>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="md:pt-16 pb-24 md:pb-8 max-w-7xl mx-auto">
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 md:hidden">
        <div className="flex items-center gap-1 glass p-2 rounded-full border-none shadow-2xl">
          <Link to="/" className={cn(
            "p-3 rounded-full transition-all",
            location.pathname === '/' ? "bg-primary text-black" : "text-muted-foreground hover:bg-white/5"
          )}>
            <Home className="h-5 w-5" />
          </Link>
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "p-3 rounded-full transition-all",
                location.pathname === item.href
                  ? "bg-primary text-black"
                  : "text-muted-foreground hover:bg-white/5"
              )}
            >
              <item.icon className="h-5 w-5" />
            </Link>
          ))}
          {!user && (
            <button 
              onClick={login}
              className="p-3 rounded-full text-muted-foreground hover:bg-white/5"
            >
              <LogIn className="h-5 w-5" />
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}

