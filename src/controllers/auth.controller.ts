import { FastifyRequest, FastifyReply } from "fastify";

import {
    loginSchema,
    registerSchema,
} from "../schemas/auth.schema";

import {
    loginService,
    registerService,
} from "../services/auth.service";

export const registerController = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    const body = registerSchema.parse(
        request.body
    );

    const user = await registerService(body);

    const token = await reply.jwtSign({
        id: user.id,
        organizationId: user.organizationId,
        role: user.role,
    });

    return reply.status(201).send({
        data: {
            token,
        },
    });
};

export const loginController = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    const body = loginSchema.parse(
        request.body
    );

    const user = await loginService(body);

    const token = await reply.jwtSign({
        id: user.id,
        organizationId: user.organizationId,
        role: user.role,
    });

    return reply.send({
        data: {
            token,
        },
    });
};