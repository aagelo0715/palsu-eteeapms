import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const blockId = searchParams.get("blockId") || undefined;
    const schedules = await db.getSchedules(blockId);
    return NextResponse.json({ schedules });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    // Faculty schedule bidding: Teacher claims open slot
    if (action === "claim_bidding") {
      const { scheduleId, teacherId } = body;
      if (!scheduleId || !teacherId) {
        return NextResponse.json(
          { error: "scheduleId and teacherId are required for bidding" },
          { status: 400 }
        );
      }
      const updated = await db.claimScheduleTeacher(scheduleId, teacherId);
      return NextResponse.json({ success: true, schedule: updated });
    }

    // Update Google Classroom link
    if (action === "update_classroom_url") {
      const { scheduleId, googleClassroomUrl } = body;
      if (!scheduleId) {
        return NextResponse.json(
          { error: "scheduleId is required" },
          { status: 400 }
        );
      }
      const updated = await db.updateSchedule(scheduleId, {
        googleClassroomUrl: googleClassroomUrl ? googleClassroomUrl.trim() : null,
      });
      return NextResponse.json({ success: true, schedule: updated });
    }

    // Teacher releases claimed schedule slot
    if (action === "release_bidding") {
      const { scheduleId } = body;
      if (!scheduleId) {
        return NextResponse.json(
          { error: "scheduleId is required" },
          { status: 400 }
        );
      }
      const updated = await db.claimScheduleTeacher(scheduleId, null);
      return NextResponse.json({ success: true, schedule: updated });
    }

    // Director creates new schedule slot
    const {
      courseId,
      blockId,
      dayOfWeek,
      startTime,
      endTime,
      teacherId,
      maxCapacity,
      room,
      section,
    } = body;

    if (!courseId || !blockId || !dayOfWeek || !startTime || !endTime) {
      return NextResponse.json(
        { error: "courseId, blockId, dayOfWeek, startTime, and endTime are required" },
        { status: 400 }
      );
    }

    const schedule = await db.createSchedule({
      courseId,
      blockId,
      dayOfWeek,
      startTime,
      endTime,
      teacherId: teacherId || null,
      maxCapacity: maxCapacity ? parseInt(maxCapacity, 10) : 25,
      room: room || "Online Room",
      section: section || "Section A",
    });

    return NextResponse.json({ success: true, schedule });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { scheduleId, googleClassroomUrl, ...otherUpdates } = body;
    if (!scheduleId) {
      return NextResponse.json({ error: "scheduleId is required" }, { status: 400 });
    }
    const updatePayload: any = { ...otherUpdates };
    if (googleClassroomUrl !== undefined) {
      updatePayload.googleClassroomUrl = googleClassroomUrl ? googleClassroomUrl.trim() : null;
    }
    const updated = await db.updateSchedule(scheduleId, updatePayload);
    return NextResponse.json({ success: true, schedule: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
