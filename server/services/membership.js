import { fail } from "../middleware/auth.js";
const memberKey = (workspaceId, userId) => ({
    workspaceId_userId: { workspaceId, userId },
});
async function member(client, id, userId, admin = false) {
    const row = await client.membership.findUnique({
        where: memberKey(id, userId),
    });
    if (!row || (admin && row.role !== "Admin"))
        fail(403, "Workspace permission required.");
    return row;
}
export { member };
