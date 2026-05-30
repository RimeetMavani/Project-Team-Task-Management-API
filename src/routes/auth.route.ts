import { FastifyInstance } from "fastify";

import {
    loginController,
    registerController,
} from "../controllers/auth.controller";

export async function authRoutes(
    fastify: FastifyInstance
) {
    fastify.post(
        "/register",
        registerController
    );

    fastify.post(
        "/login",
        loginController
    );
}
