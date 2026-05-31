import { faker } from "@faker-js/faker";
import bcrypt from "bcrypt";

import { db } from "../db";

import {
    organizations,
    users,
    projects,
    tasks,
    comments,
} from "../db/schema";

const createOrganization = async () => {
    const [org] = await db
        .insert(organizations)
        .values({
            name: "Demo Organization",
        })
        .returning();

    return org;
};

const createUsers = async (
    organizationId: number
) => {
    const password =
        await bcrypt.hash("123456", 10);

    const userData = [];

    for (let i = 0; i < 50; i++) {
        userData.push({
            organizationId,

            name: faker.person.fullName(),

            email: faker.internet.email(),

            password,

            role:
                (i === 0
                    ? "admin"
                    : "member") as "admin" | "member" | "viewer",
        });
    }

    return db
        .insert(users)
        .values(userData)
        .returning();
};

const createProjects = async (
    organizationId: number
) => {
    const projectData = [];

    for (let i = 0; i < 20; i++) {
        projectData.push({
            organizationId,

            name:
                faker.company.name(),

            description:
                faker.lorem.paragraph(),
        });
    }

    return db
        .insert(projects)
        .values(projectData)
        .returning();
};

const createTasks = async (
    projectList: any[],
    userList: any[]
) => {
    const taskData = [];

    const statuses = [
        "todo",
        "in_progress",
        "done",
    ] as const;

    const priorities = [
        "low",
        "medium",
        "high",
    ] as const;

    for (let i = 0; i < 500; i++) {
        const project =
            faker.helpers.arrayElement(
                projectList
            );

        const user =
            faker.helpers.arrayElement(
                userList
            );

        taskData.push({
            projectId: project.id,

            assigneeId: user.id,

            title:
                faker.lorem.sentence(),

            description:
                faker.lorem.paragraph(),

            status:
                faker.helpers.arrayElement(
                    statuses
                ),

            priority:
                faker.helpers.arrayElement(
                    priorities
                ),
        });
    }

    return db
        .insert(tasks)
        .values(taskData)
        .returning();
};

const createComments = async (
    taskList: any[],
    userList: any[]
) => {
    const commentData = [];

    for (let i = 0; i < 1000; i++) {
        const task =
            faker.helpers.arrayElement(
                taskList
            );

        const user =
            faker.helpers.arrayElement(
                userList
            );

        commentData.push({
            taskId: task.id,

            userId: user.id,

            body:
                faker.lorem.sentences(2),
        });
    }

    await db
        .insert(comments)
        .values(commentData);
};

const seed = async () => {
    console.log("Seeding...");

    const org =
        await createOrganization();

    const usersList =
        await createUsers(org.id);

    const projectList =
        await createProjects(org.id);

    const taskList =
        await createTasks(
            projectList,
            usersList
        );

    await createComments(
        taskList,
        usersList
    );

    console.log("Done");
    process.exit(0);
};

seed();