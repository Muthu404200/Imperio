import { NextRequest } from "next/server";
import { verifyAdminToken, IAdminTokenPayload } from "@/lib/jwt";

export function getAdminFromRequest(req: NextRequest): IAdminTokenPayload | null {
  const tokenFromCookie = req.cookies.get("admin_token")?.value;

  const authHeader = req.headers.get("authorization");
  const tokenFromHeader = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  const token = tokenFromCookie || tokenFromHeader;

  if (!token) return null;

  return verifyAdminToken(token);
}
