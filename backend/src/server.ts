import { app } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";

async function startServer(): Promise<void> {
  await prisma.$connect();

  const server = app.listen(env.port, () => {
    console.log(`NimeDB API berjalan di http://localhost:${env.port}`);
  });

  let isShuttingDown = false;

  async function shutdown(signal: string): Promise<void> {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log(`${signal} diterima. Menutup server...`);

    const forceShutdown = setTimeout(() => {
      console.error("Server tidak dapat ditutup tepat waktu.");
      process.exit(1);
    }, 10_000);
    forceShutdown.unref();

    server.close(async (error) => {
      await prisma.$disconnect();
      clearTimeout(forceShutdown);

      if (error) {
        console.error(error);
        process.exitCode = 1;
      }
    });
  }

  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));
}

startServer().catch(async (error: unknown) => {
  console.error("NimeDB API gagal dijalankan:", error);
  await prisma.$disconnect();
  process.exit(1);
});
