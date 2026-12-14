import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateApplication, validateField } from "./validation.js";
import { validateSupportingFiles, validateUploadFile } from "./fileUploads.js";

describe("application field validation", () => {
  it("requires exact digit counts for Aadhaar, PIN, and mobile", () => {
    assert.equal(validateField("aadhaar", "123456789012"), "");
    assert.notEqual(validateField("aadhaar", "12345678901"), "");
    assert.equal(validateField("pin", "560016"), "");
    assert.notEqual(validateField("pin", "56001"), "");
    assert.equal(validateField("mobile", "9876543210"), "");
    assert.notEqual(validateField("mobile", "987654321"), "");
  });

  it("rejects malformed email, names, passing years, and CGPA", () => {
    assert.notEqual(validateField("email", "student@invalid"), "");
    assert.notEqual(validateField("name", "Student 123"), "");
    assert.notEqual(validateField("year", "27"), "");
    assert.notEqual(validateField("cgpa", "11"), "");
  });

  it("reports missing required fields, skills, terms, and uploads", () => {
    const errors = validateApplication({
      form: {},
      skills: {},
      terms: [true, false, false, false],
      photo: "",
      signature: ""
    });
    assert.equal(errors.name, "Name is required.");
    assert.equal(errors.terms, "Confirm each of the four terms and conditions.");
    assert.equal(errors.photo, "Upload a passport photograph.");
    assert.ok(errors["skill-python"]);
  });
});

describe("upload validation", () => {
  it("accepts supported image and PDF extensions and rejects unsupported or oversized files", () => {
    assert.equal(validateUploadFile({ name: "photo.jpeg", type: "image/jpeg", size: 1024 }, "photo"), "");
    assert.equal(validateUploadFile({ name: "transcript.pdf", type: "application/pdf", size: 1024 }, "document"), "");
    assert.notEqual(validateUploadFile({ name: "photo.gif", type: "image/gif", size: 1024 }, "photo"), "");
    assert.notEqual(validateUploadFile({ name: "large.png", type: "image/png", size: 6 * 1024 * 1024 }, "photo"), "");
  });

  it("enforces supporting-document count and aggregate size limits", () => {
    const existing = [{ size: 15 * 1024 * 1024 }];
    const added = [{ name: "extra.pdf", type: "application/pdf", size: 6 * 1024 * 1024 }];
    assert.notEqual(validateSupportingFiles(added, existing), "");
    assert.notEqual(validateSupportingFiles(Array(5).fill({
      name: "extra.pdf", type: "application/pdf", size: 1024
    }), existing), "");
  });
});
