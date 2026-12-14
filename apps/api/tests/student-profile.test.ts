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

describe("Student Profile Endpoints (/api/students/me)", () => {
  describe("GET /api/students/me", () => {
    it("200: returns full student profile including campus email", async () => {
      const { token, payload } = await registerStudent();

      const response = await request(app)
        .get("/api/students/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(payload.email);
      expect(response.body.data.nim).toBe(payload.nim);
      expect(response.body.data.portfolio_visibility).toBe("private");
    });

    it("401: rejects missing token", async () => {
      const response = await request(app).get("/api/students/me");
      expect(response.status).toBe(401);
    });

    it("403: rejects admin token", async () => {
      const response = await request(app)
        .get("/api/students/me")
        .set("Authorization", `Bearer ${getAdminToken()}`);
      expect(response.status).toBe(403);
    });
  });

  describe("PATCH /api/students/me", () => {
    it("200: updates biodata fields partially", async () => {
      const { token } = await registerStudent();

      const response = await request(app)
        .patch("/api/students/me")
        .set("Authorization", `Bearer ${token}`)
        .send({
          personal_email: "budi.personal@gmail.com",
          bio: "Backend & Cloud Enthusiast",
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Profile updated!");
      expect(response.body.data.personal_email).toBe("budi.personal@gmail.com");
      expect(response.body.data.bio).toBe("Backend & Cloud Enthusiast");
    });

    it("400: blocks setting portfolio_visibility to public when bio or avatar is missing", async () => {
      const { token } = await registerStudent();

      const response = await request(app)
        .patch("/api/students/me")
        .set("Authorization", `Bearer ${token}`)
        .send({
          bio: "Only bio, no avatar",
          portfolio_visibility: "public",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation Error");
      expect(response.body.errors).toEqual([
        {
          field: "portfolio_visibility",
          message: "Complete your bio and avatar before setting portfolio to public",
        },
      ]);
    });

    it("200: allows setting portfolio_visibility to public when both bio and avatar exist, and reverts to private if bio is cleared", async () => {
      const { token, profile } = await registerStudent();

      await prisma.studentProfile.update({
        where: { id: profile.id },
        data: { avatar_url: "/uploads/avatars/avatar.png" },
      });

      const publicRes = await request(app)
        .patch("/api/students/me")
        .set("Authorization", `Bearer ${token}`)
        .send({
          bio: "Full profile bio",
          portfolio_visibility: "public",
        });

      expect(publicRes.status).toBe(200);
      expect(publicRes.body.data.portfolio_visibility).toBe("public");

      const clearedBioRes = await request(app)
        .patch("/api/students/me")
        .set("Authorization", `Bearer ${token}`)
        .send({
          bio: null,
        });

      expect(clearedBioRes.status).toBe(200);
      expect(clearedBioRes.body.data.portfolio_visibility).toBe("private");
    });
  });
});
