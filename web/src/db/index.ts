import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error("DATABASE_URL belum diatur di .env.local");
}

const globalForDb = globalThis as unknown as {
    conn: ReturnType<typeof postgres> | undefined;
};

const conn = globalForDb.conn ??
postgres(connectionString, { prepare: false });
if (process.env.NODE_ENV !== "production") {
    globalForDb.conn = conn;
}

export const db = drizzle(conn, {schema });