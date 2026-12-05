//! Program Assurance: the v2 screens served by a Rust server over a SQLite database.
//!
//! Slice 1: everything the screens change is saved to the database (table `state`), and every
//! change is logged (table `changes`). The page is sent with the saved state already in it, so the
//! screens draw from the database on the first paint.

use std::{
    env, fs,
    net::SocketAddr,
    path::PathBuf,
    sync::{Arc, Mutex},
};

use axum::{
    extract::{Path, Query, State},
    http::{header, StatusCode},
    response::{Html, IntoResponse, Response},
    routing::{get, post, put},
    Json, Router,
};
use rusqlite::{params, Connection};
use serde_json::{json, Map, Value};

struct App {
    db: Mutex<Connection>,
    web: PathBuf,
}
type Shared = Arc<App>;

const SCHEMA: &str = "
create table if not exists state (
  key        text primary key,
  value      text not null,
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create table if not exists changes (
  id    integer primary key autoincrement,
  at    text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  path  text not null,
  value text
);
";

fn internal<E: std::fmt::Display>(e: E) -> (StatusCode, String) {
    (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
}

fn load_state(db: &Connection) -> rusqlite::Result<Map<String, Value>> {
    let mut out = Map::new();
    let mut q = db.prepare("select key, value from state")?;
    let rows = q.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))?;
    for row in rows {
        let (k, v) = row?;
        out.insert(k, serde_json::from_str(&v).unwrap_or(Value::Null));
    }
    Ok(out)
}

/// The page, with the saved state written into it ahead of the screens' own scripts.
async fn index(State(app): State<Shared>) -> Result<Response, (StatusCode, String)> {
    let html = fs::read_to_string(&app.web).map_err(|e| {
        internal(format!("{}: {e}. Run ./run.sh, which builds the screens first.", app.web.display()))
    })?;
    let state = load_state(&app.db.lock().unwrap()).map_err(internal)?;
    // "</" must not end the script early
    let data = Value::Object(state).to_string().replace("</", "<\\/");
    let boot = format!("<script>window.__PA_STATE__={data};</script>");
    let page = match html.find("<head>") {
        Some(i) => format!("{}{}{}", &html[..i + 6], boot, &html[i + 6..]),
        None => format!("<!DOCTYPE html>{boot}{}", html.trim_start_matches("<!DOCTYPE html>")),
    };
    Ok(([(header::CACHE_CONTROL, "no-store")], Html(page)).into_response())
}

async fn get_state(State(app): State<Shared>) -> Result<Json<Value>, (StatusCode, String)> {
    Ok(Json(Value::Object(load_state(&app.db.lock().unwrap()).map_err(internal)?)))
}

#[derive(serde::Deserialize)]
struct PutQuery {
    /// The exact path the screen set (`sys.scope`), for the change log; the row saved is its top-level key.
    path: Option<String>,
}

async fn put_state(
    State(app): State<Shared>,
    Path(key): Path<String>,
    Query(q): Query<PutQuery>,
    Json(value): Json<Value>,
) -> Result<StatusCode, (StatusCode, String)> {
    let db = app.db.lock().unwrap();
    let text = value.to_string();
    db.execute(
        "insert into state (key, value) values (?1, ?2)
         on conflict (key) do update set value = excluded.value, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')",
        params![key, text],
    )
    .map_err(internal)?;
    let path = q.path.unwrap_or_else(|| key.clone());
    // the log keeps what was set at that path, not the whole top-level value
    let mut at = &value;
    for part in path.split('.').skip(1) {
        at = at.get(part).unwrap_or(&Value::Null);
    }
    db.execute("insert into changes (path, value) values (?1, ?2)", params![path, at.to_string()]).map_err(internal)?;
    Ok(StatusCode::NO_CONTENT)
}

async fn changes(State(app): State<Shared>) -> Result<Json<Value>, (StatusCode, String)> {
    let db = app.db.lock().unwrap();
    let mut q = db.prepare("select id, at, path, value from changes order by id desc limit 200").map_err(internal)?;
    let rows = q
        .query_map([], |r| {
            let v: Option<String> = r.get(3)?;
            Ok(json!({ "id": r.get::<_, i64>(0)?, "at": r.get::<_, String>(1)?, "path": r.get::<_, String>(2)?,
                       "value": v.and_then(|s| serde_json::from_str::<Value>(&s).ok()) }))
        })
        .map_err(internal)?
        .collect::<rusqlite::Result<Vec<_>>>()
        .map_err(internal)?;
    Ok(Json(Value::Array(rows)))
}

/// Back to the seeded prototype: forget every saved change (the log keeps a line saying so).
async fn reset(State(app): State<Shared>) -> Result<StatusCode, (StatusCode, String)> {
    let db = app.db.lock().unwrap();
    db.execute("delete from state", []).map_err(internal)?;
    db.execute("insert into changes (path, value) values ('(reset)', null)", []).map_err(internal)?;
    Ok(StatusCode::NO_CONTENT)
}

#[tokio::main]
async fn main() {
    let here = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let web = env::var("PA_WEB").map(PathBuf::from).unwrap_or_else(|_| here.join("web/index.html"));
    let db_path = env::var("PA_DB").map(PathBuf::from).unwrap_or_else(|_| here.join("data/program-assurance.db"));
    if let Some(dir) = db_path.parent() {
        fs::create_dir_all(dir).expect("create the data folder");
    }
    let db = Connection::open(&db_path).expect("open the database");
    db.execute_batch(SCHEMA).expect("create the tables");
    let app = Arc::new(App { db: Mutex::new(db), web });

    let router = Router::new()
        .route("/", get(index))
        .route("/api/state", get(get_state))
        .route("/api/state/{key}", put(put_state))
        .route("/api/changes", get(changes))
        .route("/api/reset", post(reset))
        .with_state(app);

    let port: u16 = env::var("PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(4000);
    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    let listener = tokio::net::TcpListener::bind(addr).await.expect("bind the port");
    println!("Program Assurance on http://{addr}  (database: {})", db_path.display());
    axum::serve(listener, router).await.expect("serve");
}
