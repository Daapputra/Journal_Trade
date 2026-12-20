import { defineConfig } from "drizzle-kit";

try {
    process.loadEnvFile(".env.local");
} catch {
    // Di server produksi (Vercel), env dibaca langsung dari sistem
}

export default defineConfig({
    schema: "./src/db/schema.ts",
    out: "./drizzle",
    dialect: "postgresql",
    schemaFilter: ["public"],
    dbCredentials: {
        url: process.env.DATABASE_URL!,
    },
});