import {
    pgTable,
    serial,
    text,
    timestamp,
    integer,
    index,
    date,
} from "drizzle-orm/pg-core";

import { projects } from "./project.schema";
import { users } from "./user.schema";

import {
    taskPriorityEnum,
    taskStatusEnum,
} from "./enums";

export const tasks = pgTable(
    "tasks",
    {
        id: serial("id").primaryKey(),


        projectId: integer("project_id")
            .references(() => projects.id, {
                onDelete: "cascade",
            })
            .notNull(),

        assigneeId: integer("assignee_id")
            .references(() => users.id, {
                onDelete: "set null",
            }),

        title: text("title").notNull(),

        description: text("description"),

        status: taskStatusEnum("status")
            .default("todo")
            .notNull(),

        priority: taskPriorityEnum("priority")
            .default("medium")
            .notNull(),

        dueDate: date("due_date"),

        createdAt: timestamp("created_at")
            .defaultNow()
            .notNull(),

        updatedAt: timestamp("updated_at")
            .defaultNow()
            .notNull(),

    },
    (table) => ({
        projectIndex: index("tasks_project_idx").on(
            table.projectId
        ),

        assigneeIndex: index("tasks_assignee_idx").on(
            table.assigneeId
        ),

        statusIndex: index("tasks_status_idx").on(
            table.status
        ),

    })
);
