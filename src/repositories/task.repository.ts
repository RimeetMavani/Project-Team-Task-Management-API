import { db } from "../db";
import { tasks, projects } from "../db/schema";
import { and, eq, ilike, desc, asc, count, inArray } from "drizzle-orm";

export const createTaskRepo = async (data: any) => {
    const [task] = await db.insert(tasks).values(data).returning();
    return task;
};

// GET TASK BY ID WITH JOIN
export const getTaskByIdRepo = async (
    taskId: number,
    organizationId: number
) => {
    const result = await db
        .select()
        .from(tasks)
        .innerJoin(projects, eq(tasks.projectId, projects.id))
        .where(
            and(
                eq(tasks.id, taskId),
                eq(projects.organizationId, organizationId)
            )
        )
        .limit(1);

    return result[0] || null;
};

//GET TASK LIST WITH FILTERS

export const getTasksRepo = async ({
    projectId,
    filters,
}: any) => {
    const conditions = [];

    conditions.push(eq(tasks.projectId, projectId));

    if (filters.status) {
        conditions.push(eq(tasks.status, filters.status));
    }

    if (filters.priority) {
        conditions.push(eq(tasks.priority, filters.priority));
    }

    if (filters.assigneeId) {
        conditions.push(eq(tasks.assigneeId, filters.assigneeId));
    }

    if (filters.search) {
        conditions.push(
            ilike(tasks.title, `%${filters.search}%`)
        );
    }

    const orderColumn =
        filters.sortBy === "due_date"
            ? tasks.dueDate
            : filters.sortBy === "priority"
                ? tasks.priority
                : tasks.createdAt;

    const orderFn =
        filters.sortOrder === "asc" ? asc : desc;

    const data = await db
        .select()
        .from(tasks)
        .where(and(...conditions))
        .orderBy(orderFn(orderColumn))
        .limit(filters.limit)
        .offset(filters.offset);

    const total = await db
        .select({ count: count() })
        .from(tasks)
        .where(and(...conditions));

    return {
        data,
        total: total[0].count,
    };
};

// UPDATE TASK
export const updateTaskRepo = async (
    taskId: number,
    data: any
) => {
    const [task] = await db
        .update(tasks)
        .set({
            ...data,
            updatedAt: new Date(),
        })
        .where(eq(tasks.id, taskId))
        .returning();

    return task;
};

// DELETE TASK
export const deleteTaskRepo = async (taskId: number) => {
    await db.delete(tasks).where(eq(tasks.id, taskId));
};

//BULK UPDATE
export const bulkUpdateTasksRepo = async (taskIds: number[], data: any) => {
    return db
        .update(tasks)
        .set({
            ...data,
            updatedAt: new Date(),
        })
        .where(inArray(tasks.id, taskIds))
        .returning();
};
