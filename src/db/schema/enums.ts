import { pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", [
    "admin",
    "member",
    "viewer",
]);

export const taskStatusEnum = pgEnum("task_status", [
    "todo",
    "in_progress",
    "done",
]);

export const taskPriorityEnum = pgEnum("task_priority", [
    "low",
    "medium",
    "high",
]);

export const activityActionEnum = pgEnum("activity_action", [
    "created",
    "updated",
    "status_changed",
    "comment_added",
]);
