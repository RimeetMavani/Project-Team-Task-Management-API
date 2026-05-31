import { db } from "../db";

import {
    projects,
    tasks,
    comments,
} from "../db/schema";

import {
    and,
    count,
    desc,
    eq,
    isNull,
    inArray,
} from "drizzle-orm";

export const createProjectRepo = async (
    data: any
) => {
    const [project] = await db
        .insert(projects)
        .values(data)
        .returning();

    return project;
};

export const getProjectsRepo = async (
    organizationId: number,
    limit: number,
    offset: number
) => {
    const data = await db.query.projects.findMany({
        where: and(
            eq(projects.organizationId, organizationId),
            isNull(projects.deletedAt)
        ),
        limit,
        offset,
        orderBy: [desc(projects.createdAt)],
    });

    const [totalResult] = await db
        .select({
            count: count(),
        })
        .from(projects)
        .where(
            and(
                eq(projects.organizationId, organizationId),
                isNull(projects.deletedAt)
            )
        );

    return {
        data,
        total: totalResult.count,
    };
};

export const getProjectByIdRepo = async (
    projectId: number,
    organizationId: number
) => {
    return db.query.projects.findFirst({
        where: and(
            eq(projects.id, projectId),
            eq(projects.organizationId, organizationId),
            isNull(projects.deletedAt)
        ),
    });
};

export const updateProjectRepo = async (
    projectId: number,
    data: any
) => {
    const [project] = await db
        .update(projects)
        .set(data)
        .where(eq(projects.id, projectId))
        .returning();

    return project;
};

export const deleteProjectRepo = async (
    projectId: number,
    tx?: any
) => {
    const client = tx || db;
    const now = new Date();

    // 1. Soft delete the project
    await client
        .update(projects)
        .set({ deletedAt: now })
        .where(eq(projects.id, projectId));

    // 2. Soft delete all tasks in the project
    await client
        .update(tasks)
        .set({ deletedAt: now })
        .where(eq(tasks.projectId, projectId));

    // 3. Soft delete comments associated with those tasks
    const subTasks = await client
        .select({ id: tasks.id })
        .from(tasks)
        .where(eq(tasks.projectId, projectId));

    const taskIds = subTasks.map((t: any) => t.id);
    if (taskIds.length > 0) {
        await client
            .update(comments)
            .set({ deletedAt: now })
            .where(inArray(comments.taskId, taskIds));
    }
};

export const getTaskCountsRepo = async (
    projectId: number
) => {
    const result = await db
        .select({
            status: tasks.status,
            count: count(),
        })
        .from(tasks)
        .where(eq(tasks.projectId, projectId))
        .groupBy(tasks.status);

    return result;
};
