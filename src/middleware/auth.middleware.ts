// import {
//     FastifyReply,
//     FastifyRequest,
// } from "fastify";

// export const authMiddleware = async (
//     request: FastifyRequest,
//     reply: FastifyReply
// ) => {
//     try {
//         await request.jwtVerify();
//     } catch (error) {
//         return reply.status(401).send({
//             error: {
//                 message: "Unauthorized",
//             },
//         });
//     }
// };
import {
    FastifyReply,
    FastifyRequest,
} from "fastify";

export const authMiddleware = async (
    request: FastifyRequest,
    reply: FastifyReply
) => {
    try {
        console.log("HEADERS =>", request.headers);

        await request.jwtVerify();

        console.log("USER =>", request.user);
    } catch (error) {
        console.log("JWT ERROR =>", error);

        return reply.status(401).send({
            error: {
                code: "UNAUTHORIZED",
                message: "Unauthorized",
            },
        });
    }
};  