import Router from 'koa-router';
import { query } from '../db/index.js';

const router = new Router({ prefix: '/api/events/:eventId/progresses' });

router.get('/', async (ctx) => {
  const { eventId } = ctx.params;
  const eventCheck = await query('SELECT id FROM events WHERE id = $1', [eventId]);
  if (!eventCheck.rows.length) {
    ctx.status = 404;
    ctx.body = { error: '事件不存在' };
    return;
  }
  const result = await query(
    `SELECT * FROM progresses WHERE event_id = $1 ORDER BY created_at DESC`,
    [eventId]
  );
  ctx.body = result.rows;
});

router.post('/', async (ctx) => {
  const { eventId } = ctx.params;
  const { content } = ctx.request.body;
  if (!content) {
    ctx.status = 400;
    ctx.body = { error: '内容为必填项' };
    return;
  }
  const eventCheck = await query('SELECT id FROM events WHERE id = $1', [eventId]);
  if (!eventCheck.rows.length) {
    ctx.status = 404;
    ctx.body = { error: '事件不存在' };
    return;
  }
  const result = await query(
    `INSERT INTO progresses (event_id, content) VALUES ($1, $2) RETURNING *`,
    [eventId, content]
  );
  await query('UPDATE events SET updated_at = NOW() WHERE id = $1', [eventId]);
  ctx.status = 201;
  ctx.body = result.rows[0];
});

export default router;
