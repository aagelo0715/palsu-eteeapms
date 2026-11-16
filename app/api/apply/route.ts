import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ETEEAPApplicationFormData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const applicantId = searchParams.get("applicantId");

    if (applicantId) {
      const user = await db.getUserById(applicantId);
      if (!user) {
        return NextResponse.json({ error: "Applicant not found" }, { status: 404 });
      }
      return NextResponse.json({ applicant: user });
    }

    const applicants = await db.getApplicants();
    return NextResponse.json({ applicants });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const formData: ETEEAPApplicationFormData = body.formData;

    if (!formData) {
      return NextResponse.json(
        { error: "Application form data is required." },
        { status: 400 }
      );
    }

    if (!formData.lastName || !formData.firstName) {
      return NextResponse.json(
        { error: "Applicant legal first and last name are required." },
        { status: 400 }
      );
    }

    if (!formData.firstPriorityProgramId) {
      return NextResponse.json(
        { error: "Please select your primary degree program priority." },
        { status: 400 }
      );
    }

    // Create applicant in database with generated institutional email: YYYY_PPPP###@psu.palawan.edu.ph
    const result = await db.createApplicant(formData);

    // If initial uploaded documents are provided with the application, save them to requirements
    const uploadedDocuments: Record<string, { fileName: string; fileUrl: string }> = body.uploadedDocuments;
    if (uploadedDocuments && typeof uploadedDocuments === "object") {
      for (const [docType, docData] of Object.entries(uploadedDocuments)) {
        if (docData && docData.fileName) {
          await db.uploadRequirement(
            result.user.id,
            docType,
            docData.fileName,
            docData.fileUrl || `/uploads/${result.user.id}/${docType.toLowerCase()}.pdf`
          );
        }
      }
    }

    return NextResponse.json({
      success: true,
      user: result.user,
      generatedEmail: result.generatedEmail,
      message:
        "Your official ETEEAP application has been successfully recorded. Your applicant portal email has been generated. Please wait for the University ETEEAP Director or Office Staff to approve your record and set your initial portal password.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
