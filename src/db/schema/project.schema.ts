import {
    pgTable,
    serial,
    text,
    timestamp,
    integer,
    index,
} from "drizzle-orm/pg-core";

import { organizations } from "./organization.schema";

export const projects = pgTable(
    "projects",
    {
        id: serial("id").primaryKey(),

        organizationId: integer("organization_id")
            .references(() => organizations.id, {
                onDelete: "cascade",
            })
            .notNull(),

        name: text("name").notNull(),

        description: text("description"),

        createdAt: timestamp("created_at")
            .defaultNow()
            .notNull(),

        deletedAt: timestamp("deleted_at"),

    },
    (table) => ({
        orgIndex: index("projects_org_idx").on(
            table.organizationId
        ),
        deletedIndex: index("projects_deleted_idx").on(
            table.deletedAt
        ),
    })
);
