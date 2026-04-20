import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectToDatabase from "@/lib/mongodb";

export const dynamic = "force-dynamic";

import User from "@/models/User";
import { setSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    await connectToDatabase();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    await setSession(user._id.toString());

    return NextResponse.json(
      { message: "Logged in successfully.", user: { id: user._id, email: user.email, name: user.name } },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login Error", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
