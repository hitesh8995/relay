import bcrypt from "bcryptjs";
import { z } from "zod";
import { fail, session } from "../middleware/auth.js";
export default function mountRoutes(app, db) {
  const email = z.string().trim().email().toLowerCase();
  const credentials = z.object({ email, password: z.string().min(1).max(128) });
  app.post("/api/auth/register", async (req, res) => {
    const data = credentials.parse(req.body);
    if (data.password.length < 8 || Buffer.byteLength(data.password) > 72)
      fail(400, "Use at least 8 characters and at most 72 UTF-8 bytes.");
    const user = await db.user.create({
      data: {
        email: data.email,
        passwordHash: await bcrypt.hash(data.password, 12),
      },
    });
    res.status(201).json(session(user));
  });
  app.post("/api/auth/login", async (req, res) => {
    const data = credentials.parse(req.body);
    const user = await db.user.findUnique({ where: { email: data.email } });
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash)))
      fail(401, "Invalid email or password.");
    res.json(session(user));
  });
}
