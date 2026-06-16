import Router from 'koa-router';
import { query } from '../db/index.js';

const router = new Router({ prefix: '/api/events' });

router.get('/', async (ctx) => {
  const {
    page = 1,
    pageSize = 20,
    keyword = '',
    platform = '',
    status = '',
    sort = 'updated_at',
    order = 'DESC',
  } = ctx.query;

  const offset = (page - 1) * pageSize;
  const conditions = [];
  const params = [];

  if (keyword) {
    params.push(`%${keyword}%`);
    conditions.push(`(e.title ILIKE $${params.length} OR e.content ILIKE $${params.length})`);
  }
  if (platform) {
    params.push(platform);
    conditions.push(`e.platform = $${params.length}`);
  }
  if (status) {
    params.push(status);
    conditions.push(`e.status = $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const allowedSorts = ['created_at', 'updated_at', 'title'];
  const sortField = allowedSorts.includes(sort) ? sort : 'updated_at';
  const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const countResult = await query(
    `SELECT COUNT(*) FROM events e ${where}`,
    params
  );

  params.push(pageSize);
  params.push(offset);
  const result = await query(
    `SELECT e.* FROM events e
     ${where}
     ORDER BY e.${sortField} ${sortOrder}
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  ctx.body = {
    list: result.rows,
    total: parseInt(countResult.rows[0].count),
    page: parseInt(page),
    pageSize: parseInt(pageSize),
  };
});

router.post('/', async (ctx) => {
  const { title, content, platform, status } = ctx.request.body;
  if (!title || !platform) {
    ctx.status = 400;
    ctx.body = { error: '标题和平台为必填项' };
    return;
  }
  const result = await query(
    `INSERT INTO events (title, content, platform, status)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [title, content || '', platform, status || '待跟踪']
  );
  ctx.status = 201;
  ctx.body = result.rows[0];
});

router.put('/:id', async (ctx) => {
  const { id } = ctx.params;
  const { title, content, platform, status } = ctx.request.body;
  const result = await query(
    `UPDATE events
     SET title = COALESCE($1, title),
         content = COALESCE($2, content),
         platform = COALESCE($3, platform),
         status = COALESCE($4, status),
         updated_at = NOW()
     WHERE id = $5 RETURNING *`,
    [title, content, platform, status, id]
  );
  if (!result.rows.length) {
    ctx.status = 404;
    ctx.body = { error: '事件不存在' };
    return;
  }
  ctx.body = result.rows[0];
});

router.delete('/:id', async (ctx) => {
  const { id } = ctx.params;
  const result = await query('DELETE FROM events WHERE id = $1 RETURNING id', [id]);
  if (!result.rows.length) {
    ctx.status = 404;
    ctx.body = { error: '事件不存在' };
    return;
  }
  ctx.body = { success: true };
});

router.patch('/:id/status', async (ctx) => {
  const { id } = ctx.params;
  const { status } = ctx.request.body;
  if (!status) {
    ctx.status = 400;
    ctx.body = { error: '状态为必填项' };
    return;
  }
  const result = await query(
    `UPDATE events SET status = $1, updated_at = NOW()
     WHERE id = $2 RETURNING *`,
    [status, id]
  );
  if (!result.rows.length) {
    ctx.status = 404;
    ctx.body = { error: '事件不存在' };
    return;
  }
  ctx.body = result.rows[0];
});

export default router;
