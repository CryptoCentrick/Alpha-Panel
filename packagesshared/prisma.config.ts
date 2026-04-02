import * as path from "path";
import { defineConfig } from "prisma";

export default defineConfig({
    earlyAccess: true,
    schema: path.join(__dirname, "prisma/schema.prisma"),
    migrate: {
        adapter: async () => {
            const { PrismaPg } = await import("@prisma/adapter-pg");
            const pg = await import("pg");
            const pool = new pg.Pool({
                connectionString: process.env.DATABASE_URL,
            });
            return new PrismaPg(pool);
        },
    },
});