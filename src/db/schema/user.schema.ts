import {
    pgTable,
    serial,
    text,
    timestamp,
    integer,
    index,
} from "drizzle-orm/pg-core";

import { organizations } from "./organization.schema";
import { roleEnum } from "./enums";

export const users = pgTable(
    "users",
    {
        id: serial("id").primaryKey(),


        organizationId: integer("organization_id")
            .references(() => organizations.id, {
                onDelete: "cascade",
            })
            .notNull(),

        name: text("name").notNull(),

        email: text("email").unique().notNull(),

        password: text("password").notNull(),

        role: roleEnum("role")
            .default("member")
            .notNull(),

        createdAt: timestamp("created_at")
            .defaultNow()
            .notNull(),

    },
    (table) => ({
        orgIndex: index("users_org_idx").on(
            table.organizationId
        ),

        emailIndex: index("users_email_idx").on(
            table.email
        ),

    })
);
