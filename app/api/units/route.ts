import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ListingCategory, UnitType } from "@/src/generated/prisma/client";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const city = searchParams.get("city")?.trim();
  const unitType = searchParams.get("unitType")?.trim();
  const category = searchParams.get("category")?.trim();
  const guests = Number(searchParams.get("guests") || "0");
  const checkInParam = searchParams.get("checkIn");
  const checkOutParam = searchParams.get("checkOut");

  try {

    const where: Record<string, unknown> = {};

    if (city && city !== "ALL") {
      where.OR = [
        { cityEn: { equals: city, mode: "insensitive" } },
        { cityAr: { contains: city } },
      ];
    }

    if (unitType && unitType !== "ALL" && unitType in UnitType) {
      where.unitType = unitType as UnitType;
    }

    if (category && category !== "ALL" && category in ListingCategory) {
      where.listingType = category as ListingCategory;
    }

    if (guests > 0) {
      where.maxGuests = { gte: guests };
    }

    if (checkInParam && checkOutParam) {
      const checkIn = new Date(checkInParam);
      const checkOut = new Date(checkOutParam);
      if (!Number.isNaN(checkIn.getTime()) && !Number.isNaN(checkOut.getTime()) && checkOut > checkIn) {
        where.bookings = {
          none: {
            status: { not: "CANCELLED" },
            AND: [
              { checkIn: { lt: checkOut } },
              { checkOut: { gt: checkIn } },
            ],
          },
        };
      }
    }

    const units = await prisma.unit.findMany({
      where,
      include: {
        project: {
          select: {
            id: true,
            slug: true,
            titleAr: true,
            titleEn: true,
          },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ units });
  } catch (error) {
    console.error("GET /api/units error:", error);
    return NextResponse.json(
      { error: "Failed to load units" },
      { status: 500 }
    );
  }
}
