import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email("올바른 이메일을 입력해주세요."),
  password: z.string().min(8, "비밀번호는 8자 이상이어야 합니다."),
  name: z.string().trim().min(1, "이름을 입력해주세요.").max(50),
  department: z.string().trim().max(50).optional().or(z.literal("")),
  position: z.string().trim().max(50).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1, "비밀번호를 입력해주세요."),
});

export const postSchema = z.object({
  type: z.enum(["ANNOUNCEMENT", "FREE"]),
  title: z.string().trim().min(1, "제목을 입력해주세요.").max(200),
  content: z.string().trim().min(1, "내용을 입력해주세요.").max(20000),
  pinned: z.boolean().optional(),
});

export const commentSchema = z.object({
  content: z.string().trim().min(1, "댓글 내용을 입력해주세요.").max(5000),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(50).optional(),
  department: z.string().trim().max(50).optional().or(z.literal("")),
  position: z.string().trim().max(50).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
});
