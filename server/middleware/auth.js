import "dotenv/config";
import jwt from "jsonwebtoken";
const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32)
    throw Error("Set JWT_SECRET with npm run setup");
function fail(status, message) {
    throw Object.assign(Error(message), { status });
}
function identity(token) {
    try {
        return jwt.verify(token, secret, { algorithms: ["HS256"] }).sub;
    } catch {
        fail(401, "Please sign in again.");
    }
}
function session(user) {
    return {
        token: jwt.sign({ sub: user.id }, secret, {
            expiresIn: "8h",
            algorithm: "HS256",
        }),
        user: { id: user.id, email: user.email },
    };
}
export { fail, identity, session };
