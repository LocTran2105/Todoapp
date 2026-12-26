import { Router } from 'express';
import * as tasks from '../controllers/taskController.js';

const router = Router();

router.param('id', tasks.checkId);

router.get('/', tasks.listTasks);
router.get('/stats', tasks.getStats); // phải đặt trước '/:id'
router.get('/:id', tasks.getTask);
router.post('/', tasks.createTask);
router.put('/:id', tasks.updateTask);
router.patch('/:id/status', tasks.setStatus);
router.delete('/:id', tasks.deleteTask);

export default router;
