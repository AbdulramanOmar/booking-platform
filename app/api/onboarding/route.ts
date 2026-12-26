import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { UnitType } from "@/src/generated/prisma/client";

const GUEST_KEY_COOKIE = "premium_guest_key";

export async function GET() {
  const session = await getSessionUser();
  const cookieStore = await cookies();
  const guestKey = cookieStore.get(GUEST_KEY_COOKIE)?.value;

  try {
    let profile = null;

    if (session?.userId) {
      profile = await prisma.onboardingProfile.findUnique({
        where: { userId: session.userId },
      });
    }

    if (!profile && guestKey) {
      profile = await prisma.onboardingProfile.findUnique({
        where: { guestKey },
      });
    }

    let matchedUnits: Awaited<ReturnType<typeof prisma.unit.findMany>> = [];
    if (profile) {
      const cities = profile.preferredCities;
      matchedUnits = await prisma.unit.findMany({
        where: {
          status: "AVAILABLE",
          ...(cities.length > 0 ? { cityEn: { in: cities } } : {}),
          pricePerNight: { lte: profile.budgetPerNightMax },
        },
        orderBy: [{ rating: "desc" }, { sortOrder: "asc" }],
        take: 3,
      });

      if (matchedUnits.length === 0) {
        matchedUnits = await prisma.unit.findMany({
          where: { status: "AVAILABLE" },
          orderBy: [{ rating: "desc" }],
          take: 3,
        });
      }
    }

    return NextResponse.json({ profile, matchedUnits });
  } catch (error) {
    console.error("GET /api/onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to load onboarding profile" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionUser();
    const cookieStore = await cookies();
    let guestKey = cookieStore.get(GUEST_KEY_COOKIE)?.value;
    if (!guestKey) {
      guestKey = crypto.randomUUID();
    }

    const body = await request.json();
    const {
      fullName,
      email,
      phone,
      stayPurpose = "LEISURE",
      preferredCities = [],
      preferredUnitType = "ONE_BED",
      budgetPerNightMax = 1200,
      checkInPreference = "SMART_LOCK",
      conciergeNeeds = [],
      preferredLanguage = "ar",
    } = body as {
      fullName?: string;
      email?: string;
      phone?: string;
      stayPurpose?: string;
      preferredCities?: string[];
      preferredUnitType?: string;
      budgetPerNightMax?: number;
      checkInPreference?: string;
      conciergeNeeds?: string[];
      preferredLanguage?: string;
    };

    if (!fullName?.trim()) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }

    const safeUnitType =
      preferredUnitType in UnitType ? (preferredUnitType as UnitType) : UnitType.ONE_BED;

    const payload = {
      fullName: fullName.trim(),
      email: email?.trim().toLowerCase() || session?.email || null,
      phone: phone?.trim() || null,
      stayPurpose,
      preferredCities: Array.isArray(preferredCities) ? preferredCities : [],
      preferredUnitType: safeUnitType,
      budgetPerNightMax: Number(budgetPerNightMax) || 1200,
      checkInPreference,
      conciergeNeeds: Array.isArray(conciergeNeeds) ? conciergeNeeds : [],
      preferredLanguage: preferredLanguage === "en" ? "en" : "ar",
      completed: true,
    };

    let profile;
    if (session?.userId) {
      profile = await prisma.onboardingProfile.upsert({
        where: { userId: session.userId },
        create: {
          userId: session.userId,
          guestKey,
          ...payload,
        },
        update: payload,
      });
    } else {
      profile = await prisma.onboardingProfile.upsert({
        where: { guestKey },
        create: {
          guestKey,
          ...payload,
        },
        update: payload,
      });
    }

    const matchedUnits = await prisma.unit.findMany({
      where: {
        status: "AVAILABLE",
        ...(payload.preferredCities.length > 0
          ? { cityEn: { in: payload.preferredCities } }
          : {}),
        pricePerNight: { lte: payload.budgetPerNightMax },
      },
      orderBy: [{ rating: "desc" }, { sortOrder: "asc" }],
      take: 4,
    });

    const fallbackUnits =
      matchedUnits.length > 0
        ? matchedUnits
        : await prisma.unit.findMany({
            where: { status: "AVAILABLE" },
            orderBy: [{ rating: "desc" }],
            take: 3,
          });

    const res = NextResponse.json(
      { profile, matchedUnits: fallbackUnits },
      { status: 201 }
    );

    res.cookies.set(GUEST_KEY_COOKIE, guestKey, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 90,
    });
    res.cookies.set("premium_has_ob", "1", {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 90,
    });

    return res;
  } catch (error) {
    console.error("POST /api/onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to save onboarding profile" },
      { status: 500 }
    );
  }
}
