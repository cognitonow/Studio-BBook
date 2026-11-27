'use client';

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { LoginView } from "@/components/auth/login-view";
import { SignupView } from "@/components/auth/signup-view";
import { Sprout, Menu } from 'lucide-react';
import Link from 'next/link';
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger, SheetClose
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useFirebase } from '@/context/firebase-context';
import { useState, Fragment } from 'react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import type { UserRole } from '@/lib/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { NotificationsDropdown } from '@/components/notifications-dropdown';
import { useUserStore } from '@/hooks/use-user-store';
import { toast } from 'sonner';

interface NavItem {
  href: string;
  label: string;
  divider: boolean;
}

const getNavItems = (role: UserRole | null, isAuthenticated: boolean): NavItem[] => {
    if (!isAuthenticated) {
        return [
            { href: '/', label: 'Discover', divider: false },
            { href: '/about', label: 'About', divider: false },
        ];
    }

    const items: NavItem[] = [
        { href: '/', label: 'Discover', divider: true },
    ];

    if (role === 'provider') {
        items.push({ href: '/dashboard/provider', label: 'Dashboard', divider: false });
    }

    items.push(
        { href: '/bookings', label: 'My Bookings', divider: false },
        { href: '/messages', label: 'Messages', divider: true },
        { href: '/about', label: 'About', divider: false }
    );

    return items;
};

function UserNav({ onLogout }: { onLogout: () => void }) {
  const { user } = useUserStore();
  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.profilePictureUrl || ''} alt={user.name || 'User'} />
            <AvatarFallback>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.name}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <Link href="/account">
            <DropdownMenuItem>Account</DropdownMenuItem>
          </Link>
          <Link href="/settings">
            <DropdownMenuItem>Settings</DropdownMenuItem>
          </Link>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Header() {
  const { user, auth, loading: firebaseLoading } = useFirebase();
  const { user: appUser, isLoading: userStoreLoading } = useUserStore();
  const isAuthenticated = !!user && !!appUser;
  const pathname = usePathname();
  const [isAuthDialogOpen, setAuthDialogOpen] = useState(false);
  const [authView, setAuthView] = useState<'login' | 'signup'>('signup');

  const navItems = getNavItems(appUser?.role || null, isAuthenticated);

  const handleLogout = async () => {
    if (!auth) {
      toast.error('Authentication service is not available.');
      return;
    }
    try {
      await auth.signOut();
      toast.success('Logged out successfully!');
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error('Failed to log out. Please try again.');
    }
  };

  const isLoading = firebaseLoading || userStoreLoading;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        {/* Left Section: Mobile Menu */}
        <div className="flex flex-1 justify-start">
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Open menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col">
                    <SheetHeader className="sr-only">
                        <SheetTitle>Menu</SheetTitle>
                        <SheetDescription>Main navigation menu.</SheetDescription>
                    </SheetHeader>
                    <Link href="/" className="mr-6 flex items-center space-x-2 mb-6">
                        <Sprout className="h-6 w-6 text-primary" />
                        <span className="font-bold sm:inline-block">Beauty Book</span>
                    </Link>
                    <nav className="flex flex-col gap-2">
                    {navItems.map((item, index) => (
                        <Fragment key={index}>
                        <SheetClose asChild>
                            <Link
                            href={item.href}
                            className={cn(
                                'flex items-center gap-2 rounded-md p-2 text-sm font-medium',
                                pathname === item.href ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/80',
                            )}
                            >
                            {item.label}
                            </Link>
                        </SheetClose>
                        {item.divider && <hr className="my-2 border-border" />}
                        </Fragment>
                    ))}
                    </nav>
                </SheetContent>
            </Sheet>
        </div>

        {/* Center Section (Logo) */}
        <div className="flex flex-1 justify-center">
            <Link href="/" className="flex items-center space-x-2">
                <Sprout className="h-6 w-6 text-primary" />
                <span className="font-bold sm:inline-block">Beauty Book</span>
            </Link>
        </div>

        {/* Right Section (User Auth/Profile) */}
        <div className="flex flex-1 justify-end">
            <div className="flex items-center space-x-2">
                {isLoading ? (
                    <div className="h-8 w-8 animate-pulse bg-muted-foreground/20 rounded-full" />
                ) : isAuthenticated ? (
                    <>
                    <NotificationsDropdown />
                    <UserNav onLogout={handleLogout} />
                    </>
                ) : (
                    <Button onClick={() => setAuthDialogOpen(true)}>Get Started</Button>
                )}
            </div>
        </div>
      </div>

      {/* Auth Dialog */}
      <Dialog open={isAuthDialogOpen} onOpenChange={setAuthDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          {authView === 'login' ? (
            <LoginView onSignupClick={() => setAuthView('signup')} />
          ) : (
            <SignupView onLoginClick={() => setAuthView('login')} />
          )}
        </DialogContent>
      </Dialog>
    </header>
  );
}
