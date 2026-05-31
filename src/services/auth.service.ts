import bcrypt from "bcrypt";

import {
    createOrganizationRepo,
    createUserRepo,
    findUserByEmailRepo,
} from "../repositories/auth.repository";
import { AppError } from "../utils/app-error";

import { db } from "../db";

export const registerService = async (
    data: any
) => {
    const existingUser =
        await findUserByEmailRepo(data.email);

    if (existingUser) {
        throw new AppError(
            409,
            "EMAIL_ALREADY_EXISTS",
            "Email already exists"
        );
    }

    return await db.transaction(async (tx) => {
        const organization =
            await createOrganizationRepo(
                data.organizationName,
                tx
            );

        const hashedPassword =
            await bcrypt.hash(data.password, 10);

        const user = await createUserRepo({
            organizationId: organization.id,
            name: data.name,
            email: data.email,
            password: hashedPassword,
            role: "admin",
        }, tx);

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
        throw new AppError(
            401,
            "INVALID_CREDENTIALS",
            "Invalid credentials"
        );
    }

    const isPasswordCorrect =
        await bcrypt.compare(
            data.password,
            user.password
        );

    if (!isPasswordCorrect) {
        throw new AppError(
            401,
            "INVALID_CREDENTIALS",
            "Invalid credentials"
        );
    }

    return user;
};
