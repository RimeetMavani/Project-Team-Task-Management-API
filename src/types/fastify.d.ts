import "@fastify/jwt";

declare module "fastify" {
    interface FastifyRequest {
        user: {
            id: number;
            organizationId: number;
            role: string;
        };
    }
}