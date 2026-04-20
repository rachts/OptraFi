import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";


export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();
    
    // Get recent transactions, sorted by newest
    const transactions = await Transaction.find({ user: session.userId })
      .sort({ date: -1 })
      .limit(50);
      
    return NextResponse.json({ transactions }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { title, amount, type, category } = await req.json();

    if (!title || !amount || !type || !category) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    await connectToDatabase();

    // Create the transaction
    const transaction = await Transaction.create({
      user: session.userId,
      title,
      amount: Number(amount),
      type,
      category,
    });

    // Automatically update user balance
    const user = await User.findById(session.userId);
    if (user) {
      if (type === "income") {
        user.balance += Number(amount);
      } else {
        user.balance -= Number(amount);
      }
      await user.save();
    }

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
