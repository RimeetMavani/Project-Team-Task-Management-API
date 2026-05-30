import { FastifyInstance } from "fastify";
import { ZodError } from "zod";

import { AppError } from "../utils/app-error";

export async function errorHandlerPlugin(
    fastify: FastifyInstance
) {
    fastify.setErrorHandler(
        (error, request, reply) => {
            if (error instanceof ZodError) {
                return reply.status(422).send({
                    error: {
                        code: "VALIDATION_ERROR",
                        message: error.issues[0]?.message,
                    },
                });
            }

            if (error instanceof AppError) {
                return reply
                    .status(error.statusCode)
                    .send({
                        error: {
                            code: error.code,
                            message:
                                error.message,
                        },
                    });
            }

            request.log.error(error);

            return reply.status(500).send({
                error: {
                    code: "INTERNAL_SERVER_ERROR",
                    message:
                        "Something went wrong",
                },
            });
        }
    );
}