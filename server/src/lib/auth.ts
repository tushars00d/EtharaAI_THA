import jwt from "jsonwebtoken";

export type JwtPayload = {
  userId: string;
  role: "ADMIN" | "MEMBER";
};

const secret = process.env.JWT_SECRET;

export function signToken(payload: JwtPayload) {
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.verify(token, secret) as JwtPayload;
}
