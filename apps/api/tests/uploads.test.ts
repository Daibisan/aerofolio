import fs from "fs/promises";
import path from "path";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import app from "../src/app.js";

describe("GET /uploads/:folder/:filename", () => {
  const testDir = path.resolve(process.cwd(), "uploads", "avatars");
  const testFile = path.join(testDir, "test-avatar.png");

  afterAll(async () => {
    await fs.rm(testFile, { force: true });
  });

  it("returns 200 and file contents when file exists", async () => {
    await fs.mkdir(testDir, { recursive: true });
    await fs.writeFile(testFile, Buffer.from("fake-png-content"));

    const response = await request(app).get("/uploads/avatars/test-avatar.png");

    expect(response.status).toBe(200);
    expect(Buffer.from(response.body).toString()).toBe("fake-png-content");
  });

  it("returns 404 JSON when file does not exist", async () => {
    const response = await request(app).get("/uploads/avatars/non-existent-file.png");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      error: "File not found",
    });
  });
});
