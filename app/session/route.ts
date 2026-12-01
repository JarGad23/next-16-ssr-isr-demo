import { type NextRequest, NextResponse } from "next/server";

// Demo sign-in: /session?user=firma-a sets the cookie, /session clears it. Then back to `next`.
export function GET(request: NextRequest) {
  const user = request.nextUrl.searchParams.get("user");
  const next = request.nextUrl.searchParams.get("next") ?? "/";
  const res = NextResponse.redirect(new URL(next.startsWith("/") ? next : "/", request.url));
  if (user) res.cookies.set("session", user, { path: "/", httpOnly: true, sameSite: "lax" });
  else res.cookies.delete("session");
  return res;
}
