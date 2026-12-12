import { NextRequest, NextResponse } from "next/server";
import { getMongoClient, getDbName } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { error: "Token parameter is missing" },
        { status: 400 }
      );
    }

    // connect lazily (inside the request) so `next build` does not need MONGODB_URI
    const mongoClient = await getMongoClient();
    const db = mongoClient.db(getDbName());

    // VerificationTokens collection me token search karein
    const verificationToken = await db
      .collection("verificationtokens")
      .findOne({ token });

    if (!verificationToken) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: "Token verified successfully",
        data: verificationToken,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Token verification error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
