import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { getAdminToken, seed } from "./test.util.js";

const registerStudent = async () => {
  const payload = {
    email: seed.email(),
    password: seed.password,
    full_name: seed.fullName(),
    nim: seed.nim(),
    major: seed.major(),
  };

  const res = await request(app).post("/api/auth/register").send(payload);
  const profile = await prisma.studentProfile.findUniqueOrThrow({
    where: { nim: payload.nim },
  });

  return {
    token: res.body.data.token as string,
    profile,
    payload,
  };
};

describe("GET /api/students/me/dashboard", () => {
  it("200: returns aggregated profile, stats, and up to 5 recent submissions", async () => {
    const { token, profile } = await registerStudent();

    await prisma.studentAchievement.createMany({
      data: [
        {
          student_profile_id: profile.id,
          name: "Ach 1",
          category: "academic",
          organizer: "Org",
          year: 2026,
          rank_obtained: "1",
          evidence_urls: ["/uploads/achievements/1.pdf"],
          status: "verified",
        },
        {
          student_profile_id: profile.id,
          name: "Ach 2",
          category: "non_academic",
          organizer: "Org",
          year: 2026,
          rank_obtained: "2",
          evidence_urls: ["/uploads/achievements/2.pdf"],
          status: "pending",
        },
        {
          student_profile_id: profile.id,
          name: "Ach 3",
          category: "academic",
          organizer: "Org",
          year: 2026,
          rank_obtained: "3",
          evidence_urls: ["/uploads/achievements/3.pdf"],
          status: "rejected",
          rejection_reason: "Blur",
        },
      ],
    });

    await prisma.studentOrganization.create({
      data: {
        student_profile_id: profile.id,
        name: "HIMTI",
        position: "Ketua",
        membership_period: "2025-2026",
      },
    });

    const response = await request(app)
      .get("/api/students/me/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.profile.nim).toBe(profile.nim);
    expect(response.body.data.stats).toEqual({
      achievements: {
        total: 3,
        verified: 1,
        pending: 1,
        rejected: 1,
      },
      organizations_count: 1,
      trainings_count: 0,
      community_services_count: 0,
    });
    expect(response.body.data.recent_submissions).toHaveLength(3);
  });

  it("401: rejects unauthenticated requests", async () => {
    const response = await request(app).get("/api/students/me/dashboard");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      error: "Unauthorized",
    });
  });

  it("403: rejects admin role", async () => {
    const response = await request(app)
      .get("/api/students/me/dashboard")
      .set("Authorization", `Bearer ${getAdminToken()}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      error: "Forbidden",
    });
  });
});