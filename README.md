# Smart Notes API

A RESTful Notes API built with **Node.js, Express, TypeScript, and Zod**. This project implements CRUD operations with in-memory storage, UUID-based resource identification, request validation, and appropriate HTTP status codes.

Built as **Day 1 of the 30-Day Backend + AI Engineering Challenge**.

## Tech Stack

- **Node.js** – JavaScript runtime
- **Express.js** – REST API framework
- **TypeScript** – Static typing
- **Zod** – Request validation and type inference
- **Vitest** – Automated testing
- **Supertest** – HTTP endpoint testing
- **Node.js Crypto** – UUID generation

## Features

- Create, retrieve, update, and delete notes.
- Generate unique UUIDs for notes.
- Validate request parameters and bodies using Zod.
- Support partial updates using PATCH.
- Maintain `created_at` and `updated_at` timestamps.
- Return appropriate HTTP status codes.
- Handle invalid requests and unexpected errors.
- Automated API tests using Vitest and Supertest.

## Project Structure

```text
smart-notes-api/
├── src/
│   └── app.ts
├── tests/
│   └── notes.test.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

The application currently uses a single-file implementation to prioritize learning, execution speed, and core backend concepts over code modularity.

## Getting Started

### 1. Clone the repository

```bash
git clone git@github.com:Yuvaan1182/upskill.git
cd smart-notes-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the development server

```bash
npm run dev
```

The API runs at:

```text
http://localhost:6666
```

### 4. Run automated tests

```bash
npm test
```

For watch mode:

```bash
npm run test:watch
```

## API Endpoints

Base URL: `http://localhost:6666`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/notes` | Create a note |
| GET | `/notes` | Retrieve all notes |
| GET | `/notes/:note_id` | Retrieve a specific note |
| PATCH | `/notes/:note_id` | Partially update a note |
| DELETE | `/notes/:note_id` | Delete a note |

### 1. Create a Note

**POST** `/notes`

Request:

```json
{
  "note": {
    "title": "Learn Node.js",
    "content": "Learn Express and TypeScript"
  }
}
```

Successful response: `201 Created`

The API generates a UUID and timestamps automatically.

### 2. Get All Notes

**GET** `/notes`

Returns all stored notes.

Successful response: `200 OK`

### 3. Get a Note by ID

**GET** `/notes/:note_id`

Example:

```text
GET /notes/550e8400-e29b-41d4-a716-446655440000
```

Possible responses:

- `200 OK` – Note found.
- `400 Bad Request` – Invalid UUID.
- `404 Not Found` – Note does not exist.

### 4. Update a Note

**PATCH** `/notes/:note_id`

Supports partial updates. Only the supplied fields are modified.

Request:

```json
{
  "note": {
    "title": "Learn Backend Engineering"
  }
}
```

The existing content remains unchanged.

Possible responses:

- `200 OK` – Note updated.
- `400 Bad Request` – Invalid input.
- `404 Not Found` – Note does not exist.

### 5. Delete a Note

**DELETE** `/notes/:note_id`

Deletes the specified note.

Possible responses:

- `204 No Content` – Note deleted successfully.
- `400 Bad Request` – Invalid UUID.
- `404 Not Found` – Note does not exist.

## Validation Rules

Zod validates incoming requests.

| Field | Validation |
|---|---|
| `title` | Required, trimmed, minimum 3 characters, maximum 100 |
| `content` | Required, trimmed, minimum 1 character, maximum 5000 |
| `note_id` | Valid UUID |

For PATCH requests, `title` and `content` are optional, but at least one field must be supplied.

## Note Data Model

```ts
type Note = {
  title: string;
  content: string;
  created_at: Date;
  updated_at: Date;
};
```

Each note is stored in an in-memory JavaScript `Map`, using its UUID as the key.

## HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 204 | Resource deleted, no response body |
| 400 | Invalid request |
| 404 | Resource not found |
| 500 | Internal server error |

## Testing

Automated tests cover:

- Note creation and input validation.
- Retrieving all notes.
- Retrieving notes by UUID.
- Invalid and nonexistent note IDs.
- Partial updates and preservation of existing fields.
- Empty PATCH requests.
- Deleting existing and already-deleted notes.

Run the complete test suite:

```bash
npm test
```

## Current Limitations

- Notes are stored in memory and are lost when the server restarts.
- No database persistence.
- No authentication or authorization.
- No pagination or filtering.
- No rate limiting.
- Duplicate request handling is not implemented.

These are potential areas for future improvements.

## Learning Objectives

This project focuses on understanding:

1. REST API design and HTTP methods.
2. Express request and response handling.
3. TypeScript type inference with Zod.
4. Request validation and error handling.
5. In-memory data management using JavaScript Map.
6. UUID generation using Node.js Crypto.
7. Partial updates and data integrity.
8. API testing with Vitest and Supertest.

---

**30-Day Backend + AI Engineering Challenge | Day 01**

*Build. Test. Understand. Ship.*