import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Project from "@/models/Project";
import { verifyToken } from "@/middleware/auth";
import { z } from "zod";

const projectSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().optional(),
});

export async function POST(req) {
  try {
    const userId = verifyToken(req);

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await req.json();
    const result = projectSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 },
      );
    }

    await connectDB();

    const project = await Project.create({
      ...result.data,
      userId,
    });

    return NextResponse.json(
      { success: true, message: "Project created", project },
      { status: 201 },
    );
  } catch (error) {
    console.error("Project Create Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(req) {
  try {
    const userId = verifyToken(req);

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    await connectDB();

    const projects = await Project.find({ userId }).sort({
      createdAt: -1,
    });

    return NextResponse.json({
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Project Fetch Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
