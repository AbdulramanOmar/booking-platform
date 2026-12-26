"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { Locale } from "@/lib/i18n";
import { AuthModal } from "@/components/BookingModals";

export interface ClientUser {
  userId?: string;
  id?: string;
  name: string;
  email: string;
}

export interface OnboardingSummary {
  id: string;
  fullName: string;
  stayPurpose: string;
  preferredCities: string[];
  preferredUnitType: string;
  budgetPerNightMax: number;
  checkInPreference: string;
  conciergeNeeds: string[];
  preferredLanguage: string;
  completed: boolean;
}

interface PlatformContextValue {
  locale: Locale;
  toggleLocale: () => void;
  setLocale: (l: Locale) => void;
  user: ClientUser | null;
  setUser: (u: ClientUser | null) => void;
  onboarding: OnboardingSummary | null;
  setOnboarding: (o: OnboardingSummary | null) => void;
  openAuth: () => void;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>("ar");
  const [user, setUser] = useState<ClientUser | null>(null);
  const [onboarding, setOnboarding] = useState<OnboardingSummary | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const refreshProfile = useCallback(async () => {
    try {
      const [meRes, obRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/onboarding"),
      ]);
      const meData = await meRes.json();
      const obData = await obRes.json();
      setUser(meData?.user ?? null);
      setOnboarding(obData?.profile ?? null);
    } catch {
      
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((meData) => {
        if (!active) return;
        setUser(meData?.user ?? null);
        // Only fetch onboarding profile if user is signed in or has a guest profile cookie hint
        if (meData?.user || document.cookie.includes("premium_has_ob=1")) {
          return fetch("/api/onboarding")
            .then((r) => r.json())
            .then((obData) => {
              if (active) setOnboarding(obData?.profile ?? null);
            });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const logout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setUser(null);
    await refreshProfile();
  };

  const toggleLocale = () => {
    setLocale((prev) => (prev === "ar" ? "en" : "ar"));
  };

  return (
    <PlatformContext.Provider
      value={{
        locale,
        toggleLocale,
        setLocale,
        user,
        setUser,
        onboarding,
        setOnboarding,
        openAuth: () => setAuthOpen(true),
        logout,
        refreshProfile,
      }}
    >
      {children}
      <AuthModal
        locale={locale}
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={async (authenticatedUser, isNewRegistration) => {
          setUser(authenticatedUser);
          await refreshProfile();
          if (isNewRegistration) {
            router.push("/onboarding");
          }
        }}
      />
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return ctx;
}
