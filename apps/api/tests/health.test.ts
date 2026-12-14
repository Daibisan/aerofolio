import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app.js";

describe("Health & Core Middleware", () => {
  it("GET /health returns 200 and database connected status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
    expect(typeof response.body.uptime).toBe("number");
    expect(typeof response.body.timestamp).toBe("string");
    expect(response.body.services.database.status).toBe("connected");
    expect(typeof response.body.services.database.latency_ms).toBe("number");
  });

  it("GET /api-docs/ returns 200 Swagger UI HTML", async () => {
    const response = await request(app).get("/api-docs/");

    expect(response.status).toBe(200);
    expect(response.text).toContain("Swagger UI");
  });

  it("GET /unknown-route returns 404 from catchAll & globalErrorHandler", async () => {
    const response = await request(app).get("/api/non-existent-endpoint");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      error: "Endpoint not found",
    });
  });
});
