import { describe, it, expect } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { app } from "../app.js";

describe("Smart Notes API", () => {
  let created_note_id: string;

  // POST /notes
  describe("POST /notes", () => {
    it("should create a new note and return 201", async () => {
      const response = await request(app)
        .post("/notes")
        .send({
          note: {
            title: "Learn Node.js",
            content: "Learn Express and TypeScript",
          },
        });

      expect(response.status).toBe(201);
      expect(response.body.status).toBe(true);

      const created_note = response.body.data[0].note;

      expect(created_note).toHaveProperty("note_id");
      expect(created_note.title).toBe("Learn Node.js");
      expect(created_note.content).toBe("Learn Express and TypeScript");
      expect(created_note).toHaveProperty("created_at");
      expect(created_note).toHaveProperty("updated_at");

      created_note_id = created_note.note_id;
    });

    it("should reject an empty title", async () => {
      const response = await request(app)
        .post("/notes")
        .send({
          note: {
            title: "",
            content: "Some content",
          },
        });

      expect(response.status).toBe(400);
      expect(response.body.status).toBe(false);
    });

    it("should reject missing required fields", async () => {
      const response = await request(app)
        .post("/notes")
        .send({
          note: {
            title: "Valid title",
          },
        });

      expect(response.status).toBe(400);
    });
  });

  // GET /notes
  describe("GET /notes", () => {
    it("should return all notes", async () => {
      const response = await request(app).get("/notes");

      expect(response.status).toBe(200);
      expect(response.body.status).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);

      expect(
        response.body.data.some(
          (note: { note_id: string }) => note.note_id === created_note_id,
        ),
      ).toBe(true);
    });
  });

  // GET /notes/:note_id
  describe("GET /notes/:note_id", () => {
    it("should return a note by its ID", async () => {
      const response = await request(app).get(`/notes/${created_note_id}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe(true);

      const note = response.body.data[0];

      expect(note.note_id).toBe(created_note_id);
      expect(note.title).toBe("Learn Node.js");
    });

    it("should return 400 for an invalid UUID", async () => {
      const response = await request(app).get("/notes/invalid-id");

      expect(response.status).toBe(400);
    });

    it("should return 404 for a nonexistent note", async () => {
      const response = await request(app).get(`/notes/${randomUUID()}`);

      expect(response.status).toBe(404);
    });
  });

  // PATCH /notes/:note_id
  describe("PATCH /notes/:note_id", () => {
    it("should update only the supplied field", async () => {
      const response = await request(app)
        .patch(`/notes/${created_note_id}`)
        .send({
          note: {
            title: "Learn Backend Engineering",
          },
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe(true);

      const updated_note = response.body.data;

      expect(updated_note.title).toBe("Learn Backend Engineering");

      // Content should remain unchanged.
      expect(updated_note.content).toBe("Learn Express and TypeScript");

      expect(updated_note).toHaveProperty("created_at");
      expect(updated_note).toHaveProperty("updated_at");
    });

    it("should update only the content when title is omitted", async () => {
      const response = await request(app)
        .patch(`/notes/${created_note_id}`)
        .send({
          note: {
            content: "Learning Node, Redis and PostgreSQL",
          },
        });

      expect(response.status).toBe(200);
      expect(response.body.data.title).toBe("Learn Backend Engineering");
      expect(response.body.data.content).toBe(
        "Learning Node, Redis and PostgreSQL",
      );
    });

    it("should reject an empty update object", async () => {
      const response = await request(app)
        .patch(`/notes/${created_note_id}`)
        .send({
          note: {},
        });

      expect(response.status).toBe(400);
    });

    it("should reject an empty title", async () => {
      const response = await request(app)
        .patch(`/notes/${created_note_id}`)
        .send({
          note: {
            title: "",
          },
        });

      expect(response.status).toBe(400);
    });

    it("should return 404 when updating a nonexistent note", async () => {
      const response = await request(app)
        .patch(`/notes/${randomUUID()}`)
        .send({
          note: {
            title: "Updated title",
          },
        });

      expect(response.status).toBe(404);
    });
  });

  // DELETE /notes/:note_id
  describe("DELETE /notes/:note_id", () => {
    it("should delete an existing note and return 204", async () => {
      const response = await request(app).delete(`/notes/${created_note_id}`);

      expect(response.status).toBe(204);
      expect(response.text).toBe("");
    });

    it("should return 404 when deleting an already deleted note", async () => {
      const response = await request(app).delete(`/notes/${created_note_id}`);

      expect(response.status).toBe(404);
    });
  });
});
