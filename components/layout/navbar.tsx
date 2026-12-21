'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ChevronDown, LogOut, Ticket, User as UserIcon } from 'lucide-react';
import { NavbarLiveSearch } from '@/components/layout/navbar-live-search';
import { NavbarMobile, type NavLinkItem } from '@/components/layout/navbar-mobile';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/stores/auth.store';

const NAV_LINKS: readonly NavLinkItem[] = [
  { href: '/', label: 'Trang chủ' },
  { href: '/events', label: 'Đặt vé ngay' },
];

export function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isLoading = useAuthStore((state) => state.isLoading);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Đã đăng xuất');
    } catch {
      toast.info('Phiên đăng nhập đã được xóa');
    } finally {
      router.push('/login');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Bên trái: Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-bold tracking-tight text-foreground"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Ticket className="size-5" />
          </span>
          <span className="text-lg">EventHub</span>
        </Link>

        {/* Ở giữa: Ô tìm kiếm Live Search (iPad/Desktop md trở lên) */}
        <NavbarLiveSearch
          query={searchQuery}
          onQueryChange={setSearchQuery}
          className="hidden max-w-md flex-1 md:block"
        />

        {/* Bên phải: Cụm Điều hướng | Cụm Tài khoản (iPad/Desktop) */}
        <div className="hidden items-center gap-3 md:flex">
          <nav className="flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Separator orientation="vertical" className="h-5" />

          <div className="flex items-center gap-2">
            {!isInitialized ? (
              <div className="h-8 w-36 animate-pulse rounded-lg bg-muted" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="outline" className="h-9 gap-2 px-3">
                      <span className="max-w-40 truncate font-medium">
                        {user.fullName}
                      </span>
                      <ChevronDown className="size-4 text-muted-foreground" />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-0.5 py-1.5">
                      <span className="truncate font-medium text-foreground">
                        {user.fullName}
                      </span>
                      <span className="truncate text-xs font-normal text-muted-foreground">
                        {user.email}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push('/profile')}>
                    <UserIcon className="size-4" />
                    Cá nhân
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={isLoading}
                    onClick={handleLogout}
                  >
                    <LogOut className="size-4" />
                    Đăng xuất
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link
                  href="/login"
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  className={buttonVariants({ variant: 'default', size: 'sm' })}
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Menu trượt cho Mobile (< md) */}
        <NavbarMobile
          navLinks={NAV_LINKS}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          user={user}
          isInitialized={isInitialized}
          isLoading={isLoading}
          onLogout={handleLogout}
        />
      </div>
    </header>
  );
}
