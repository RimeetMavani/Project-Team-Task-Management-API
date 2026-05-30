import bcrypt from "bcrypt";

import {
    createOrganizationRepo,
    createUserRepo,
    findUserByEmailRepo,
} from "../repositories/auth.repository";

import { db } from "../db";

export const registerService = async (
    data: any
) => {
    const existingUser =
        await findUserByEmailRepo(data.email);

    if (existingUser) {
        throw new Error("Email already exists");
    }

    return await db.transaction(async (tx) => {
        const organization =
            await createOrganizationRepo(
                data.organizationName
            );

        const hashedPassword =
            await bcrypt.hash(data.password, 10);

        const user = await createUserRepo({
            organizationId: organization.id,
            name: data.name,
            email: data.email,
            password: hashedPassword,
            role: "admin",
        });

        return user;

    });
};

export const loginService = async (
    data: any
) => {
    const user = await findUserByEmailRepo(
        data.email
    );

    if (!user) {
        throw new Error("Invalid credentials");
    }

    const isPasswordCorrect =
        await bcrypt.compare(
            data.password,
            user.password
        );

    if (!isPasswordCorrect) {
        throw new Error("Invalid credentials");
    }

    return user;
};
