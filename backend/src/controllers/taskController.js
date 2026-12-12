import * as taskModel from '../models/taskModel.js';
import { formatZodErrors, parsePositiveInt } from '../utils/validation.js';
import {
  createTaskSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../validators/taskValidators.js';

export function listTasks(req, res, next) {
  try {
    const parsed = taskQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid query parameters',
        errors: formatZodErrors(parsed.error),
      });
    }

    const tasks = taskModel.findAllByUser(req.user.id, parsed.data);
    const summary = taskModel.getSummaryByUser(req.user.id);

    return res.status(200).json({ tasks, summary });
  } catch (err) {
    return next(err);
  }
}

export function getTask(req, res, next) {
  try {
    const taskId = parsePositiveInt(req.params.id);
    if (!taskId) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }

    // Returning 404 for both missing tasks and tasks owned by other users avoids leaking resource IDs
    const task = taskModel.findByIdAndUser(taskId, req.user.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ task });
  } catch (err) {
    return next(err);
  }
}

export function createTask(req, res, next) {
  try {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    const task = taskModel.createTask(req.user.id, parsed.data);
    return res.status(201).json({ task });
  } catch (err) {
    return next(err);
  }
}

export function updateTask(req, res, next) {
  try {
    const taskId = parsePositiveInt(req.params.id);
    if (!taskId) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }

    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: formatZodErrors(parsed.error),
      });
    }

    const task = taskModel.updateTask(taskId, req.user.id, parsed.data);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ task });
  } catch (err) {
    return next(err);
  }
}

export function deleteTask(req, res, next) {
  try {
    const taskId = parsePositiveInt(req.params.id);
    if (!taskId) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }

    const deleted = taskModel.deleteTask(taskId, req.user.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ message: 'Task deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
