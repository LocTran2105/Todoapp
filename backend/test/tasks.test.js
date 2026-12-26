import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { today, addDays } from '../src/utils/date.js';

let mongo;
let api;

const day = (offset) => addDays(today(), offset).toISOString().slice(0, 10);
const sample = (extra = {}) => ({
  title: 'Viết báo cáo',
  description: 'Báo cáo tuần',
  deadline: day(10),
  priority: 'Medium',
  ...extra,
});
const create = async (extra) => (await api.post('/api/tasks').send(sample(extra)).expect(201)).body;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('test'));
  api = request(createApp());
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
beforeEach(() => mongoose.connection.db.dropDatabase());

test('thêm công việc và trả về đủ thuộc tính', async () => {
  const task = await create();
  assert.match(task.id, /^[a-f0-9]{24}$/);
  assert.equal(task.title, 'Viết báo cáo');
  assert.equal(task.isCompleted, false);
  assert.ok(task.createdAt);
  assert.equal(task.deadline.slice(0, 10), day(10));
});

test('từ chối dữ liệu không hợp lệ', async () => {
  const res = await api
    .post('/api/tasks')
    .send({ title: '  ', deadline: '2026-02-31', priority: 'Urgent' })
    .expect(400);
  assert.deepEqual(Object.keys(res.body.errors).sort(), ['deadline', 'priority', 'title']);
  await api.post('/api/tasks').set('Content-Type', 'application/json').send('{sai').expect(400);
  await api.post('/api/tasks').expect(400);
});

test('cập nhật nội dung, không cho sửa isCompleted qua PUT', async () => {
  const task = await create();
  const res = await api
    .put(`/api/tasks/${task.id}`)
    .send(sample({ title: 'Tên mới', priority: 'High', isCompleted: true }))
    .expect(200);
  assert.equal(res.body.title, 'Tên mới');
  assert.equal(res.body.priority, 'High');
  assert.equal(res.body.isCompleted, false);
  await api.put(`/api/tasks/${task.id}`).send({ title: '' }).expect(400);
});

test('đánh dấu hoàn thành và bỏ đánh dấu', async () => {
  const task = await create();
  const url = `/api/tasks/${task.id}/status`;
  assert.equal((await api.patch(url).send({ isCompleted: true }).expect(200)).body.isCompleted, true);
  assert.equal((await api.patch(url).send({ isCompleted: false }).expect(200)).body.isCompleted, false);
  await api.patch(url).send({ isCompleted: 'yes' }).expect(400);
});

test('xóa công việc; id sai trả 404', async () => {
  const task = await create();
  await api.delete(`/api/tasks/${task.id}`).expect(204);
  await api.get(`/api/tasks/${task.id}`).expect(404);
  await api.delete(`/api/tasks/${task.id}`).expect(404);
  await api.get('/api/tasks/abc').expect(404);
});

test('lọc và thống kê', async () => {
  await create({ title: 'quá hạn', deadline: day(-1), priority: 'High' });
  await create({ title: 'hôm nay', deadline: day(0) });
  const done = await create({ title: 'đã xong', deadline: day(-5) });
  await api.patch(`/api/tasks/${done.id}/status`).send({ isCompleted: true }).expect(200);

  const titles = async (filter) =>
    (await api.get(`/api/tasks?filter=${filter}`).expect(200)).body.map((t) => t.title).sort();

  assert.equal((await titles('all')).length, 3);
  assert.deepEqual(await titles('completed'), ['đã xong']);
  assert.deepEqual(await titles('incomplete'), ['hôm nay', 'quá hạn']);
  assert.deepEqual(await titles('high'), ['quá hạn']);
  assert.deepEqual(await titles('overdue'), ['quá hạn']);
  await api.get('/api/tasks?filter=constructor').expect(400);

  const stats = (await api.get('/api/tasks/stats').expect(200)).body;
  assert.deepEqual(stats, { total: 3, completed: 1, incomplete: 2, overdue: 1 });
});

test('"hôm nay" tính theo giờ Việt Nam', () => {
  assert.equal(today(new Date('2026-03-01T18:00:00Z')).toISOString().slice(0, 10), '2026-03-02');
});
