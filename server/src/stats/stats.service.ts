import { BadRequestException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../storage/database.service';

export interface PopularCity {
  cityId: string;
  views: number;
}

@Injectable()
export class StatsService {
  constructor(private readonly database: DatabaseService) {}

  async record(cityId: string): Promise<PopularCity> {
    const exists = this.database.db.prepare('SELECT 1 FROM governorates WHERE id = ?').get(cityId);
    if (!exists) {
      throw new BadRequestException(`Unknown governorate "${cityId}"`);
    }
    const row = this.database.db
      .prepare(
        `INSERT INTO governorate_views (governorate_id, views) VALUES (?, 1)
         ON CONFLICT (governorate_id) DO UPDATE SET views = views + 1
         RETURNING views`,
      )
      .get(cityId) as { views: number };
    return { cityId, views: row.views };
  }

  async summary(limit: number): Promise<{ total: number; top: PopularCity[] }> {
    const { total } = this.database.db
      .prepare('SELECT COALESCE(SUM(views), 0) AS total FROM governorate_views')
      .get() as { total: number };
    const top = this.database.db
      .prepare(
        `SELECT v.governorate_id AS cityId, v.views
         FROM governorate_views AS v
         JOIN governorates AS g ON g.id = v.governorate_id
         WHERE v.views > 0
         ORDER BY v.views DESC, g.name
         LIMIT ?`,
      )
      .all(limit) as PopularCity[];
    return { total, top };
  }
}
