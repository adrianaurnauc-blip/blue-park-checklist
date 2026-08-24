import { NextResponse } from "next/server";
import { auth } from "@/auth";

const LEADERSHIP_PREFIXES = ["/painel", "/admin", "/checklist/lider"];
const PUBLIC_PATHS = ["/login"];

export default auth((req) => {
  const { pathname } = req.nextUrl;

  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/api/auth")
  ) {
    return NextResponse.next();
  }

  const session = req.auth;

  if (!session?.user) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const isLeadershipArea = LEADERSHIP_PREFIXES.some((p) =>
    pathname.startsWith(p)
  );

  if (isLeadershipArea && session.user.role !== "LIDERANCA") {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|uploads/).*)",
  ],
};
