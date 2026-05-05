import { Router } from "express";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const createProjectSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(1000).optional().nullable()
});

const memberSchema = z.object({
  userId: z.string().min(1),
  role: z.nativeEnum(Role).default(Role.MEMBER)
});

async function getMembership(projectId: string, userId: string) {
  return prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } }
  });
}

async function canManageProject(projectId: string, userId: string, globalRole: Role) {
  if (globalRole === Role.ADMIN) return true;
  const membership = await getMembership(projectId, userId);
  return membership?.role === Role.ADMIN;
}

router.use(requireAuth);

router.get("/", async (req, res) => {
  const where = req.user!.role === Role.ADMIN
    ? {}
    : { members: { some: { userId: req.user!.id } } };

  const projects = await prisma.project.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      members: { include: { user: { select: { id: true, name: true, email: true, role: true } } } },
      _count: { select: { tasks: true, members: true } }
    }
  });

  res.json({ projects });
});

router.post("/", validate(createProjectSchema), async (req, res) => {
  if (req.user!.role !== Role.ADMIN) {
    return res.status(403).json({ message: "Only admins can create projects" });
  }

  const body = req.body as z.infer<typeof createProjectSchema>;
  const project = await prisma.project.create({
    data: {
      name: body.name,
      description: body.description,
      ownerId: req.user!.id,
      members: { create: { userId: req.user!.id, role: Role.ADMIN } }
    },
    include: { members: true, _count: { select: { tasks: true, members: true } } }
  });

  res.status(201).json({ project });
});

router.get("/:id", async (req, res) => {
  const projectId = req.params.id;
  const allowed = req.user!.role === Role.ADMIN || (await getMembership(projectId, req.user!.id));
  if (!allowed) {
    return res.status(403).json({ message: "Project access denied" });
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true, role: true } } },
        orderBy: { createdAt: "asc" }
      },
      tasks: {
        include: {
          assignee: { select: { id: true, name: true, email: true } },
          createdBy: { select: { id: true, name: true } }
        },
        orderBy: { dueDate: "asc" }
      }
    }
  });

  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }
  res.json({ project });
});

router.post("/:id/members", validate(memberSchema), async (req, res) => {
  const projectId = req.params.id;
  const canManage = await canManageProject(projectId, req.user!.id, req.user!.role);
  if (!canManage) {
    return res.status(403).json({ message: "Only project admins can manage members" });
  }

  const { userId, role } = req.body as z.infer<typeof memberSchema>;
  const member = await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId, userId } },
    update: { role },
    create: { projectId, userId, role },
    include: { user: { select: { id: true, name: true, email: true, role: true } } }
  });

  res.status(201).json({ member });
});

router.delete("/:id/members/:userId", async (req, res) => {
  const projectId = req.params.id;
  const userId = req.params.userId;
  const canManage = await canManageProject(projectId, req.user!.id, req.user!.role);
  if (!canManage) {
    return res.status(403).json({ message: "Only project admins can manage members" });
  }

  await prisma.projectMember.delete({
    where: { projectId_userId: { projectId, userId } }
  });
  res.status(204).send();
});

router.delete("/:id", async (req, res) => {
  const projectId = req.params.id;
  const canManage = await canManageProject(projectId, req.user!.id, req.user!.role);
  if (!canManage) {
    return res.status(403).json({ message: "Only admins can delete projects" });
  }
  await prisma.project.delete({ where: { id: projectId } });
  res.status(204).send();
});

export default router;
