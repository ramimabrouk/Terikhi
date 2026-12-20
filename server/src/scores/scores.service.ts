import { BadRequestException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../storage/database.service';

export type PuzzleMode = 'easy' | 'expert';

export interface PuzzleScore {
  name: string;
  mode: PuzzleMode;
  timeMs: number;
  moves: number;
  createdAt: string;
}

@Injectable()
export class ScoresService {
  constructor(private readonly database: DatabaseService) {}

  async top(mode: PuzzleMode, limit: number): Promise<PuzzleScore[]> {
    return this.database.db
      .prepare(
        `SELECT name, mode, time_ms AS timeMs, moves, created_at AS createdAt
         FROM puzzle_scores
         WHERE mode = ?
         ORDER BY time_ms, moves
         LIMIT ?`,
      )
      .all(mode, limit) as PuzzleScore[];
  }

  async add(input: unknown): Promise<PuzzleScore> {
    const score = this.validate(input);
    this.database.db
      .prepare(
        `INSERT INTO puzzle_scores (name, mode, time_ms, moves, created_at)
         VALUES (@name, @mode, @timeMs, @moves, @createdAt)`,
      )
      .run(score);
    return score;
  }

  private validate(input: unknown): PuzzleScore {
    if (typeof input !== 'object' || input === null) {
      throw new BadRequestException('Body must be a JSON object');
    }
    const body = input as Record<string, unknown>;
    const name = typeof body['name'] === 'string' ? body['name'].trim().slice(0, 24) : '';
    const mode = body['mode'];
    const timeMs = Number(body['timeMs']);
    const moves = Number(body['moves']);
    if (mode !== 'easy' && mode !== 'expert') {
      throw new BadRequestException('mode must be "easy" or "expert"');
    }
    // 24 pieces cannot honestly be placed in under 5 s or in fewer than 24 moves.
    if (!Number.isFinite(timeMs) || timeMs < 5000 || timeMs > 24 * 3600 * 1000) {
      throw new BadRequestException('timeMs is out of range');
    }
    if (!Number.isInteger(moves) || moves < 24 || moves > 10000) {
      throw new BadRequestException('moves is out of range');
    }
    return {
      name: name.replace(/[<>]/g, '') || 'Anonyme',
      mode,
      timeMs: Math.round(timeMs),
      moves,
      createdAt: new Date().toISOString(),
    };
  }
}
