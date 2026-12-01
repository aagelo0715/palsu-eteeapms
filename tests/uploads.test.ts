import { isSafeFileUrl } from "../lib/auth/http";

function runUploadTests() {
  console.log("=== PALSU ETEEAPMS UPLOADS & FILE VALIDATION TESTS ===");

  let failures = 0;

  function assert(name: string, condition: boolean) {
    if (condition) {
      console.log(`PASS: ${name}`);
    } else {
      console.error(`FAIL: ${name}`);
      failures++;
    }
  }

  // 1. Path format validation
  assert("Relative /uploads/ path allowed", isSafeFileUrl("/uploads/usr_123/resume.pdf"));
  assert("Path traversal /uploads/../ blocked", !isSafeFileUrl("/uploads/../secrets.env"));
  assert("Excessively long upload path blocked", !isSafeFileUrl("/uploads/" + "a".repeat(600)));

  // 2. Legitimate PDF data URL (starts with JVBERi0 -> %PDF-)
  const validPdfB64 = "JVBERi0xLjQKJcTl8uXrp/Og0MTGCjQgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCj4+CmVuZG9iag==";
  const validPdfUrl = `data:application/pdf;base64,${validPdfB64}`;
  assert("Valid PDF with %PDF- header accepted", isSafeFileUrl(validPdfUrl));

  // 3. Spoofed PDF (base64 does not start with %PDF-)
  const fakePdfUrl = "data:application/pdf;base64,SGVsbG8gV29ybGQ="; // "Hello World"
  assert("Fake PDF without %PDF- magic bytes rejected", !isSafeFileUrl(fakePdfUrl));

  // 4. Legitimate PNG data URL (starts with iVBORw0K -> \x89PNG)
  const validPngB64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
  const validPngUrl = `data:image/png;base64,${validPngB64}`;
  assert("Valid PNG with PNG magic bytes accepted", isSafeFileUrl(validPngUrl));

  // 5. Spoofed PNG (does not start with PNG header)
  const fakePngUrl = "data:image/png;base64,VGhpcyBpcyBub3QgYSBwbmc=";
  assert("Fake PNG without PNG magic bytes rejected", !isSafeFileUrl(fakePngUrl));

  // 6. Legitimate JPEG data URL (starts with /9j/ -> \xFF\xD8\xFF)
  const validJpgB64 = "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
  const validJpgUrl = `data:image/jpeg;base64,${validJpgB64}`;
  assert("Valid JPEG with SOI magic bytes accepted", isSafeFileUrl(validJpgUrl));

  // 7. Disallowed MIME types (e.g. text/html, application/x-msdownload, application/javascript)
  assert("Disallowed executable MIME type rejected", !isSafeFileUrl("data:application/x-msdownload;base64,TVqQAAMAAAAEAAAA"));
  assert("Disallowed HTML MIME type rejected", !isSafeFileUrl("data:text/html;base64,PGh0bWw+"));
  assert("Disallowed JavaScript MIME type rejected", !isSafeFileUrl("data:application/javascript;base64,YWxlcnQoMSk="));

  // 8. Size limit enforcement (> 5MB)
  const oversizedDataUrl = "data:application/pdf;base64," + "A".repeat(6 * 1024 * 1024);
  assert("Oversized payload (> 5MB) rejected", !isSafeFileUrl(oversizedDataUrl));

  console.log("======================================================");
  if (failures === 0) {
    console.log("🎉 ALL UPLOAD & FILE VALIDATION TESTS PASSED!");
  } else {
    console.error(`💥 ${failures} UPLOAD TEST(S) FAILED!`);
  }
  console.log("======================================================");

  process.exit(failures > 0 ? 1 : 0);
}

runUploadTests();
