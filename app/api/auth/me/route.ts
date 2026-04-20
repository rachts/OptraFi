import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";

export const dynamic = "force-dynamic";

import User from "@/models/User";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session || !session.userId) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    await connectToDatabase();

    const user = await User.findById(session.userId).select("-password");
    
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("User Fetch Error", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
