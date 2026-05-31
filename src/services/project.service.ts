import {
    createProjectRepo,
    deleteProjectRepo,
    getProjectByIdRepo,
    getProjectsRepo,
    getTaskCountsRepo,
    updateProjectRepo,
} from "../repositories/project.repository";

import { AppError } from "../utils/app-error";
import { db } from "../db";

export const createProjectService =
    async (
        organizationId: number,
        data: any
    ) => {
        return createProjectRepo({
            ...data,
            organizationId,
        });
    };

export const getProjectsService =
    async (
        organizationId: number,
        limit: number,
        offset: number
    ) => {
        return getProjectsRepo(
            organizationId,
            limit,
            offset
        );
    };

export const getProjectByIdService =
    async (
        projectId: number,
        organizationId: number
    ) => {
        const project =
            await getProjectByIdRepo(
                projectId,
                organizationId
            );

        if (!project) {
            throw new AppError(
                404,
                "PROJECT_NOT_FOUND",
                "Project not found"
            );
        }

        const taskCounts =
            await getTaskCountsRepo(projectId);

        return {
            ...project,
            taskCounts,
        };

    };

export const updateProjectService =
    async (
        projectId: number,
        organizationId: number,
        data: any
    ) => {
        const existingProject =
            await getProjectByIdRepo(
                projectId,
                organizationId
            );

        if (!existingProject) {
            throw new AppError(
                404,
                "PROJECT_NOT_FOUND",
                "Project not found"
            );
        }

        return updateProjectRepo(
            projectId,
            data
        );

    };

export const deleteProjectService =
    async (
        projectId: number,
        organizationId: number
    ) => {
        const existingProject =
            await getProjectByIdRepo(
                projectId,
                organizationId
            );

        if (!existingProject) {
            throw new AppError(
                404,
                "PROJECT_NOT_FOUND",
                "Project not found"
            );
        }

        await db.transaction(async (tx) => {
            await deleteProjectRepo(projectId, tx);
        });
    };
