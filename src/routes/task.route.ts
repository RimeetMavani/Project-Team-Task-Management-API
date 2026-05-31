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
    fastify.get("/projects/:projectId/tasks", {
        preHandler: [authMiddleware],
    }, getTasksController);

    fastify.post("/projects/:projectId/tasks", {
        preHandler: [authMiddleware, roleMiddleware(["admin", "member"])],
    }, createTaskController);

    fastify.patch("/tasks/bulk", {
        preHandler: [authMiddleware, roleMiddleware(["admin", "member"])],
    }, bulkUpdateTaskController);

    fastify.get(
        "/tasks/:id",
        {
            preHandler: [authMiddleware],
        },
        getTaskByIdController
    );

    fastify.patch(
        "/tasks/:id",
        {
            preHandler: [
                authMiddleware,
                roleMiddleware(["admin", "member"]),
            ],
        },
        updateTaskController
    );

    fastify.delete(
        "/tasks/:id",
        {
            preHandler: [
                authMiddleware,
                roleMiddleware(["admin", "member"]),
            ],
        },
        deleteTaskController
    );
}