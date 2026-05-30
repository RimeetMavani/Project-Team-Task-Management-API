import Fastify from "fastify";

import jwtPlugin from "./plugins/jwt";

import { authRoutes } from "./routes/auth.route";

import { projectRoutes } from "./routes/project.route";

import { commentRoutes } from "./routes/comment.route";

import { taskRoutes } from "./routes/task.route";

//error handling
import { errorHandlerPlugin } from "./plugins/error-handler";

export const app = Fastify({
    logger: true,
});

app.register(jwtPlugin);

app.register(authRoutes, {
    prefix: "/auth",
});

app.register(projectRoutes, {
    prefix: "/projects",
});

app.register(taskRoutes, {
    prefix: "/tasks",
});

app.register(commentRoutes);

app.get("/", async () => {
    return {
        message: "API Running",
    };
});


//error handling
app.register(errorHandlerPlugin);