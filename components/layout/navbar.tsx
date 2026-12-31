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
import { BrandLogo } from '@/components/shared/brand-logo';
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
    <header className="sticky top-0 z-40 border-b border-[#1D63BD] bg-[#0B4A99] text-white shadow-xs">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:h-16">
        {/* Bên trái: Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 font-bold tracking-tight text-white"
        >
          <span className="flex aspect-square items-center justify-center rounded-lg bg-white p-1 shadow-xs">
            <BrandLogo priority className="h-8 md:h-9" />
          </span>
          <span className="text-base md:text-lg">
            DGT <span className="text-[#38BDF8]">Events</span>
          </span>
        </Link>

        {/* Ở giữa: Ô tìm kiếm Live Search (iPad/Desktop md trở lên) */}
        <NavbarLiveSearch
          query={searchQuery}
          onQueryChange={setSearchQuery}
          className="hidden max-w-md flex-1 md:block [&_form>svg]:text-sky-100 [&_form>svg]:transition-colors [&_form:focus-within>svg]:text-primary [&_input]:border-white/25 [&_input]:bg-white/15 [&_input]:text-white [&_input]:placeholder:text-sky-100/85 [&_input]:focus-visible:border-[#38BDF8] [&_input]:focus-visible:bg-white [&_input]:focus-visible:text-foreground [&_input]:focus-visible:placeholder:text-muted-foreground"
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
                  className:
                    'text-sky-100 hover:bg-white/15 hover:text-white',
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
                  'bg-cta text-cta-foreground hover:bg-cta-hover',
              })}
            >
              Giao diện tổ chức
            </Link>
          ) : null}

          <Separator orientation="vertical" className="h-5 bg-white/20" />

          <div className="flex items-center gap-2">
            {!isInitialized ? (
              <div className="h-8 w-36 animate-pulse rounded-lg bg-white/20" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="secondary"
                      className="h-9 gap-2 bg-white/15 px-3 text-white hover:bg-white/25"
                    >
                      <span className="max-w-36 truncate font-medium">
                        {user.fullName}
                      </span>
                      <ChevronDown className="size-4 text-sky-100" />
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
                    variant: 'ghost',
                    size: 'sm',
                    className: 'text-white hover:bg-white/15 hover:text-white',
                  })}
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  className={buttonVariants({
                    size: 'sm',
                    className: 'bg-cta text-cta-foreground hover:bg-cta-hover',
                  })}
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
