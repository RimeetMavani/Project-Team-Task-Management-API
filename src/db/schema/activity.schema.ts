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

import { activityActionEnum } from "./enums";

export const activityLogs = pgTable(
    "activity_logs",
    {
        id: serial("id").primaryKey(),

        taskId: integer("task_id")
            .references(() => tasks.id, {
                onDelete: "cascade",
            })
            .notNull(),

        userId: integer("user_id")
            .references(() => users.id, {
                onDelete: "set null",
            }),

        action: activityActionEnum("action")
            .notNull(),

        details: text("details"),

        createdAt: timestamp("created_at")
            .defaultNow()
            .notNull(),

    },
    (table) => ({
        taskIndex: index("activity_task_idx").on(
            table.taskId
        ),
    })
);
