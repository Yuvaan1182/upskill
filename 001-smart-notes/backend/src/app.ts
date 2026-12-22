import express, { type Request, type Response } from "express";
import { z } from "zod";

const app = express();

app.use(express.json());

const add_note = z.object({
  body: z.object({
    note: z.object({
      title: z.string().trim().min(3).max(100),
      content: z.string().trim().min(1).max(5000),
    }),
  }),
});

type Note = z.infer<typeof add_note>["body"]["note"] & {
  created_at: Date;
  updated_at: Date;
};
// type AddNoteInput = z.infer<typeof add_note>;

const notes = new Map<string, Note>();

const get_id = () => {
  return crypto.randomUUID();
};

/**
 * @Task
 * 1. Duplicate request
 */
app.post("/notes", (req: Request, res: Response) => {
  try {
    const result = add_note.safeParse({ body: req.body });

    if (!result.success) {
      return res.status(400).json({
        status: false,
        status_info: "failed",
        message: "Invalid Input",
        error: result.error.issues,
      });
    }

    const { title, content } = result.data.body.note;
    const now = new Date();

    /** Create Note */
    const note: Note = {
      title,
      content,
      created_at: now,
      updated_at: now,
    };

    /** Create Note Id */
    const note_id = get_id();

    /** Save note in Store */
    notes.set(note_id, note);

    return res.status(201).json({
      status: true,
      status_info: "success",
      message: "Note created successfully",
      data: [
        {
          note: {
            note_id,
            ...note,
          },
        },
      ],
    });
  } catch (error) {
    console.log("######################################################");
    console.log("ERROR - ADD_NOTE | API failed to create note:", error);
    console.log("######################################################");
    return res.status(500).json({
      status: false,
      status_info: "failed",
      message: "Internal Server Error!!",
    });
  }
});

/**
 * @Task
 * 1. Rate limit
 */
app.get("/notes", (req: Request, res: Response) => {
  try {
    const notes_list = Array.from(notes.entries()).map(([note_id, note]) => ({
      note_id,
      ...note,
    }));

    return res.status(200).json({
      status: true,
      status_info: "success",
      message: "Notes fetched successfully",
      data: notes_list,
    });
  } catch (error) {
    console.log("######################################################");
    console.log("ERROR - Fetch Notes | API failed to get all notes:", error);
    console.log("######################################################");
    return res.status(500).json({
      status: false,
      status_info: "failed",
      message: "Internal Server Error!!",
    });
  }
});

const get_note = z.object({
  params: z.object({
    note_id: z.uuid(),
  }),
});

app.get("/notes/:note_id", (req: Request, res: Response) => {
  try {
    const result = get_note.safeParse({
      params: req.params,
    });

    if (!result.success) {
      return res.status(400).json({
        status: false,
        status_info: "failed",
        message: "Invalid Note!!",
        error: result.error.issues,
      });
    }

    const note_id = result.data.params.note_id;

    const note: Note | undefined = notes.get(note_id);

    if (!note) {
      return res.status(404).json({
        status: false,
        status_info: "failed",
        message: "Requested note do not exist.",
        error: ["Invalid request. Note does not exist"],
      });
    }

    return res.status(200).json({
      status: true,
      status_info: "success",
      message: "Note fetched successfully.",
      data: [
        {
          note_id,
          ...note,
        },
      ],
    });
  } catch (error) {
    console.log("######################################################");
    console.log("ERROR - Fetching Note | API failed to get note:", error);
    console.log("######################################################");
    return res.status(500).json({
      status: false,
      status_info: "failed",
      message: "Internal Server Error!!",
    });
  }
});

const update_note = z.object({
  params: z.object({
    note_id: z.uuid(),
  }),
  body: z.object({
    note: z
      .object({
        title: z.string().trim().min(3).max(100).optional(),
        content: z.string().trim().min(1).max(5000).optional(),
      })
      .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field must be provided.",
      }),
  }),
});

type Upd_Note = z.infer<typeof update_note>["body"]["note"];

app.patch("/notes/:note_id", (req: Request, res: Response) => {
  try {
    const result = update_note.safeParse({
      params: req.params,
      body: req.body,
    });

    if (!result.success) {
      return res.status(400).json({
        status: false,
        status_info: "failed",
        message: "Invalid input data!",
        error: result.error.issues,
      });
    }

    const note_id = result.data.params.note_id;

    const existing_note = notes.get(note_id);

    if (!existing_note) {
      return res.status(404).json({
        status: false,
        status_info: "failed",
        message: "Note does not exist.",
        error: ["Note not found."],
      });
    }

    const upd_data: Upd_Note = result.data.body.note;

    const updated_note: Note = {
      ...existing_note,
      ...upd_data,
      updated_at: new Date(),
    };

    notes.set(note_id, updated_note);

    return res.status(200).json({
      status: true,
      status_info: "success",
      message: "Note updated successfully.",
      data: {
        note_id,
        ...updated_note,
      },
    });
  } catch (error) {
    console.error("ERROR - Updating Note:", error);

    return res.status(500).json({
      status: false,
      status_info: "failed",
      message: "Internal Server Error!",
    });
  }
});

const delete_note = z.object({
  params: z.object({
    note_id: z.uuid(),
  }),
});

app.delete("/notes/:note_id", (req: Request, res: Response) => {
  try {
    const result = delete_note.safeParse({ params: req.params });

    if (!result.success) {
      return res.status(400).json({
        status: false,
        status_info: "failed",
        message: "Invalid input data!",
        error: result.error.issues,
      });
    }

    const note_id = result.data.params.note_id;

    const note: Note | undefined = notes.get(note_id);

    if (!note) {
      return res.status(404).json({
        status: false,
        status_info: "failed",
        message: "Invalid deletion request.",
        error: ["Note do not exists. Invalid deletion request"],
      });
    }

    const is_deleted = notes.delete(note_id);

    if (!is_deleted) {
      return res.status(404).json({
        status: false,
        status_info: "failed",
        message: "Deletion failed.",
        error: ["Failed to delete note."],
      });
    }

    return res.status(204).json({
      status: true,
      status_info: "success",
      message: "Note deleted successfully",
      data: [],
    });
  } catch (error) {
    console.log("######################################################");
    console.log("ERROR - Deleting Note | API failed to delete note:", error);
    console.log("######################################################");
    return res.status(500).json({
      status: false,
      status_info: "failed",
      message: "Internal Server Error!!",
    });
  }
});

export { app };

if (process.env.NODE_ENV !== "test") {
  const PORT = 6666;
  app.listen(PORT, () => {
    console.log("######################################################");
    console.log(`Server running on port: ${PORT}`);
    console.log("######################################################");
  });
}
