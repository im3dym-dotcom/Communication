# 사내 소통 플랫폼 (Employee Communication Platform)

회사 직원들이 공지사항, 자유게시판, 실시간 채팅, 직원 디렉토리로 소통할 수 있는 내부 웹 플랫폼입니다.

## 주요 기능

- **공지사항 게시판** — 관리자가 작성하고 상단 고정할 수 있는 공지, 전 직원 열람 및 댓글
- **자유게시판** — 모든 직원이 자유롭게 글/댓글을 남길 수 있는 게시판
- **실시간 채팅/DM** — Socket.IO 기반 1:1 및 그룹 채팅, 안읽은 메시지 표시
- **직원 디렉토리** — 이름/부서/직급 검색, 프로필 조회, 본인 프로필 수정
- **이메일/비밀번호 인증** — 자체 회원가입/로그인 (JWT 세션 쿠키)

## 기술 스택

- [Next.js 16](https://nextjs.org) (App Router) + TypeScript + Tailwind CSS v4
- [Prisma 7](https://www.prisma.io) + SQLite (better-sqlite3 드라이버 어댑터)
- [Socket.IO](https://socket.io) — Next.js 커스텀 서버(`server.ts`)에 통합
- 자체 구현 인증: `bcryptjs` (비밀번호 해시) + `jose` (JWT 세션)

## 시작하기

### 1. 환경 변수 설정

```bash
cp .env.example .env
```

`.env`의 `AUTH_SECRET`은 프로덕션에서는 반드시 아래 명령으로 직접 생성한 값으로 교체하세요.

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. 의존성 설치

```bash
npm install
```

### 3. 데이터베이스 마이그레이션

```bash
npm run prisma:migrate
```

(선택) 샘플 데이터로 시드하기 — 관리자 1명 + 직원 2명 계정과 예시 게시글/대화가 생성됩니다.

```bash
npm run prisma:seed
```

| 이메일 | 비밀번호 | 역할 |
| --- | --- | --- |
| admin@company.com | admin1234 | 관리자 |
| dana@company.com | employee1234 | 직원 |
| min@company.com | employee1234 | 직원 |

> 참고: 회원가입 시 가장 먼저 가입하는 계정이 자동으로 관리자(ADMIN) 권한을 받습니다.

### 4. 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) 에서 확인할 수 있습니다. Socket.IO 실시간 채팅을 위해 일반 `next dev` 대신 `server.ts` 커스텀 서버(`tsx watch server.ts`)로 실행됩니다.

### 5. 프로덕션 빌드 & 실행

```bash
npm run build
npm run start
```

## 배포 (Railway / Render)

이 앱은 `server.ts` 커스텀 서버(Socket.IO 실시간 채팅)와 SQLite 파일 DB를 사용하므로, 상시 실행되는 Node 프로세스와 영속 디스크(persistent volume)를 지원하는 호스팅이 필요합니다. **Vercel 같은 서버리스 호스팅에는 배포할 수 없습니다** (파일시스템이 읽기 전용/임시라 SQLite 쓰기가 실패하고, 커스텀 소켓 서버도 실행되지 않습니다).

공통적으로 필요한 환경 변수:

| 변수 | 설명 |
| --- | --- |
| `DATABASE_URL` | 영속 볼륨 안의 SQLite 파일 경로, 예: `file:/data/dev.db` |
| `AUTH_SECRET` | `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` 로 생성한 랜덤 문자열 |

Build/Start 명령은 두 플랫폼 모두 아래와 동일하게 사용합니다 (package.json에 이미 정의됨).

- Build: `npm install && npm run build` (`postinstall`에서 `prisma generate` 자동 실행)
- Start: `npm run start` (서버 기동 전 `prisma migrate deploy`로 마이그레이션 자동 적용)

### Railway

1. [railway.app](https://railway.app)에서 GitHub 저장소(`im3dym-dotcom/communication`, `claude/employee-communication-platform-v1h8ij` 브랜치)를 연결해 새 프로젝트를 만듭니다.
2. 서비스에 **Volume**을 추가하고 마운트 경로를 `/data`로 지정합니다.
3. **Variables** 탭에서 `DATABASE_URL=file:/data/dev.db`, `AUTH_SECRET=<생성한 값>`을 추가합니다.
4. Railway가 Nixpacks로 자동 빌드/배포합니다. 배포가 끝나면 **Settings → Networking**에서 퍼블릭 도메인을 생성하면 그 주소로 접속할 수 있습니다.
5. (선택) 샘플 데이터가 필요하면 Railway 대시보드의 서비스 Shell에서 `npm run prisma:seed`를 한 번 실행합니다.

### Render

1. [render.com](https://render.com)에서 **New → Web Service**로 같은 저장소를 연결합니다.
2. Build Command: `npm install && npm run build`, Start Command: `npm run start`로 설정합니다.
3. **Disks**에서 영속 디스크를 추가하고 마운트 경로를 `/data`로 지정합니다.
4. **Environment**에 `DATABASE_URL=file:/data/dev.db`, `AUTH_SECRET=<생성한 값>`을 추가합니다.
5. 배포가 완료되면 Render가 발급하는 `https://<서비스명>.onrender.com` 주소로 접속할 수 있습니다.

## 프로젝트 구조

```
server.ts                  # Next.js + Socket.IO 커스텀 서버
prisma/schema.prisma       # 데이터 모델 (User, Post, Comment, Conversation, Message ...)
prisma/seed.ts             # 샘플 데이터 시드 스크립트
src/proxy.ts               # 인증 라우트 가드 (Next 16의 middleware → proxy)
src/lib/                   # auth, session, prisma client, socket 헬퍼, 검증 스키마
src/app/                   # App Router 페이지 & API 라우트
src/components/            # 공용 UI 컴포넌트 (게시판, 채팅, 네비게이션 등)
```

## 주요 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 (실시간 채팅 포함) |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 프로덕션 서버 실행 |
| `npm run lint` | ESLint 검사 |
| `npm run prisma:migrate` | Prisma 마이그레이션 적용 |
| `npm run prisma:seed` | 샘플 데이터 시드 |
