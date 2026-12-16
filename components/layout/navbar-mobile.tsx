'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { LogOut, Menu, Search, Ticket, User as UserIcon } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import type { AuthUser } from '@/types/auth';

export interface NavLinkItem {
  href: string;
  label: string;
}

interface NavbarMobileProps {
  navLinks: readonly NavLinkItem[];
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSearchSubmit: (e: FormEvent<HTMLFormElement>) => void;
  user: AuthUser | null;
  isInitialized: boolean;
  isLoading: boolean;
  onLogout: () => Promise<void>;
}

export function NavbarMobile({
  navLinks,
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  user,
  isInitialized,
  isLoading,
  onLogout,
}: NavbarMobileProps) {
  const [open, setOpen] = useState(false);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    setOpen(false);
    onSearchSubmit(e);
  };

  const handleLogoutClick = async () => {
    setOpen(false);
    await onLogout();
  };

  return (
    <div className="flex items-center md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="size-5" />
            </Button>
          }
        />
        <SheetContent side="right" className="flex flex-col gap-4">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Ticket className="size-5" />
              EventHub
            </SheetTitle>
          </SheetHeader>

          <div className="flex flex-col gap-4 px-4">
            <form onSubmit={handleSearch} className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Tìm sự kiện, workshop..."
                className="h-9 pl-9"
              />
            </form>

            <nav className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={buttonVariants({
                    variant: 'ghost',
                    className: 'justify-start',
                  })}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="border-t border-border pt-4">
              {!isInitialized ? (
                <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
              ) : user ? (
                <div className="flex flex-col gap-2">
                  <div className="rounded-lg bg-muted/60 p-3">
                    <p className="text-sm font-semibold">{user.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({
                      variant: 'outline',
                      className: 'justify-start gap-2',
                    })}
                  >
                    <UserIcon className="size-4" />
                    Cá nhân
                  </Link>
                  <Button
                    variant="destructive"
                    disabled={isLoading}
                    onClick={handleLogoutClick}
                    className="justify-start gap-2"
                  >
                    <LogOut className="size-4" />
                    Đăng xuất
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({ variant: 'default' })}
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({ variant: 'outline' })}
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
