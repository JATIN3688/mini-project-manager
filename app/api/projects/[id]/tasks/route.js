import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Project from "@/models/Project";
import Task from "@/models/Task";
import { verifyToken } from "@/middleware/auth";
import { z } from "zod";
import mongoose from "mongoose";

const taskSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["todo", "in-progress", "done"]).optional(),
  dueDate: z.coerce.date().optional(),
});

// CREATE TASK
export async function POST(req, { params }) {
  try {
    const userId = verifyToken(req);

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID" },
        { status: 400 },
      );
    }

    const body = await req.json();
    const result = taskSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error.issues[0].message },
        { status: 400 },
      );
    }

    await connectDB();

    const project = await Project.findOne({
      _id: id,
      userId,
    });

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 },
      );
    }

    const task = await Task.create({
      ...result.data,
      projectId: id,
      userId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Task created successfully",
        task,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Task Create Error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 },
    );
  }
}

// GET TASKS
export async function GET(req, { params }) {
  try {
    const userId = verifyToken(req);

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID" },
        { status: 400 },
      );
    }

    await connectDB();

    const project = await Project.findOne({
      _id: id,
      userId,
    });

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 },
      );
    }

    const { searchParams } = new URL(req.url);

    const status = searchParams.get("status");
    const order = searchParams.get("order") || "asc";

    if (status && !["todo", "in-progress", "done"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid status" },
        { status: 400 },
      );
    }

    if (!["asc", "desc"].includes(order)) {
      return NextResponse.json(
        { success: false, message: "Invalid sort order" },
        { status: 400 },
      );
    }

    const filter = {
      projectId: id,
      userId,
    };

    if (status) {
      filter.status = status;
    }

    const tasks = await Task.find(filter).sort({
      dueDate: order === "asc" ? 1 : -1,
    });

    return NextResponse.json({
      success: true,
      tasks,
    });
  } catch (error) {
    console.error("Task Fetch Error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 },
    );
  }
}
