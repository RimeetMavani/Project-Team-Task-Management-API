import Fastify from "fastify";

import jwtPlugin from "./plugins/jwt";

import { authRoutes } from "./routes/auth.route";
import { projectRoutes } from "./routes/project.route";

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

app.get("/", async () => {
    return {
        message: "API Running",
    };
});
