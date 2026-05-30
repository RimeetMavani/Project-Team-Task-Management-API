import { FastifyInstance } from "fastify";

import {
    createTaskController,
    getTasksController,
    bulkUpdateTaskController,
    getTaskByIdController,
    updateTaskController,
    deleteTaskController,
} from "../controllers/task.controller";

import { authMiddleware } from "../middleware/auth.middleware";
import { roleMiddleware } from "../middleware/role.middleware";

export async function taskRoutes(fastify: FastifyInstance) {
    fastify.get("/:projectId/tasks", {
        preHandler: [authMiddleware],
    }, getTasksController);

    fastify.post("/:projectId/tasks", {
        preHandler: [authMiddleware, roleMiddleware(["admin", "member"])],
    }, createTaskController);

    fastify.patch("/bulk", {
        preHandler: [authMiddleware, roleMiddleware(["admin", "member"])],
    }, bulkUpdateTaskController);

    fastify.get(
        "/:id",
        {
            preHandler: [authMiddleware],
        },
        getTaskByIdController
    );

    fastify.patch(
        "/:id",
        {
            preHandler: [
                authMiddleware,
                roleMiddleware(["admin", "member"]),
            ],
        },
        updateTaskController
    );

    fastify.delete(
        "/:id",
        {
            preHandler: [
                authMiddleware,
                roleMiddleware(["admin", "member"]),
            ],
        },
        deleteTaskController
    );
}