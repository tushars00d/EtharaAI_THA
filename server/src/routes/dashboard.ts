import { Router } from "express";
import { Role, TaskStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const taskWhere = req.user!.role === Role.ADMIN
    ? {}
    : {
        OR: [
          { assigneeId: req.user!.id },
          { project: { members: { some: { userId: req.user!.id } } } }
        ]
      };

  const projectWhere = req.user!.role === Role.ADMIN
    ? {}
    : { members: { some: { userId: req.user!.id } } };

  const [projects, tasks, overdue, byStatus, recentTasks] = await Promise.all([
    prisma.project.count({ where: projectWhere }),
    prisma.task.count({ where: taskWhere }),
    prisma.task.count({
      where: {
        ...taskWhere,
        dueDate: { lt: new Date() },
        status: { not: TaskStatus.DONE }
      }
    }),
    prisma.task.groupBy({
      by: ["status"],
      where: taskWhere,
      _count: { status: true }
    }),
    prisma.task.findMany({
      where: taskWhere,
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } }
      },
      orderBy: { updatedAt: "desc" },
      take: 6
    })
  ]);

  res.json({
    stats: { projects, tasks, overdue },
    byStatus: byStatus.map((item) => ({ status: item.status, count: item._count.status })),
    recentTasks
  });
});

export default router;
