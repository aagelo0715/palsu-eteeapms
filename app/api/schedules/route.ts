import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { detectScheduleConflict, timeToMinutes } from "@/lib/business-logic";
import { Role, Schedule } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_GOOGLE_CLASSROOM_REGEX = /^https:\/\/classroom\.google\.com\/(c\/[a-zA-Z0-9_\-]+|u\/\d+\/c\/[a-zA-Z0-9_\-]+|[a-zA-Z0-9_\-]+)/i;

/**
 * Validates Google Classroom URL format and prevents malicious URL schemes
 */
function isValidGoogleClassroomUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return VALID_GOOGLE_CLASSROOM_REGEX.test(trimmed);
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const blockId = searchParams.get("blockId") || undefined;
    const teacherId = searchParams.get("teacherId") || undefined;

    let schedules = await db.getSchedules(blockId);
    if (teacherId) {
      schedules = schedules.filter((s) => s.teacherId === teacherId);
    }

    return NextResponse.json({ schedules });
  } catch (error: any) {
    console.error("[GET_SCHEDULES_ERROR]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const actorRole = (req.headers.get("x-user-role") as Role) || "ETEEAP_DIRECTOR";
    const sessionUserId = req.headers.get("x-user-id");

    const body = await req.json();
    const { action } = body;

    // ==========================================
    // ACTION 1: Faculty Bidding (Claim Open Slot)
    // ==========================================
    if (action === "claim_bidding") {
      const { scheduleId, teacherId } = body;
      const targetTeacherId = teacherId || sessionUserId;

      if (!scheduleId || !targetTeacherId) {
        return NextResponse.json(
          { error: "Missing required parameters: scheduleId and teacherId are mandatory for bidding." },
          { status: 400 }
        );
      }

      if (actorRole !== "SYSTEM_ADMIN" && actorRole !== "TEACHER") {
        return NextResponse.json({ error: "Forbidden: Only faculty members may bid for teaching schedules." }, { status: 403 });
      }

      const allSchedules = await db.getSchedules();
      const targetSchedule = allSchedules.find((s) => s.id === scheduleId);
      if (!targetSchedule) {
        return NextResponse.json({ error: "Schedule not found." }, { status: 404 });
      }

      // Check if teacher already has a conflicting schedule in the same block
      const teacherExisting = allSchedules.filter(
        (s) => s.teacherId === targetTeacherId && s.blockId === targetSchedule.blockId && s.id !== scheduleId
      );
      const conflict = detectScheduleConflict(targetSchedule, teacherExisting);
      if (conflict.hasConflict) {
        return NextResponse.json(
          { error: `Bidding Conflict: You already teach an overlapping schedule (${conflict.reason}).` },
          { status: 409 }
        );
      }

      const updated = await db.claimScheduleTeacher(scheduleId, targetTeacherId);
      return NextResponse.json({
        success: true,
        schedule: updated,
        message: "Modular teaching schedule successfully assigned to faculty.",
      });
    }

    // ==========================================
    // ACTION 2: Release Bidding (Unassign Faculty)
    // ==========================================
    if (action === "release_bidding") {
      const { scheduleId } = body;
      if (!scheduleId) {
        return NextResponse.json({ error: "scheduleId is required." }, { status: 400 });
      }

      if (actorRole !== "SYSTEM_ADMIN" && actorRole !== "ETEEAP_DIRECTOR" && actorRole !== "TEACHER") {
        return NextResponse.json({ error: "Forbidden: Unauthorized to release schedule." }, { status: 403 });
      }

      const updated = await db.claimScheduleTeacher(scheduleId, null);
      return NextResponse.json({
        success: true,
        schedule: updated,
        message: "Teaching schedule released back to open bidding pool.",
      });
    }

    // ==========================================
    // ACTION 3: Update Google Classroom URL
    // ==========================================
    if (action === "update_classroom_url") {
      const { scheduleId, googleClassroomUrl } = body;
      if (!scheduleId) {
        return NextResponse.json({ error: "scheduleId is required." }, { status: 400 });
      }

      if (googleClassroomUrl && !isValidGoogleClassroomUrl(googleClassroomUrl)) {
        return NextResponse.json(
          { error: "Invalid Google Classroom URL format. Format must match: https://classroom.google.com/..." },
          { status: 400 }
        );
      }

      const updated = await db.updateSchedule(scheduleId, {
        googleClassroomUrl: googleClassroomUrl ? googleClassroomUrl.trim() : null,
      });

      return NextResponse.json({
        success: true,
        schedule: updated,
        message: "Google Classroom modular URL synchronized successfully.",
      });
    }

    // ==========================================
    // ACTION 4: Director Creates New Schedule Slot
    // ==========================================
    if (actorRole !== "ETEEAP_DIRECTOR" && actorRole !== "SYSTEM_ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Only the ETEEAP Director or System Admin can dispatch new curriculum schedules." },
        { status: 403 }
      );
    }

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
      googleClassroomUrl,
    } = body;

    if (!courseId || !blockId || !dayOfWeek || !startTime || !endTime) {
      return NextResponse.json(
        { error: "courseId, blockId, dayOfWeek, startTime, and endTime are required fields." },
        { status: 400 }
      );
    }

    // 1. Time Sanity Check
    const startMins = timeToMinutes(startTime);
    const endMins = timeToMinutes(endTime);
    if (startMins >= endMins) {
      return NextResponse.json(
        { error: "Time Error: Scheduled startTime must precede endTime." },
        { status: 400 }
      );
    }

    // 2. Validate Google Classroom URL if provided at creation
    if (googleClassroomUrl && !isValidGoogleClassroomUrl(googleClassroomUrl)) {
      return NextResponse.json(
        { error: "Invalid Google Classroom URL format. Must match https://classroom.google.com/..." },
        { status: 400 }
      );
    }

    // 3. Collision Detection against Active Block Schedules
    const existingBlockSchedules = await db.getSchedules(blockId);
    const candidateSchedule: Partial<Schedule> = {
      id: "candidate_temp",
      courseId,
      blockId,
      dayOfWeek,
      startTime,
      endTime,
      teacherId: teacherId || null,
      section: section || "Section A",
    };

    // Check collision for the same course section
    const sectionCollision = existingBlockSchedules.find(
      (s) => s.courseId === courseId && s.section === (section || "Section A")
    );
    if (sectionCollision) {
      const conflict = detectScheduleConflict(candidateSchedule as Schedule, [sectionCollision]);
      if (conflict.hasConflict) {
        return NextResponse.json(
          { error: `Schedule Conflict: Course '${courseId}' already has ${section || "Section A"} scheduled at an overlapping time.` },
          { status: 409 }
        );
      }
    }

    // Check collision for assigned faculty if specified
    if (teacherId) {
      const teacherSchedules = existingBlockSchedules.filter((s) => s.teacherId === teacherId);
      const teacherConflict = detectScheduleConflict(candidateSchedule as Schedule, teacherSchedules);
      if (teacherConflict.hasConflict) {
        return NextResponse.json(
          { error: `Instructor Collision: Assigned faculty is already teaching another section at this time (${teacherConflict.reason}).` },
          { status: 409 }
        );
      }
    }

    const schedule = await db.createSchedule({
      courseId,
      blockId,
      dayOfWeek,
      startTime,
      endTime,
      teacherId: teacherId || null,
      maxCapacity: maxCapacity ? parseInt(maxCapacity, 10) : 25,
      room: room || "Online Google Classroom",
      section: section || "Section A",
      googleClassroomUrl: googleClassroomUrl ? googleClassroomUrl.trim() : null,
    });

    return NextResponse.json({
      success: true,
      schedule,
      message: "Modular schedule slot successfully dispatched and conflict-cleared.",
    });
  } catch (error: any) {
    console.error("[POST_SCHEDULES_ERROR]:", error);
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

    if (googleClassroomUrl !== undefined && googleClassroomUrl !== null && !isValidGoogleClassroomUrl(googleClassroomUrl)) {
      return NextResponse.json(
        { error: "Invalid Google Classroom URL format. Format must match: https://classroom.google.com/..." },
        { status: 400 }
      );
    }

    const updatePayload: any = { ...otherUpdates };
    if (googleClassroomUrl !== undefined) {
      updatePayload.googleClassroomUrl = googleClassroomUrl ? googleClassroomUrl.trim() : null;
    }

    const updated = await db.updateSchedule(scheduleId, updatePayload);
    return NextResponse.json({ success: true, schedule: updated });
  } catch (error: any) {
    console.error("[PATCH_SCHEDULES_ERROR]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
