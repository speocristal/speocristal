import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

type PrismaGlobal = typeof globalThis & {
  prisma?: PrismaClient;
  prismaDatabaseUrl?: string;
};

const globalForPrisma = globalThis as PrismaGlobal;

function parseDatabaseUrl(url: string) {
  const parsed = new URL(url);

  return {
    host: process.env.DATABASE_HOST ?? parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\//, ""),
    connectTimeout: 15_000,
    connectionLimit: 5,
  };
}

function createPrismaClient(url: string) {
  const adapter = new PrismaMariaDb(parseDatabaseUrl(url));
  return new PrismaClient({ adapter });
}

export function getPrisma() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }

  if (
    globalForPrisma.prisma &&
    globalForPrisma.prismaDatabaseUrl === url
  ) {
    return globalForPrisma.prisma;
  }

  if (globalForPrisma.prisma) {
    void globalForPrisma.prisma.$disconnect();
  }

  const client = createPrismaClient(url);
  globalForPrisma.prisma = client;
  globalForPrisma.prismaDatabaseUrl = url;

  return client;
}

/** @deprecated Prefer `getPrisma()` in new code. */
export const prisma = getPrisma();
