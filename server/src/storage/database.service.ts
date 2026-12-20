import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Database = require('better-sqlite3');
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GOVERNORATES } from './governorates';
import { SCHEMA } from './schema';

/**
 * Relational SQL database (SQLite) stored in a single file:
 * server/data/terikhi.db. The schema is created on startup, so there is
 * no database server to install.
 */
@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly dataDir = process.env.DATA_DIR ?? join(__dirname, '../../data');
  readonly file = join(this.dataDir, 'terikhi.db');
  private connection!: Database.Database;

  onModuleInit(): void {
    mkdirSync(this.dataDir, { recursive: true });
    this.connection = new Database(this.file);
    this.connection.pragma('journal_mode = WAL');
    this.connection.pragma('foreign_keys = ON');
    this.connection.exec(SCHEMA);
    this.seedGovernorates();
    this.importLegacyJson();
    this.logger.log(`SQLite database ready: ${this.file}`);
  }

  onModuleDestroy(): void {
    this.connection?.close();
  }

  /** The open connection, used by the feature services to run SQL. */
  get db(): Database.Database {
    return this.connection;
  }

  private seedGovernorates(): void {
    const insert = this.connection.prepare(
      'INSERT OR IGNORE INTO governorates (id, name, region) VALUES (@id, @name, @region)',
    );
    this.connection.transaction(() => GOVERNORATES.forEach((row) => insert.run(row)))();
  }

  /**
   * One-time import of the JSON files used by earlier versions of the API
   * (views.json, scores.json, contact.json), into tables that are still empty.
   */
  private importLegacyJson(): void {
    const views = this.readLegacy<Record<string, number>>('views');
    if (views && this.isEmpty('governorate_views')) {
      const insert = this.connection.prepare(
        `INSERT INTO governorate_views (governorate_id, views)
         SELECT id, ? FROM governorates WHERE id = ?`,
      );
      this.importRows('views.json', Object.entries(views), ([id, count]) =>
        insert.run(Math.max(0, Math.floor(Number(count) || 0)), id),
      );
    }

    const scores = this.readLegacy<Record<string, unknown>[]>('scores');
    if (Array.isArray(scores) && this.isEmpty('puzzle_scores')) {
      const insert = this.connection.prepare(
        `INSERT INTO puzzle_scores (name, mode, time_ms, moves, created_at)
         VALUES (@name, @mode, @timeMs, @moves, @createdAt)`,
      );
      this.importRows('scores.json', scores, (row) => insert.run(row));
    }

    const messages = this.readLegacy<Record<string, unknown>[]>('contact');
    if (Array.isArray(messages) && this.isEmpty('contact_messages')) {
      const insert = this.connection.prepare(
        `INSERT INTO contact_messages (name, email, message, ip, created_at)
         VALUES (@name, @email, @message, @ip, @createdAt)`,
      );
      this.importRows('contact.json', messages, (row) => insert.run(row));
    }
  }

  private importRows<T>(
    label: string,
    rows: readonly T[],
    insert: (row: T) => Database.RunResult,
  ): void {
    let imported = 0;
    this.connection.transaction(() => {
      for (const row of rows) {
        try {
          imported += insert(row).changes;
        } catch {
          /* skip a row that breaks a constraint */
        }
      }
    })();
    if (imported > 0) this.logger.log(`Imported ${imported} row(s) from ${label}`);
  }

  private readLegacy<T>(name: string): T | null {
    const file = join(this.dataDir, `${name}.json`);
    if (!existsSync(file)) return null;
    try {
      return JSON.parse(readFileSync(file, 'utf8')) as T;
    } catch {
      return null;
    }
  }

  private isEmpty(table: 'governorate_views' | 'puzzle_scores' | 'contact_messages'): boolean {
    return this.connection.prepare(`SELECT 1 FROM ${table} LIMIT 1`).get() === undefined;
  }
}
