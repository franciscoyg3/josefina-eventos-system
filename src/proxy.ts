import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((req) => {
    const { pathname } = req.nextUrl;
    const session = req.auth;
    const role = session?.user?.role;

    const isAdminArea = pathname.startsWith("/admin");
    const isCustomerArea = pathname.startsWith("/customer");
    const isAuthArea = pathname.startsWith("/login") || pathname.startsWith("/register");

    const home = role === "admin" ? "/admin/dashboard" : "/customer/calendar";

    if ((isAdminArea || isCustomerArea) && !session) {
        return NextResponse.redirect(new URL("/login", req.nextUrl));
    }

    if (isAdminArea && role !== "admin") {
        return NextResponse.redirect(new URL("/customer/calendar", req.nextUrl));
    }

    if (isCustomerArea && role === "admin") {
        return NextResponse.redirect(new URL("/admin/dashboard", req.nextUrl));
    }

    if (isAuthArea && session) {
        return NextResponse.redirect(new URL(home, req.nextUrl));
    }
});

export const config = {
    matcher: [ "/admin/:path*", "/customer/:path*", "/login", "/register" ]
};