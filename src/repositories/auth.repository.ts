import { db } from "../db";

import {
    organizations,
    users,
} from "../db/schema";

export const createOrganizationRepo = async (
    name: string
) => {
    const [organization] = await db
        .insert(organizations)
        .values({ name })
        .returning();

    return organization;
};

export const createUserRepo = async (
    data: any
) => {
    const [user] = await db
        .insert(users)
        .values(data)
        .returning();

    return user;
};

export const findUserByEmailRepo = async (
    email: string
) => {
    const user = await db.query.users.findFirst({
        where: (users, { eq }) =>
            eq(users.email, email),
    });

    return user;
};
