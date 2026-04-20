import OpenAI from "openai";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Transaction from "@/models/Transaction";

export const dynamic = "force-dynamic";


export async function POST(req: Request) {
  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();

    // Fetch real transaction data for this user
    const transactions = await Transaction.find({ user: session.userId });

    let income = 0;
    let expenses = 0;
    transactions.forEach((tx) => {
      if (tx.type === "income") income += tx.amount;
      if (tx.type === "expense") expenses += tx.amount;
    });

    const savings = Math.max(0, income - expenses);

    const prompt = `
You are a financial assistant for an Indian user.

User Data:
- Monthly Income: ₹${income}
- Monthly Expenses: ₹${expenses}
- Savings: ₹${savings}
- Remaining Money: ₹${income - expenses}

Return response ONLY as valid JSON (no markdown, no backticks) in this exact format:
{
  "investments": [
    { "name": "...", "reason": "...", "risk": "low|medium|high" }
  ],
  "saving_tip": "...",
  "warning": "..."
}

Rules:
- Give 2-3 investment suggestions (low/medium risk, Indian context: mutual funds, FD, SIP, gold, PPF)
- One practical saving tip
- One warning if spending is high (or empty string if spending is healthy)
- Keep everything short and beginner-friendly
`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You give concise financial suggestions. Always respond with valid JSON only." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    });

    const raw = response.choices[0].message.content || "{}";
    
    // Parse the structured JSON response
    let result;
    try {
      result = JSON.parse(raw);
    } catch {
      // Fallback if GPT doesn't return clean JSON
      result = {
        investments: [{ name: "SIP in Index Fund", reason: "Low cost, diversified", risk: "low" }],
        saving_tip: "Track daily expenses to find hidden leaks.",
        warning: "",
      };
    }

    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    console.error("AI Insights Error:", error);
    return NextResponse.json(
      { error: "Failed to generate insights" },
      { status: 500 }
    );
  }
}
