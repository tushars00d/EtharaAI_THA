import { PrismaClient, Role, TaskStatus, Priority } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin@12345", 10);
  const memberPassword = await bcrypt.hash("Member@12345", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Project Admin",
      email: "admin@example.com",
      passwordHash: adminPassword,
      role: Role.ADMIN
    }
  });

  const member = await prisma.user.upsert({
    where: { email: "member@example.com" },
    update: {},
    create: {
      name: "Team Member",
      email: "member@example.com",
      passwordHash: memberPassword,
      role: Role.MEMBER
    }
  });

  const project = await prisma.project.upsert({
    where: { id: "demo-project" },
    update: {},
    create: {
      id: "demo-project",
      name: "Ethara Launch Plan",
      description: "Demo project for the Team Task Manager assignment.",
      ownerId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: Role.ADMIN },
          { userId: member.id, role: Role.MEMBER }
        ]
      }
    }
  });

  const existing = await prisma.task.count({ where: { projectId: project.id } });
  if (existing === 0) {
    await prisma.task.createMany({
      data: [
        {
          title: "Design dashboard cards",
          description: "Create status and overdue metrics.",
          status: TaskStatus.DONE,
          priority: Priority.HIGH,
          dueDate: new Date(Date.now() - 86400000),
          projectId: project.id,
          assigneeId: member.id,
          createdById: admin.id
        },
        {
          title: "Write deployment README",
          description: "Document Railway setup and environment variables.",
          status: TaskStatus.IN_PROGRESS,
          priority: Priority.MEDIUM,
          dueDate: new Date(Date.now() + 3 * 86400000),
          projectId: project.id,
          assigneeId: admin.id,
          createdById: admin.id
        }
      ]
    });
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
