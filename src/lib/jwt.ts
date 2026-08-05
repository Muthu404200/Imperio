import jwt from "jsonwebtoken";

export interface IAdminTokenPayload {
  id: string;
  email?: string;
  username?: string;
  role: "admin";
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Please define the JWT_SECRET environment variable inside .env.local");
  }
  return secret;
}

export function signAdminToken(payload: IAdminTokenPayload): string {
  const secret = getJwtSecret();
  const expiresIn = (process.env.JWT_EXPIRES_IN || "7d") as any;
  return jwt.sign(payload, secret, { expiresIn });
}

export function verifyAdminToken(token: string): IAdminTokenPayload | null {
  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as any;
    if (decoded && decoded.role === "admin") {
      return {
        id: decoded.id,
        email: decoded.email,
        username: decoded.username,
        role: decoded.role,
      };
    }
    return null;
  } catch (error) {
    return null;
  }
}
