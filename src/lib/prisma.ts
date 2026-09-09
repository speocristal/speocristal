import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

type DatabaseConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
};

type PrismaGlobal = typeof globalThis & {
  prisma?: PrismaClient;
  prismaConfigKey?: string;
};

const globalForPrisma = globalThis as PrismaGlobal;

function parseDatabaseUrl(url: string): DatabaseConfig {
  const parsed = new URL(url);

  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\//, ""),
  };
}

export function getDatabaseConfig(): DatabaseConfig {
  const host = process.env.DATABASE_HOST;
  const user = process.env.DATABASE_USER;
  const password = process.env.DATABASE_PASSWORD;
  const database = process.env.DATABASE_NAME;

  if (host && user && password && database) {
    return {
      host,
      port: Number(process.env.DATABASE_PORT ?? 3306),
      user,
      password,
      database,
    };
  }

  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error(
      "Database not configured. Set DATABASE_URL or DATABASE_HOST, DATABASE_USER, DATABASE_PASSWORD, DATABASE_NAME.",
    );
  }

  const config = parseDatabaseUrl(url);

  return {
    ...config,
    host: process.env.DATABASE_HOST ?? config.host,
  };
}

function getConfigCacheKey(config: DatabaseConfig) {
  return `${config.host}:${config.port}:${config.user}:${config.database}`;
}

function createPrismaClient(config: DatabaseConfig) {
  const adapter = new PrismaMariaDb({
    ...config,
    connectTimeout: 15_000,
    connectionLimit: 3,
  });

  return new PrismaClient({ adapter });
}

export function getPrisma() {
  const config = getDatabaseConfig();
  const configKey = getConfigCacheKey(config);

  if (
    globalForPrisma.prisma &&
    globalForPrisma.prismaConfigKey === configKey
  ) {
    return globalForPrisma.prisma;
  }

  if (globalForPrisma.prisma) {
    void globalForPrisma.prisma.$disconnect();
  }

  const client = createPrismaClient(config);
  globalForPrisma.prisma = client;
  globalForPrisma.prismaConfigKey = configKey;

  return client;
}
