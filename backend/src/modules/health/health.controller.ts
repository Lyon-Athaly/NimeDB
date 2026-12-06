import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const healthCheck: RequestHandler = async (_request, response) => {
  const startedAt = performance.now();

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    throw new AppError(
      503,
      "DATABASE_UNAVAILABLE",
      "API aktif, tetapi database tidak dapat dihubungi.",
    );
  }

  response.json({
    success: true,
    data: {
      service: "NimeDB API",
      status: "healthy",
      database: "connected",
      responseTimeMs: Math.round((performance.now() - startedAt) * 100) / 100,
      timestamp: new Date().toISOString(),
    },
  });
};
