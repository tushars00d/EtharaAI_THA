import { Router } from "express";
import { Priority, Role, TaskStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const taskSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(1200).optional().nullable(),
  status: z.nativeEnum(TaskStatus).default(TaskStatus.TODO),
  priority: z.nativeEnum(Priority).default(Priority.MEDIUM),
  dueDate: z.string().datetime(),
  projectId: z.string().min(1),
  assigneeId: z.string().min(1).optional().nullable()
});

const updateTaskSchema = taskSchema.partial().extend({
  status: z.nativeEnum(TaskStatus).optional()
});

async function isProjectAdmin(projectId: string, userId: string, role: Role) {
  if (role === Role.ADMIN) return true;
  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } }
  });
  return membership?.role === Role.ADMIN;
}

async function isProjectMember(projectId: string, userId: string, role: Role) {
  if (role === Role.ADMIN) return true;
  return Boolean(await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } }
  }));
}

router.use(requireAuth);

router.get("/", async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: req.user!.role === Role.ADMIN
      ? {}
      : {
          OR: [
            { assigneeId: req.user!.id },
            { project: { members: { some: { userId: req.user!.id } } } }
          ]
        },
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true, email: true } }
    },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }]
  });
  res.json({ tasks });
});

router.post("/", validate(taskSchema), async (req, res) => {
  const body = req.body as z.infer<typeof taskSchema>;
  const canManage = await isProjectAdmin(body.projectId, req.user!.id, req.user!.role);
  if (!canManage) {
    return res.status(403).json({ message: "Only admins can create project tasks" });
  }

  if (body.assigneeId) {
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: body.projectId, userId: body.assigneeId } }
    });
    if (!member) {
      return res.status(400).json({ message: "Assignee must be a project member" });
    }
  }

  const task = await prisma.task.create({
    data: {
      ...body,
      dueDate: new Date(body.dueDate),
      createdById: req.user!.id
    },
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true, email: true } }
    }
  });
  res.status(201).json({ task });
});

router.put("/:id", validate(updateTaskSchema), async (req, res) => {
  const taskId = req.params.id;
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  const body = req.body as z.infer<typeof updateTaskSchema>;
  const canManage = await isProjectAdmin(task.projectId, req.user!.id, req.user!.role);
  const canUpdateOwnStatus = task.assigneeId === req.user!.id
    && Object.keys(body).every((key) => key === "status");

  if (!canManage && !canUpdateOwnStatus) {
    return res.status(403).json({ message: "You can only update your assigned task status" });
  }

  if (body.projectId && !(await isProjectMember(body.projectId, req.user!.id, req.user!.role))) {
    return res.status(403).json({ message: "Project access denied" });
  }

  if (body.assigneeId) {
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId: body.projectId ?? task.projectId, userId: body.assigneeId } }
    });
    if (!member) {
      return res.status(400).json({ message: "Assignee must be a project member" });
    }
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...body,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined
    },
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true, email: true } }
    }
  });

  res.json({ task: updated });
});

router.delete("/:id", async (req, res) => {
  const taskId = req.params.id;
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  const canManage = await isProjectAdmin(task.projectId, req.user!.id, req.user!.role);
  if (!canManage) {
    return res.status(403).json({ message: "Only admins can delete tasks" });
  }

  await prisma.task.delete({ where: { id: taskId } });
  res.status(204).send();
});

export default router;
