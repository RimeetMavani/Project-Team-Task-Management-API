import { db } from "../db";
import { activityLogs } from "../db/schema";

export const createActivityRepo = async (data: any, tx?: any) => {
    const client = tx || db;
    const [log] = await client
        .insert(activityLogs)
        .values(data)
        .returning();

    return log;
};
