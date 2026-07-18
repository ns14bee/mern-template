import type { Request, Response } from 'express';
import type { HydratedDocument } from 'mongoose';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { Task, type ITask } from '../models/Task';
import type { CreateTaskInput, UpdateTaskInput } from '../validations/task.validation';

function toPublicTask(task: HydratedDocument<ITask>) {
  return {
    id: task.id,
    title: task.title,
    description: task.description ?? '',
    status: task.status,
    priority: task.priority,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const tasks = await Task.find({ owner: req.user!.id }).sort({ createdAt: -1 });
  res.json({ tasks: tasks.map(toPublicTask) });
});

export const getTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await Task.findOne({ _id: req.params.id, owner: req.user!.id });
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  res.json({ task: toPublicTask(task) });
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateTaskInput;
  const task = await Task.create({ ...body, owner: req.user!.id });
  res.status(201).json({ task: toPublicTask(task) });
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as UpdateTaskInput;
  const task = await Task.findOneAndUpdate({ _id: req.params.id, owner: req.user!.id }, body, {
    new: true,
    runValidators: true,
  });
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  res.json({ task: toPublicTask(task) });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user!.id });
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  res.status(204).send();
});
