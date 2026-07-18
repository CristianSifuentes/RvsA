# Shared Mock API

One `json-server` instance backs **both** Book Tracker apps so behavior is identical.

```bash
npm install
npm start          # serves http://localhost:3001/books
npm run reset      # restore db.json from db.seed.json
```

Endpoints used by both apps:

| Method | URL | Purpose |
|---|---|---|
| GET | `/books?q=<term>` | list + full-text search (debounced in both UIs) |
| POST | `/books` | create |
| PUT | `/books/:id` | update |
| PATCH | `/books/:id` | toggle favorite |
| DELETE | `/books/:id` | delete |

`json-server --watch db.json` mutates `db.json`; that's why the seed lives in `db.seed.json`.
