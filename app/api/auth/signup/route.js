import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/user";
import bcrypt from "bcryptjs";
import { email, success, z } from "zod";

const signupSchema = z.object({
  name: z.string().trim().optional(),
  email: z.string().trim().email("invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const res = signupSchema.safeParse(body);
    if (!res.success) {
      return NextResponse.json(
        {
          success: false,
          message: res.error.issues[0].message,
        },
        { status: 400 },
      );
    }
    const { name, email, password } = res.data;
    // Check existing user
    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User already exists",
        },
        { status: 409 },
      );
    }
    const hasP = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hasP,
    });
    return NextResponse.json(
      {
        success: true,
        message: "User registered successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Signup Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
