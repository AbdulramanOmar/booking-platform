"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";
import { copy } from "@/lib/i18n";
import { usePlatform } from "@/components/PlatformProvider";

export function Navbar() {
  const pathname = usePathname();
  const { locale, toggleLocale, user, onboarding, openAuth, logout } = usePlatform();
  const t = copy[locale];
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: t.nav.home },
    { href: "/apartments", label: t.nav.explore },
    { href: "/destinations", label: t.nav.destinations },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/85 shadow-[0_1px_12px_rgba(15,23,42,0.03)]">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 group focus:outline-none"
        >
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E293B] text-white shadow-xs transition-transform group-hover:scale-105">
            <svg viewBox="0 0 36 36" fill="none" className="h-6 w-6" aria-hidden="true">
              <path
                d="M6 15.5L18 6L30 15.5V29C30 29.5523 29.5523 30 29 30H7C6.44772 30 6 29.5523 6 29V15.5Z"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M12 24V16L18 20.5L24 16V24"
                stroke="#60A5FA"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex flex-col whitespace-nowrap">
            <span className="text-[14px] xl:text-[15px] font-bold tracking-tight text-slate-900 leading-tight">
              {t.brandName}
            </span>
            <span className="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">
              {t.brandTagline}
            </span>
          </div>
        </Link>

        {/* Center Desktop Links (xl+ to prevent crowding on smaller laptops) */}
        <nav className="hidden xl:flex items-center gap-6">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative whitespace-nowrap py-2 text-[13.5px] font-semibold transition-colors ${
                  active
                    ? "text-[#1D4ED8]"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[1px] h-[2.5px] rounded-full bg-[#1D4ED8]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right/Left Actions (clean, non-overlapping) */}
        <div className="hidden xl:flex shrink-0 items-center gap-2.5">
          <Link
            href="/bookings"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-semibold transition-colors ${
              pathname.startsWith("/bookings")
                ? "bg-[#EFF6FF] text-[#1D4ED8]"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            }`}
          >
            <Calendar className="h-4 w-4 text-slate-500 shrink-0" />
            <span>{t.nav.myBookings}</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 whitespace-nowrap">
              <Link
                href="/onboarding"
                title={t.nav.onboarding}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-[#1D4ED8]"
              >
                <UserIcon className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span className="max-w-[90px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                title={t.nav.logout}
                className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={openAuth}
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition-colors cursor-pointer"
            >
              {t.nav.auth}
            </button>
          )}

          <Link
            href="/apartments"
            className="whitespace-nowrap rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-[13px] font-bold text-white shadow-xs hover:bg-[#1E40AF] active:scale-[0.98] transition-all"
          >
            {t.nav.bookNow}
          </Link>

          <button
            type="button"
            onClick={toggleLocale}
            className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
            aria-label="Toggle language"
          >
            {locale === "ar" ? "EN / AR" : "AR / EN"}
          </button>
        </div>

        {/* Tablet & Mobile Controls (< xl) */}
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          <Link
            href="/apartments"
            className="hidden sm:inline-flex whitespace-nowrap rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E40AF]"
          >
            {t.nav.bookNow}
          </Link>
          <button
            type="button"
            onClick={toggleLocale}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
          >
            {locale === "ar" ? "EN" : "AR"}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3 shadow-lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                  isActive(item.href)
                    ? "bg-[#EFF6FF] text-[#1D4ED8]"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/onboarding"
              onClick={() => setMobileOpen(false)}
              className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold flex items-center justify-between ${
                pathname.startsWith("/onboarding")
                  ? "bg-[#EFF6FF] text-[#1D4ED8]"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#1D4ED8]" />
                {t.nav.onboarding}
              </span>
              {!onboarding?.completed && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  {locale === "ar" ? "جديد" : "New"}
                </span>
              )}
            </Link>
          </div>
          <div className="border-t border-slate-100 pt-3 flex flex-col sm:flex-row gap-2">
            <Link
              href="/bookings"
              onClick={() => setMobileOpen(false)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700"
            >
              <Calendar className="h-4 w-4" />
              {t.nav.myBookings}
            </Link>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="flex-1 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-sm font-semibold text-rose-700"
              >
                {t.nav.logout} ({user.name})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuth();
                }}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700"
              >
                {t.nav.auth}
              </button>
            )}
            <Link
              href="/apartments"
              onClick={() => setMobileOpen(false)}
              className="flex-1 rounded-xl bg-[#1D4ED8] py-2.5 text-center text-sm font-bold text-white"
            >
              {t.nav.bookNow}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
