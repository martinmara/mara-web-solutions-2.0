import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/sq" || path.startsWith("/sq/")) {
    const destination = request.nextUrl.clone();
    destination.pathname = path.replace(/^\/sq(?=\/|$)/, "/al");
    return NextResponse.redirect(destination, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/sq/:path*"] };