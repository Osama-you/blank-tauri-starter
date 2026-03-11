use rusqlite::{Connection, Result};

pub fn run_migrations(conn: &Connection) -> Result<()> {
    conn.execute_batch(
        "
        CREATE TABLE IF NOT EXISTS settings (
            key   TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        INSERT OR IGNORE INTO settings (key, value) VALUES ('auto_check_updates', 'true');
        INSERT OR IGNORE INTO settings (key, value) VALUES ('theme', 'auto');
        INSERT OR IGNORE INTO settings (key, value) VALUES ('accent_palette', 'ocean');
        ",
    )?;

    Ok(())
}
