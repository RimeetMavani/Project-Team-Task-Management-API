import { db } from "../db";

import {
    projects,
    tasks,
} from "../db/schema";

import {
    and,
    count,
    eq,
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
        where: (projects, { eq }) =>
            eq(
                projects.organizationId,
                organizationId
            ),

        limit,
        offset,

        orderBy: (projects, { desc }) => [
            desc(projects.createdAt),
        ],

    });

    const [totalResult] = await db
        .select({
            count: count(),
        })
        .from(projects)
        .where(
            eq(projects.organizationId, organizationId)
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
        where: (projects, { and, eq }) =>
            and(
                eq(projects.id, projectId),

                eq(
                    projects.organizationId,
                    organizationId
                )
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
    projectId: number
) => {
    await db
        .delete(projects)
        .where(eq(projects.id, projectId));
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
