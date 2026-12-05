# Program Assurance (Rust)

The v2 screens served by a Rust server (axum) over a SQLite database.

```sh
./run.sh            # builds the screens, then serves http://127.0.0.1:4000
PORT=4100 ./run.sh  # another port
```

Needs Rust (`rustup`) and `python3` (for the screens' build). The database is `data/program-assurance.db`; delete it, or POST `/api/reset`, to start again.

## What is in the database today (slice 1)

- `state`: everything the screens change (owners, filters, decisions, edits), one row a top-level key, sent with the page so the first paint reads the database.
- `changes`: a log of every change, newest first at `GET /api/changes`.

The records the screens start from (programs, controls, requirements, evidence) are still seeded in the screens' own code. They move into tables of their own next, one page at a time.

## API

| Route | Does |
| --- | --- |
| `GET /` | the app, with the saved state in it |
| `GET /api/state` | the saved state |
| `PUT /api/state/{key}?path=a.b.c` | saves one top-level key, logs the path |
| `GET /api/changes` | the last 200 changes |
| `POST /api/reset` | forgets every saved change |
