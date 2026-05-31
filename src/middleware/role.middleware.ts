import {
    FastifyReply,
    FastifyRequest,
} from "fastify";

export const roleMiddleware = (
    allowedRoles: string[]
) => {
    return async (
        request: FastifyRequest,
        reply: FastifyReply
    ) => {
        const userRole = request.user.role;

        if (!allowedRoles.includes(userRole)) {
            return reply.status(403).send({
                error: {
                    code: "FORBIDDEN",
                    message: "Forbidden",
                },
            });
        }

    };
};
