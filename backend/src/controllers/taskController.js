import mongoose from 'mongoose';
import Task, { PRIORITIES } from '../models/Task.js';
import { today, parseDay } from '../utils/date.js';

const FILTERS = {
  all: () => ({}),
  completed: () => ({ isCompleted: true }),
  incomplete: () => ({ isCompleted: false }),
  high: () => ({ priority: 'High' }),
  overdue: () => ({ isCompleted: false, deadline: { $lt: today() } }),
};

// Kiểm tra dữ liệu thêm/sửa. partial = true: chỉ kiểm tra các trường được gửi lên.
// Chỉ 4 trường dưới đây được ghi; isCompleted, createdAt... bị bỏ qua.
function readTaskInput(body = {}, { partial = false } = {}) {
  const data = {};
  const errors = {};
  const has = (key) => !partial || body[key] !== undefined;

  if (has('title')) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) errors.title = 'Vui lòng nhập tên công việc';
    else if (title.length > 200) errors.title = 'Tên công việc tối đa 200 ký tự';
    else data.title = title;
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') errors.description = 'Mô tả phải là chuỗi';
    else if (body.description.trim().length > 2000) errors.description = 'Mô tả tối đa 2000 ký tự';
    else data.description = body.description.trim();
  }

  if (has('deadline')) {
    const deadline = parseDay(body.deadline);
    if (!deadline) errors.deadline = 'Ngày hết hạn không hợp lệ (YYYY-MM-DD)';
    else data.deadline = deadline;
  }

  if (has('priority')) {
    if (!PRIORITIES.includes(body.priority)) errors.priority = 'Mức độ ưu tiên phải là Low, Medium hoặc High';
    else data.priority = body.priority;
  }

  return { data, errors };
}

const invalid = (res, errors) => res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors });
const notFound = (res) => res.status(404).json({ message: 'Không tìm thấy công việc' });

export function checkId(req, res, next, id) {
  if (!mongoose.isValidObjectId(id)) return notFound(res);
  next();
}

export async function listTasks(req, res) {
  const name = req.query.filter ?? 'all';
  if (!Object.hasOwn(FILTERS, name)) return invalid(res, { filter: 'Bộ lọc không hợp lệ' });
  const tasks = await Task.find(FILTERS[name]()).sort({ deadline: 1, createdAt: -1 });
  res.json(tasks);
}

export async function getStats(_req, res) {
  const [total, completed, overdue] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments(FILTERS.completed()),
    Task.countDocuments(FILTERS.overdue()),
  ]);
  res.json({ total, completed, incomplete: total - completed, overdue });
}

export async function getTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return notFound(res);
  res.json(task);
}

export async function createTask(req, res) {
  const { data, errors } = readTaskInput(req.body);
  if (Object.keys(errors).length) return invalid(res, errors);
  res.status(201).json(await Task.create(data));
}

export async function updateTask(req, res) {
  const { data, errors } = readTaskInput(req.body, { partial: true });
  if (Object.keys(errors).length) return invalid(res, errors);
  const task = await Task.findByIdAndUpdate(req.params.id, data, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!task) return notFound(res);
  res.json(task);
}

export async function setStatus(req, res) {
  const isCompleted = req.body?.isCompleted;
  if (typeof isCompleted !== 'boolean') return invalid(res, { isCompleted: 'Phải là true hoặc false' });
  const task = await Task.findByIdAndUpdate(req.params.id, { isCompleted }, { returnDocument: 'after' });
  if (!task) return notFound(res);
  res.json(task);
}

export async function deleteTask(req, res) {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return notFound(res);
  res.status(204).end();
}
