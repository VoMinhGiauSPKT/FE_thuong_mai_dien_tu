'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import { NavbarLiveSearch } from '@/components/layout/navbar-live-search';
import { BrandLogo } from '@/components/shared/brand-logo';
import { Button, buttonVariants } from '@/components/ui/button';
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
  user: AuthUser | null;
  isInitialized: boolean;
  isLoading: boolean;
  onLogout: () => Promise<void>;
}

export function NavbarMobile({
  navLinks,
  searchQuery,
  onSearchQueryChange,
  user,
  isInitialized,
  isLoading,
  onLogout,
}: NavbarMobileProps) {
  const [open, setOpen] = useState(false);

  const handleLogoutClick = async () => {
    setOpen(false);
    await onLogout();
  };

  const isOrganizer = user?.role === 'ORGANIZER';

  return (
    <div className="flex items-center gap-2 md:hidden">
      {isInitialized ? (
        user ? (
          <Link
            href="/profile/tickets"
            aria-label="Vé của tôi"
            className={buttonVariants({
              variant: 'ghost',
              size: 'icon',
              className: 'size-9 border border-white/20 bg-white/15 text-white hover:bg-white/25 hover:text-white',
            })}
          >
            <Ticket className="size-4 text-white" />
          </Link>
        ) : (
          <Link
            href="/login"
            className={buttonVariants({
              variant: 'secondary',
              size: 'sm',
              className:
                'h-9 bg-cta px-3 text-cta-foreground hover:bg-cta-hover',
            })}
          >
            Đăng nhập
          </Link>
        )
      ) : null}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Mở menu điều hướng"
              className="size-9 border border-white/20 bg-white/15 text-white hover:bg-white/25 hover:text-white"
            >
              <Menu className="size-5 text-white" />
            </Button>
          }
        />
        <SheetContent
          side="top"
          className="flex w-full flex-col gap-3 rounded-b-2xl"
        >
          <SheetHeader className="border-b border-border pb-3">
            <SheetTitle className="flex items-center gap-2">
              <BrandLogo className="h-9" />
              <span>
                DGT <span className="text-primary">Events</span>
              </span>
            </SheetTitle>
          </SheetHeader>

          <div className="relative z-50 px-4">
            <NavbarLiveSearch
              query={searchQuery}
              onQueryChange={onSearchQueryChange}
              onNavigate={() => setOpen(false)}
              className="[&_input]:h-10 [&_input]:border-transparent [&_input]:bg-secondary [&_input]:placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex max-h-[65svh] flex-col gap-3 overflow-y-auto px-4 pb-5">

            <nav className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={buttonVariants({
                    variant: 'ghost',
                    className: 'h-11 justify-start text-body',
                  })}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {isOrganizer ? (
              <Link
                href="/organizer"
                onClick={() => setOpen(false)}
                className={buttonVariants({
                  className:
                    'h-11 w-full bg-cta text-cta-foreground hover:bg-cta-hover gap-2',
                })}
              >
                <LayoutDashboard className="size-4" />
                Vào giao diện tổ chức
              </Link>
            ) : null}

            <div className="border-t border-border pt-4">
              {!isInitialized ? (
                <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
              ) : user ? (
                <div className="flex flex-col gap-2">
                  <div className="rounded-xl bg-secondary p-3">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.fullName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({
                      variant: 'outline',
                      className: 'h-10 justify-start gap-2',
                    })}
                  >
                    <UserIcon className="size-4" />
                    Cá nhân
                  </Link>
                  <Link
                    href="/profile/tickets"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({
                      variant: 'outline',
                      className: 'h-10 justify-start gap-2',
                    })}
                  >
                    <Ticket className="size-4" />
                    Vé của tôi
                  </Link>
                  <Link
                    href="/profile/orders"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({
                      variant: 'outline',
                      className: 'h-10 justify-start gap-2',
                    })}
                  >
                    <ReceiptText className="size-4" />
                    Đơn hàng của tôi
                  </Link>
                  {user.role === 'ORGANIZER' ? (
                    <Link
                      href="/organizer"
                      onClick={() => setOpen(false)}
                      className={buttonVariants({
                        variant: 'outline',
                        className:
                          'h-10 justify-start gap-2 border-primary/30 text-primary',
                      })}
                    >
                      <LayoutDashboard className="size-4" />
                      Kênh Nhà tổ chức
                    </Link>
                  ) : null}
                  <Button
                    variant="destructive"
                    disabled={isLoading}
                    onClick={handleLogoutClick}
                    className="h-10 justify-start gap-2"
                  >
                    <LogOut className="size-4" />
                    Đăng xuất
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({
                      variant: 'default',
                      className: 'h-10',
                    })}
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({
                      variant: 'outline',
                      className: 'h-10',
                    })}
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
