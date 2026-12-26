import mongoose from 'mongoose';
import { today, addDays, DUE_SOON_DAYS } from '../utils/date.js';

export const PRIORITIES = ['Low', 'Medium', 'High'];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    deadline: { type: Date, required: true },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

// Trả về "id" thay cho "_id", kèm trạng thái quá hạn / sắp đến hạn.
taskSchema.set('toJSON', {
  transform(_doc, ret) {
    const start = today();
    const open = !ret.isCompleted;
    ret.id = ret._id.toString();
    delete ret._id;
    ret.isOverdue = open && ret.deadline < start;
    ret.isDueSoon = open && !ret.isOverdue && ret.deadline <= addDays(start, DUE_SOON_DAYS);
    return ret;
  },
});

export default mongoose.model('Task', taskSchema);
