import { PrismaClient, Role } from "@prisma/client";
import {
  INITIAL_PROGRAMS,
  INITIAL_COURSES,
  INITIAL_USERS,
  INITIAL_ACADEMIC_YEAR,
  INITIAL_SUBJECT_BLOCKS,
  INITIAL_SCHEDULES,
} from "../lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding PalSU ETEEAP Institutional Core Database...");

  // 1. Clean existing records in reverse dependency order
  await prisma.studentSchedule.deleteMany();
  await prisma.subjectAssessment.deleteMany();
  await prisma.applicationRequirement.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.subjectBlock.deleteMany();
  await prisma.academicYear.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();
  await prisma.program.deleteMany();

  // 2. Seed Programs
  for (const prog of INITIAL_PROGRAMS) {
    await prisma.program.create({
      data: {
        id: prog.id,
        code: prog.code,
        title: prog.title,
        description: prog.description,
        totalUnits: prog.totalUnits,
      },
    });
  }
  console.log(`✅ Seeded ${INITIAL_PROGRAMS.length} Academic Programs`);

  // 3. Seed Institutional Staff and Faculty Users
  for (const u of INITIAL_USERS) {
    await prisma.user.create({
      data: {
        id: u.id,
        name: u.name,
        prefixTitle: u.prefixTitle || null,
        firstName: u.firstName || null,
        middleName: u.middleName || null,
        lastName: u.lastName || null,
        nameExtension: u.nameExtension || null,
        suffixTitle: u.suffixTitle || null,
        email: u.email,
        role: u.role as Role,
        department: u.department || null,
        phone: u.phone || null,
        avatar: u.avatar || null,
      },
    });
  }
  console.log("✅ Seeded Institutional Users for Admin, Director, Staff, and Faculty Assessors");

  // 4. Seed Courses (first pass without prerequisites, then link prerequisiteCourseId)
  for (const c of INITIAL_COURSES) {
    await prisma.course.create({
      data: {
        id: c.id,
        programId: c.programId,
        code: c.code,
        title: c.title,
        units: c.units,
      },
    });
  }

  for (const c of INITIAL_COURSES) {
    if (c.prerequisiteCourseId) {
      await prisma.course.update({
        where: { id: c.id },
        data: { prerequisiteCourseId: c.prerequisiteCourseId },
      });
    }
  }
  console.log(`✅ Seeded ${INITIAL_COURSES.length} Curriculum Courses with Prerequisite Chains`);

  // 5. Seed Academic Year & Subject Blocks
  await prisma.academicYear.create({
    data: {
      id: INITIAL_ACADEMIC_YEAR.id,
      label: INITIAL_ACADEMIC_YEAR.label,
      isActive: INITIAL_ACADEMIC_YEAR.isActive,
    },
  });

  for (const blk of INITIAL_SUBJECT_BLOCKS) {
    await prisma.subjectBlock.create({
      data: {
        id: blk.id,
        academicYearId: blk.academicYearId,
        blockNumber: blk.blockNumber,
        startDate: new Date(blk.startDate),
        endDate: new Date(blk.endDate),
        maxSubjects: blk.maxSubjects,
        gradingDeadline: new Date(blk.gradingDeadline),
      },
    });
  }
  console.log(`✅ Seeded Academic Year and ${INITIAL_SUBJECT_BLOCKS.length} Subject Blocks`);

  // 6. Seed Class Schedules
  for (const sch of INITIAL_SCHEDULES) {
    await prisma.schedule.create({
      data: {
        id: sch.id,
        courseId: sch.courseId,
        blockId: sch.blockId,
        dayOfWeek: sch.dayOfWeek,
        startTime: sch.startTime,
        endTime: sch.endTime,
        teacherId: sch.teacherId || null,
        maxCapacity: sch.maxCapacity,
        room: sch.room || "Google Classroom",
        section: sch.section || "Section A",
        googleClassroomUrl: sch.googleClassroomUrl || null,
      },
    });
  }

  console.log("✅ Seeded Schedules for working adult evening/weekend timeslots (all 0 enrolled)");
  console.log("🎉 Clean Institutional Seeding completed successfully — ready for actual data!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
