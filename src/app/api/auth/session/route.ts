import { getAdminAuth } from "@/lib/firebase-server";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { token } = body;

        if (!token) {
            return NextResponse.json({ error: "Token is required" }, { status: 400 });
        }

        const auth = await getAdminAuth();

        // Set session expiration to 14 days.
        const expiresIn = 60 * 60 * 24 * 14 * 1000;
        const sessionCookie = await auth.createSessionCookie(token, { expiresIn });

        cookies().set("__session", sessionCookie, {
            maxAge: expiresIn,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            path: "/",
            sameSite: "lax",
        });

        return NextResponse.json({ status: "success" });
    } catch (error) {
        console.error("Error creating session cookie:", error);
        return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
    }
}

export async function DELETE() {
    try {
        cookies().delete("__session");
        return NextResponse.json({ status: "success" });
    } catch (error) {
        console.error("Error deleting session cookie:", error);
        return NextResponse.json({ error: "Failed to delete session" }, { status: 500 });
    }
}
