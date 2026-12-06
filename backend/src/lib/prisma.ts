import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../generated/prisma/client.js";
import { env } from "../config/env.js";

const databaseUrl = new URL(env.databaseUrl);
const databaseName = decodeURIComponent(databaseUrl.pathname.replace(/^\//, ""));

if (!databaseName) {
  throw new Error("Nama database tidak ditemukan di DATABASE_URL.");
}

const adapter = new PrismaMariaDb({
  host: databaseUrl.hostname,
  port: databaseUrl.port ? Number(databaseUrl.port) : 3306,
  user: decodeURIComponent(databaseUrl.username),
  password: decodeURIComponent(databaseUrl.password),
  database: databaseName,
  connectionLimit: 5,
});

export const prisma = new PrismaClient({ adapter });
