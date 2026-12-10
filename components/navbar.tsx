'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useAuthStore } from '@/stores/auth.store';
import type { UserRole } from '@/types/auth';

const ROLE_BADGE_CLASSES: Record<UserRole, string> = {
  ADMIN: 'bg-red-100 text-red-700 border-red-200',
  ORGANIZER: 'bg-purple-100 text-purple-700 border-purple-200',
  STAFF: 'bg-amber-100 text-amber-700 border-amber-200',
  CUSTOMER: 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

export function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isLoading = useAuthStore((state) => state.isLoading);
  const logout = useAuthStore((state) => state.logout);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileMenuOpen(false);
    router.push(q ? `/?q=${encodeURIComponent(q)}` : '/');
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    toast.success('Đã đăng xuất');
    router.push('/login');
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

        {/* Ở giữa: Ô tìm kiếm (hiện trên iPad/Desktop md trở lên) */}
        <form
          onSubmit={handleSearch}
          className="relative hidden max-w-md flex-1 md:flex"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm sự kiện, workshop, địa điểm..."
            className="h-9 w-full pl-9"
          />
        </form>

        {/* Bên phải: Cụm Điều hướng | Cụm Tài khoản (Desktop/iPad) */}
        <div className="hidden items-center gap-3 md:flex">
          <nav className="flex items-center gap-1">
            <Link
              href="/"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Trang chủ
            </Link>
            <Link
              href="/#events"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Đặt vé ngay
            </Link>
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
                      <span className="max-w-36 truncate font-medium">
                        {user.fullName}
                      </span>
                      <Badge
                        variant="outline"
                        className={ROLE_BADGE_CLASSES[user.role]}
                      >
                        {user.role}
                      </Badge>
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

        {/* Nút Menu cho Mobile (< md) */}
        <div className="flex items-center gap-2 md:hidden">
          {isInitialized && user && (
            <Badge
              variant="outline"
              className={ROLE_BADGE_CLASSES[user.role]}
            >
              {user.role}
            </Badge>
          )}

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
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
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm sự kiện, workshop..."
                    className="h-9 pl-9"
                  />
                </form>

                <nav className="flex flex-col gap-1">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className={buttonVariants({
                      variant: 'ghost',
                      className: 'justify-start',
                    })}
                  >
                    Trang chủ
                  </Link>
                  <Link
                    href="/#events"
                    onClick={() => setMobileMenuOpen(false)}
                    className={buttonVariants({
                      variant: 'ghost',
                      className: 'justify-start',
                    })}
                  >
                    Đặt vé ngay
                  </Link>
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
                        onClick={() => setMobileMenuOpen(false)}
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
                        onClick={handleLogout}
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
                        onClick={() => setMobileMenuOpen(false)}
                        className={buttonVariants({ variant: 'default' })}
                      >
                        Đăng nhập
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className={buttonVariants({ variant: 'outline' })}
                      >
                        Đăng ký tài khoản
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
