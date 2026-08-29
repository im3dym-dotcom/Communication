import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/lib/auth";

const AVATAR_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#06b6d4"];

async function upsertUser(data: {
  email: string;
  password: string;
  name: string;
  department: string;
  position: string;
  role: "ADMIN" | "EMPLOYEE";
  bio?: string;
}) {
  const passwordHash = await hashPassword(data.password);
  return prisma.user.upsert({
    where: { email: data.email },
    update: {},
    create: {
      email: data.email,
      passwordHash,
      name: data.name,
      department: data.department,
      position: data.position,
      role: data.role,
      bio: data.bio,
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    },
  });
}

async function main() {
  const admin = await upsertUser({
    email: "admin@company.com",
    password: "admin1234",
    name: "김관리",
    department: "경영지원팀",
    position: "관리자",
    role: "ADMIN",
    bio: "사내 소통 플랫폼 관리자입니다.",
  });

  const dana = await upsertUser({
    email: "dana@company.com",
    password: "employee1234",
    name: "이다나",
    department: "개발팀",
    position: "선임",
    role: "EMPLOYEE",
    bio: "프론트엔드를 좋아합니다.",
  });

  const min = await upsertUser({
    email: "min@company.com",
    password: "employee1234",
    name: "박민준",
    department: "디자인팀",
    position: "매니저",
    role: "EMPLOYEE",
  });

  const existingAnnouncement = await prisma.post.findFirst({ where: { type: "ANNOUNCEMENT" } });
  if (!existingAnnouncement) {
    await prisma.post.create({
      data: {
        type: "ANNOUNCEMENT",
        title: "사내 소통 플랫폼 오픈 안내",
        content:
          "안녕하세요, 사내 소통 플랫폼이 오픈되었습니다.\n공지사항, 자유게시판, 실시간 채팅, 직원 디렉토리를 이용해보세요!",
        pinned: true,
        authorId: admin.id,
      },
    });
    await prisma.post.create({
      data: {
        type: "ANNOUNCEMENT",
        title: "8월 정기 워크숍 일정 안내",
        content: "다음 주 금요일 오후 2시에 정기 워크숍이 진행됩니다. 참석 부탁드립니다.",
        authorId: admin.id,
      },
    });
  }

  const existingFreePost = await prisma.post.findFirst({ where: { type: "FREE" } });
  if (!existingFreePost) {
    const freePost = await prisma.post.create({
      data: {
        type: "FREE",
        title: "점심 메뉴 추천 받아요",
        content: "오늘 점심 뭐 먹을지 고민되네요. 근처 맛집 추천 부탁드려요!",
        authorId: dana.id,
      },
    });
    await prisma.comment.create({
      data: {
        postId: freePost.id,
        authorId: min.id,
        content: "회사 근처 국밥집 추천합니다 :)",
      },
    });
  }

  const existingConversation = await prisma.conversation.findFirst({
    where: { participants: { some: { userId: admin.id } } },
  });
  if (!existingConversation) {
    const conversation = await prisma.conversation.create({
      data: {
        isGroup: false,
        participants: { create: [{ userId: admin.id }, { userId: dana.id }] },
      },
    });
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: admin.id,
        content: "환영합니다! 플랫폼 사용에 궁금한 점 있으면 알려주세요.",
      },
    });
  }

  console.log("Seed complete. Sample accounts (password shown for local dev only):");
  console.log("  admin@company.com / admin1234 (관리자)");
  console.log("  dana@company.com  / employee1234");
  console.log("  min@company.com   / employee1234");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
