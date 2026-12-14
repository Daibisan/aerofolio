import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app.js";
import { env } from "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";
import { seed } from "./test.util.js";

describe("Auth Endpoints (/api/auth)", () => {
  describe("POST /api/auth/register", () => {
    it("201: registers student and creates student_profile atomically", async () => {
      const payload = {
        email: seed.email(),
        password: seed.password,
        full_name: seed.fullName(),
        nim: seed.nim(),
        major: seed.major(),
      };

      const response = await request(app).post("/api/auth/register").send(payload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(typeof response.body.data.token).toBe("string");
      expect(response.body.data.user).toEqual({
        id: expect.any(String),
        email: payload.email,
        role: "student",
      });

      const profile = await prisma.studentProfile.findUnique({
        where: { nim: payload.nim },
      });
      expect(profile).not.toBeNull();
      expect(profile?.portfolio_visibility).toBe("private");
    });

    it("400: returns validation error when email or password is invalid", async () => {
      const response = await request(app).post("/api/auth/register").send({
        email: "not-an-email",
        password: "123",
        full_name: "",
        nim: "12",
        major: "",
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation Error");
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: "email" }),
          expect.objectContaining({ field: "password" }),
        ]),
      );
    });

    it("409: rejects duplicate email", async () => {
      const payload = {
        email: seed.email(),
        password: seed.password,
        full_name: seed.fullName(),
        nim: seed.nim(),
        major: seed.major(),
      };

      await request(app).post("/api/auth/register").send(payload);

      const duplicate = await request(app).post("/api/auth/register").send({
        ...payload,
        nim: seed.nim(),
      });

      expect(duplicate.status).toBe(409);
      expect(duplicate.body).toEqual({
        success: false,
        error: "Email or NIM already in use",
      });
    });

    it("409: rejects duplicate NIM", async () => {
      const payload = {
        email: seed.email(),
        password: seed.password,
        full_name: seed.fullName(),
        nim: seed.nim(),
        major: seed.major(),
      };

      await request(app).post("/api/auth/register").send(payload);

      const duplicate = await request(app).post("/api/auth/register").send({
        ...payload,
        email: seed.email(),
      });

      expect(duplicate.status).toBe(409);
      expect(duplicate.body).toEqual({
        success: false,
        error: "Email or NIM already in use",
      });
    });
  });

  describe("POST /api/auth/login", () => {
    it("200: logs in registered student", async () => {
      const payload = {
        email: seed.email(),
        password: seed.password,
        full_name: seed.fullName(),
        nim: seed.nim(),
        major: seed.major(),
      };

      await request(app).post("/api/auth/register").send(payload);

      const response = await request(app).post("/api/auth/login").send({
        email: payload.email,
        password: payload.password,
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(typeof response.body.data.token).toBe("string");
      expect(response.body.data.user.email).toBe(payload.email);
      expect(response.body.data.user.role).toBe("student");
    });

    it("200: logs in seeded admin", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: env.ADMIN.email,
        password: env.ADMIN.pw,
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.role).toBe("admin");
    });

    it("400: returns validation error on invalid email", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "invalid-email",
        password: "secret",
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation Error");
      expect(response.body.errors).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "email" })]),
      );
    });

    it("401: rejects wrong password", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: env.ADMIN.email,
        password: "WrongPassword!",
      });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        success: false,
        error: "Invalid login credentials",
      });
    });
  });
});
