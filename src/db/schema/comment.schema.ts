import {
    pgTable,
    serial,
    text,
    timestamp,
    integer,
    index,
} from "drizzle-orm/pg-core";

import { tasks } from "./task.schema";
import { users } from "./user.schema";

export const comments = pgTable(
    "comments",
    {
        id: serial("id").primaryKey(),

        taskId: integer("task_id")
            .references(() => tasks.id, {
                onDelete: "cascade",
            })
            .notNull(),

        userId: integer("user_id")
            .references(() => users.id, {
                onDelete: "cascade",
            })
            .notNull(),

        body: text("body").notNull(),

        createdAt: timestamp("created_at")
            .defaultNow()
            .notNull(),

        deletedAt: timestamp("deleted_at"),

    },
    (table) => ({
        taskIndex: index("comments_task_idx").on(
            table.taskId
        ),
        deletedIndex: index("comments_deleted_idx").on(
            table.deletedAt
        ),
    })
);
