"use client";

import Link from "next/link";
import { Phone, Mail, MapPin, ArrowUp } from "lucide-react";
import { copy } from "@/lib/i18n";
import { usePlatform } from "@/components/PlatformProvider";

export function Footer() {
  const { locale } = usePlatform();
  const t = copy[locale];

  const quickLinks = [
    { href: "/", label: t.nav.home },
    { href: "/apartments", label: t.nav.explore },
    { href: "/destinations", label: t.nav.destinations },
    { href: "/bookings", label: t.nav.myBookings },
    { href: "/onboarding", label: t.nav.onboarding },
  ];

  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Statement */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E293B] text-white font-bold">
                P
              </div>
              <div>
                <p className="text-base font-bold text-slate-900">{t.brandName}</p>
                <p className="text-xs text-slate-500">{t.brandTagline}</p>
              </div>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
              {t.footer.bio}
            </p>
          </div>

          {/* Services */}
          <div className="md:col-span-3">
            <h4 className="text-sm font-bold text-slate-900 mb-4">
              {t.footer.servicesTitle}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
              {t.footer.services.map((srv) => (
                <li key={srv}>
                  <Link href="/apartments" className="hover:text-[#1D4ED8] transition-colors">
                    {srv}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2">
            <h4 className="text-sm font-bold text-slate-900 mb-4">
              {t.footer.quickLinksTitle}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
              {quickLinks.map((lnk) => (
                <li key={lnk.href}>
                  <Link href={lnk.href} className="hover:text-[#1D4ED8] transition-colors">
                    {lnk.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-slate-900 mb-4">
              {t.footer.contactTitle}
            </h4>
            <p className="flex items-center gap-2 text-xs sm:text-sm text-slate-600" dir="ltr">
              <Phone className="h-4 w-4 text-[#1D4ED8]" />
              <span>+966 11 586 4756</span>
            </p>
            <p className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
              <Mail className="h-4 w-4 text-[#1D4ED8]" />
              <span>concierge@premiumstays.com</span>
            </p>
            <p className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
              <MapPin className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
              <span>{t.contact.addressValue}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="bg-[#1E293B] text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
            <Link href="/contact" className="hover:text-white transition-colors">
              {t.footer.terms}
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              {t.footer.privacy}
            </Link>
          </div>
          <p className="text-center font-medium">{t.footer.copyright}</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors cursor-pointer"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
