import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { env } from "../env.js";

export const authRouter = express.Router();

authRouter.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ message: "username/password required" });
    }

    const [rows] = await pool.execute(
      "SELECT id, username, password_hash FROM users WHERE username = ? LIMIT 1",
      [username]
    );

    const user = rows?.[0];
    if (!user) {
      return res.status(401).json({ message: "invalid credentials" });
    }

    const ok = await bcrypt.compare(String(password), String(user.password_hash));
    if (!ok) {
      return res.status(401).json({ message: "invalid credentials" });
    }

    const token = jwt.sign(
      { sub: String(user.id), username: user.username },
      env.jwtSecret,
      { expiresIn: "2h" }
    );

    return res.json({
      token,
      user: { id: user.id, username: user.username },
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    return res.status(500).json({ message: "internal error" });
  }
});

