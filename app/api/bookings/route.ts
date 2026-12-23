import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { calculateStayBreakdown, getTodayIso } from "@/lib/pricing";

const GUEST_BOOKINGS_COOKIE = "premium_guest_bookings";

function parseUtcDateOnly(input: string): Date | null {
  const datePart = input.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return null;
  const parsed = new Date(`${datePart}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function GET(request: NextRequest) {
  const emailParam = request.nextUrl.searchParams.get("email")?.trim();
  const codeParam = request.nextUrl.searchParams.get("code")?.trim();
  const session = await getSessionUser();
  const cookieStore = await cookies();
  const guestCodesRaw = cookieStore.get(GUEST_BOOKINGS_COOKIE)?.value || "";
  const guestCodes = guestCodesRaw
    .split(",")
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);

  try {
    if (codeParam) {
      const booking = await prisma.booking.findUnique({
        where: { bookingCode: codeParam.toUpperCase() },
        include: { unit: true },
      });
      return NextResponse.json({ bookings: booking ? [booking] : [] });
    }

    if (emailParam) {
      const bookings = await prisma.booking.findMany({
        where: { guestEmail: { equals: emailParam, mode: "insensitive" } },
        include: {
          unit: {
            select: {
              id: true,
              slug: true,
              titleAr: true,
              titleEn: true,
              cityAr: true,
              cityEn: true,
              districtAr: true,
              districtEn: true,
              imageUrl: true,
              pricePerNight: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ bookings });
    }

    if (session?.userId) {
      const bookings = await prisma.booking.findMany({
        where: {
          OR: [
            { userId: session.userId },
            { guestEmail: { equals: session.email, mode: "insensitive" } },
          ],
        },
        include: {
          unit: {
            select: {
              id: true,
              slug: true,
              titleAr: true,
              titleEn: true,
              cityAr: true,
              cityEn: true,
              districtAr: true,
              districtEn: true,
              imageUrl: true,
              pricePerNight: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ bookings });
    }

    if (guestCodes.length > 0) {
      const bookings = await prisma.booking.findMany({
        where: { bookingCode: { in: guestCodes } },
        include: {
          unit: {
            select: {
              id: true,
              slug: true,
              titleAr: true,
              titleEn: true,
              cityAr: true,
              cityEn: true,
              districtAr: true,
              districtEn: true,
              imageUrl: true,
              pricePerNight: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ bookings });
    }

    return NextResponse.json({ bookings: [] });
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to load bookings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      unitId,
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
      adults = 2,
      children = 0,
      paymentMethod = "PAY_AT_PROPERTY",
      specialRequests,
    } = body as {
      unitId?: string;
      guestName?: string;
      guestEmail?: string;
      guestPhone?: string;
      checkIn?: string;
      checkOut?: string;
      adults?: number;
      children?: number;
      paymentMethod?: string;
      specialRequests?: string;
    };

    if (
      !unitId ||
      !guestName?.trim() ||
      !guestEmail?.trim() ||
      !guestPhone?.trim() ||
      !checkIn ||
      !checkOut
    ) {
      return NextResponse.json(
        { error: "يرجى إكمال كافة البيانات المطلوبة للحجز." },
        { status: 400 }
      );
    }

    const checkInDate = parseUtcDateOnly(checkIn);
    const checkOutDate = parseUtcDateOnly(checkOut);
    const todayDate = parseUtcDateOnly(getTodayIso())!;

    if (!checkInDate || !checkOutDate) {
      return NextResponse.json(
        { error: "تنسيق التاريخ غير صالح." },
        { status: 400 }
      );
    }

    // Strict guard: never allow booking in the past
    if (checkInDate < todayDate) {
      return NextResponse.json(
        {
          error:
            "لا يمكن اختيار تاريخ وصول قبل اليوم. يرجى اختيار تاريخ اليوم أو تاريخ مستقبلي.",
        },
        { status: 400 }
      );
    }

    if (checkOutDate <= checkInDate) {
      return NextResponse.json(
        { error: "يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول بيوم واحد على الأقل." },
        { status: 400 }
      );
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.round(
      (checkOutDate.getTime() - checkInDate.getTime()) / msPerDay
    );

    if (nights < 1 || nights > 90) {
      return NextResponse.json(
        { error: "مدة الإقامة المسموحة للحجز الفوري من ليلة واحدة إلى 90 ليلة." },
        { status: 400 }
      );
    }

    const unit = await prisma.unit.findUnique({ where: { id: unitId } });
    if (!unit) {
      return NextResponse.json({ error: "الوحدة غير موجودة." }, { status: 404 });
    }

    const totalGuests = Number(adults) + Number(children);
    if (Number(adults) < 1 || totalGuests > unit.maxGuests) {
      return NextResponse.json(
        {
          error: `الحد الأقصى للضيوف في هذه الوحدة هو ${unit.maxGuests} ضيوف.`,
        },
        { status: 400 }
      );
    }

    // Check overlapping active bookings in Neon
    const conflict = await prisma.booking.findFirst({
      where: {
        unitId,
        status: { not: "CANCELLED" },
        AND: [
          { checkIn: { lt: checkOutDate } },
          { checkOut: { gt: checkInDate } },
        ],
      },
    });

    if (conflict) {
      return NextResponse.json(
        {
          error:
            "التواريخ المختارة محجوزة مسبقاً لهذه الوحدة. يرجى اختيار تواريخ أخرى.",
        },
        { status: 409 }
      );
    }

    const breakdown = calculateStayBreakdown(unit.pricePerNight, nights);

    const session = await getSessionUser();
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const bookingCode = `PRM-${now.getFullYear().toString().slice(-2)}${String(
      now.getMonth() + 1
    ).padStart(2, "0")}-${randomDigits}`;

    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        unitId,
        userId: session?.userId ?? null,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim().toLowerCase(),
        guestPhone: guestPhone.trim(),
        checkIn: checkInDate,
        checkOut: checkOutDate,
        nights,
        adults: Number(adults),
        children: Number(children),
        discountAmount: breakdown.discountAmount,
        cleaningFee: breakdown.cleaningFee,
        paymentMethod,
        totalPrice: breakdown.totalPrice,
        status: "CONFIRMED",
        specialRequests: specialRequests?.trim() || null,
      },
      include: {
        unit: {
          select: {
            id: true,
            slug: true,
            titleAr: true,
            titleEn: true,
            cityAr: true,
            cityEn: true,
            districtAr: true,
            districtEn: true,
            imageUrl: true,
            pricePerNight: true,
          },
        },
      },
    });

    revalidateTag("units", "max");

    const res = NextResponse.json({ booking }, { status: 201 });

    // Also persist booking code in a browser cookie so guests without an account see their own bookings automatically
    const existingRaw = request.cookies.get(GUEST_BOOKINGS_COOKIE)?.value || "";
    const updatedCodes = [
      booking.bookingCode,
      ...existingRaw
        .split(",")
        .map((c) => c.trim())
        .filter((c) => c && c !== booking.bookingCode),
    ].slice(0, 12);

    res.cookies.set(GUEST_BOOKINGS_COOKIE, updatedCodes.join(","), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 60,
    });

    return res;
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Unable to create booking" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, status, checkIn, checkOut } = body as {
      bookingId?: string;
      status?: string;
      checkIn?: string;
      checkOut?: string;
    };

    if (!bookingId) {
      return NextResponse.json({ error: "Missing bookingId" }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { unit: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (status === "CANCELLED") {
      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELLED" },
        include: { unit: true },
      });
      revalidateTag("units", "max");
      return NextResponse.json({ booking: updated });
    }

    // Allow modifying dates of an existing confirmed booking
    if (checkIn && checkOut) {
      const checkInDate = parseUtcDateOnly(checkIn);
      const checkOutDate = parseUtcDateOnly(checkOut);
      const todayDate = parseUtcDateOnly(getTodayIso())!;

      if (!checkInDate || !checkOutDate || checkInDate < todayDate || checkOutDate <= checkInDate) {
        return NextResponse.json(
          { error: "تواريخ التعديل غير صالحة أو أقدم من اليوم." },
          { status: 400 }
        );
      }

      const conflict = await prisma.booking.findFirst({
        where: {
          unitId: existing.unitId,
          id: { not: existing.id },
          status: { not: "CANCELLED" },
          AND: [
            { checkIn: { lt: checkOutDate } },
            { checkOut: { gt: checkInDate } },
          ],
        },
      });

      if (conflict) {
        return NextResponse.json(
          { error: "التواريخ الجديدة تتعارض مع حجز آخر." },
          { status: 409 }
        );
      }

      const nights = Math.round(
        (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const breakdown = calculateStayBreakdown(existing.unit.pricePerNight, nights);

      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: {
          checkIn: checkInDate,
          checkOut: checkOutDate,
          nights,
          discountAmount: breakdown.discountAmount,
          cleaningFee: breakdown.cleaningFee,
          totalPrice: breakdown.totalPrice,
        },
        include: { unit: true },
      });
      revalidateTag("units", "max");
      return NextResponse.json({ booking: updated });
    }

    return NextResponse.json({ error: "Invalid update request" }, { status: 400 });
  } catch (error) {
    console.error("PATCH /api/bookings error:", error);
    return NextResponse.json({ error: "Unable to update booking" }, { status: 500 });
  }
}
