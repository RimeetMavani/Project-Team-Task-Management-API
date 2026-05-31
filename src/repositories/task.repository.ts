import { db } from "../db";
import { tasks, projects } from "../db/schema";
import { and, eq, ilike, desc, asc, count, inArray, or, gte, lte, isNull } from "drizzle-orm";

export const createTaskRepo = async (data: any, tx?: any) => {
    const client = tx || db;
    const [task] = await client.insert(tasks).values(data).returning();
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
                eq(projects.organizationId, organizationId),
                isNull(tasks.deletedAt),
                isNull(projects.deletedAt)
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
    conditions.push(isNull(tasks.deletedAt));

    if (filters.status) {
        conditions.push(eq(tasks.status, filters.status));
    }

    if (filters.priority) {
        conditions.push(eq(tasks.priority, filters.priority));
    }

    if (filters.assigneeId) {
        conditions.push(eq(tasks.assigneeId, filters.assigneeId));
    }

    if (filters.dueDateFrom) {
        conditions.push(gte(tasks.dueDate, filters.dueDateFrom));
    }

    if (filters.dueDateTo) {
        conditions.push(lte(tasks.dueDate, filters.dueDateTo));
    }

    if (filters.search) {
        conditions.push(
            or(
                ilike(tasks.title, `%${filters.search}%`),
                ilike(tasks.description, `%${filters.search}%`)
            )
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
    data: any,
    tx?: any
) => {
    const client = tx || db;
    const { version, ...updateFields } = data;

    const [task] = await client
        .update(tasks)
        .set({
            ...updateFields,
            updatedAt: new Date(),
            version: version + 1,
        })
        .where(
            and(
                eq(tasks.id, taskId),
                eq(tasks.version, version)
            )
        )
        .returning();

    return task || null;
};

// DELETE TASK (SOFT DELETE)
export const deleteTaskRepo = async (taskId: number, tx?: any) => {
    const client = tx || db;
    await client
        .update(tasks)
        .set({ deletedAt: new Date() })
        .where(eq(tasks.id, taskId));
};

//BULK UPDATE
export const bulkUpdateTasksRepo = async (taskIds: number[], data: any, tx?: any) => {
    const client = tx || db;

    const updateFields: any = {
        updatedAt: new Date(),
    };

    if (data.status !== undefined) updateFields.status = data.status;
    if (data.assigneeId !== undefined) updateFields.assigneeId = data.assigneeId;

    return client
        .update(tasks)
        .set(updateFields)
        .where(inArray(tasks.id, taskIds))
        .returning();
};

export const countTasksInOrgRepo = async (
    taskIds: number[],
    organizationId: number
) => {
    const result = await db
        .select({
            count: count(),
        })
        .from(tasks)
        .innerJoin(projects, eq(tasks.projectId, projects.id))
        .where(
            and(
                inArray(tasks.id, taskIds),
                eq(projects.organizationId, organizationId),
                isNull(tasks.deletedAt),
                isNull(projects.deletedAt)
            )
        );

    return result[0]?.count || 0;
};

