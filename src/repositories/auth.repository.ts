import { db } from "../db";
import { eq } from "drizzle-orm";

import {
    organizations,
    users,
} from "../db/schema";

export const createOrganizationRepo = async (
    name: string,
    tx?: any
) => {
    const client = tx || db;
    const [organization] = await client
        .insert(organizations)
        .values({ name })
        .returning();

    return organization;
};

export const createUserRepo = async (
    data: any,
    tx?: any
) => {
    const client = tx || db;
    const [user] = await client
        .insert(users)
        .values(data)
        .returning();

    return user;
};

export const findUserByEmailRepo = async (
    email: string
) => {
    const user = await db.query.users.findFirst({
        where: eq(users.email, email),
    });

    return user;
};
