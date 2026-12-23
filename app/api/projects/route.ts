import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ListingCategory, ProjectStatus } from "@/src/generated/prisma/client";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const statusParam = searchParams.get("status");
  const categoryParam = searchParams.get("category");

  try {

    const where: {
      status?: ProjectStatus;
      listingCategory?: ListingCategory;
    } = {};

    if (statusParam && statusParam in ProjectStatus) {
      where.status = statusParam as ProjectStatus;
    }
    if (categoryParam && categoryParam in ListingCategory) {
      where.listingCategory = categoryParam as ListingCategory;
    }

    const projects = await prisma.project.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to load projects" },
      { status: 500 }
    );
  }
}
