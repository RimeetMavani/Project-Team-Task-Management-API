import { db } from "../db";
import { activityLogs } from "../db/schema";

export const createActivityRepo = async (data: any) => {
    const [log] = await db
        .insert(activityLogs)
        .values(data)
        .returning();

    return log;
};
