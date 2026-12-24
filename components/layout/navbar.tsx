'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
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

  const isOrganizer = user?.role === 'ORGANIZER';

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:h-16">
        {/* Bên trái: Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-bold tracking-tight text-foreground"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground md:size-9">
            <Ticket className="size-4 md:size-5" />
          </span>
          <span className="text-base md:text-lg">
            Event<span className="text-primary">Hub</span>
          </span>
        </Link>

        {/* Ở giữa: Ô tìm kiếm Live Search (iPad/Desktop md trở lên) */}
        <NavbarLiveSearch
          query={searchQuery}
          onQueryChange={setSearchQuery}
          className="hidden max-w-md flex-1 md:block [&_input]:border-transparent [&_input]:bg-secondary [&_input]:placeholder:text-muted-foreground [&_input]:focus-visible:border-primary/40 [&_input]:focus-visible:bg-card"
        />

        {/* Bên phải: Cụm Điều hướng | Cụm Tài khoản (iPad/Desktop) */}
        <div className="hidden items-center gap-2.5 md:flex">
          <nav className="flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={buttonVariants({
                  variant: 'ghost',
                  size: 'sm',
                  className: 'text-body hover:text-primary',
                })}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {isOrganizer ? (
            <Link
              href="/organizer"
              className={buttonVariants({
                size: 'sm',
                className:
                  'bg-cta text-cta-foreground hover:bg-cta-hover gap-1.5',
              })}
            >
              <LayoutDashboard className="size-3.5" />
              Vào giao diện tổ chức
            </Link>
          ) : null}

          <Separator orientation="vertical" className="h-5" />

          <div className="flex items-center gap-2">
            {!isInitialized ? (
              <div className="h-8 w-36 animate-pulse rounded-lg bg-muted" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="outline" className="h-9 gap-2 px-3">
                      <span className="max-w-36 truncate font-medium">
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
                  <DropdownMenuItem
                    onClick={() => router.push('/profile/tickets')}
                  >
                    <Ticket className="size-4" />
                    Vé của tôi
                  </DropdownMenuItem>
                  {user.role === 'ORGANIZER' ? (
                    <DropdownMenuItem onClick={() => router.push('/organizer')}>
                      <LayoutDashboard className="size-4" />
                      Kênh Nhà tổ chức
                    </DropdownMenuItem>
                  ) : null}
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
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'sm',
                    className: 'border-primary/30 text-primary hover:bg-accent',
                  })}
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
