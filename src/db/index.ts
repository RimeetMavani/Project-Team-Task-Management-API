import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env } from "../config/env";

import { projects } from "./schema/project.schema";
import { users } from "./schema/user.schema";
import { organizations } from "./schema/organization.schema";

const pool = new Pool({
    connectionString: env.DATABASE_URL,
});

export const db = drizzle(pool, {
    schema: {
        ...projects,
        ...users,
        ...organizations,
    },
});
