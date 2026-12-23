// Prisma 7 configuration — connects to Neon PostgreSQL via DB_URL (fallback DATABASE_URL)
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DB_URL"] ?? process.env["DATABASE_URL"],
  },
});
