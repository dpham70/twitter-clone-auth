# Twitter Clone

A full-stack Twitter/X clone built with Next.js (App Router), Better Auth, Prisma, Neon PostgreSQL, and Cloudinary. Users can authenticate with email/password or Google OAuth, post tweets with images, interact through likes, retweets, replies, and follows, manage their profiles, and receive real-time unread notifications.

## Features

- **Authentication**: Email/password sign-up and sign-in plus Google OAuth powered by Better Auth with automatic unique username generation and 7-day cookie-based sessions.
- **Two-Factor Authentication**: Opt in from `/settings/security` with an authenticator app and backup codes. Password sign-in then asks for a second code, which can also be emailed. Google sign-in skips this step.
- **Home Feed & Infinite Scroll**: Paginated tweet feed with infinite scrolling, React Suspense streaming, and a composer supporting text and Cloudinary image uploads.
- **Tweet Interactions**: Like/unlike tweets, retweet/undo retweets, and view tweet detail pages with threaded replies.
- **User Profiles**: Dynamic profile pages (`/profile/[username]`) displaying follower/following counts, follow/unfollow toggle, tabbed views for Posts, Replies, Likes, and Retweets, and a profile editor modal (name, username, bio, avatar, and banner image).
- **Notifications**: Activity feed (`/notifications`) for likes, retweets, replies, and follows with deduplication, a live unread count badge in the sidebar, and automatic mark-all-as-read when visiting the notifications page.
- **Dark Mode**: Follows the system setting by default, with a System / Light / Dark choice in the account menu that is saved per browser.
- **Caching & Revalidation**: Uses Next.js `cacheComponents` (`"use cache"`, `cacheTag`, `cacheLife`, and `updateTag`) for cached feeds, tweet details, profiles, follow status, and notifications.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Server Actions, Cache Components), React 19, TypeScript
- **Authentication**: Better Auth (`better-auth`) with Email/Password and Google OAuth
- **Database & ORM**: PostgreSQL (Neon) with Prisma 7 (`@prisma/client`, `@prisma/adapter-neon`)
- **Two-factor UI**: Better Auth UI (`@better-auth-ui/react`), installed as shadcn components
- **Email**: Resend (`resend`) for emailed sign-in codes
- **Styling & UI**: Tailwind CSS v4, shadcn/ui, Radix UI, Lucide React, React Icons, React Hot Toast
- **Media Storage**: Cloudinary (`next-cloudinary`)
- **Analytics**: Vercel Web Analytics (`@vercel/analytics`)

## Folder Structure

```text
twitter-clone-auth/
├── app/
│   ├── api/auth/[...all]/     # Better Auth API route handler
│   ├── notifications/         # Notifications feed page
│   ├── profile/[username]/    # User profile page
│   ├── settings/security/     # Two-factor settings page
│   ├── sign-in/               # Sign-in page
│   ├── sign-up/               # Sign-up page
│   ├── tweet/[id]/            # Tweet detail and replies page
│   ├── two-factor/            # Second step of password sign-in
│   ├── globals.css            # Global styles and Tailwind theme tokens
│   ├── layout.tsx             # Root layout, fonts, and NotificationProvider
│   ├── loading.tsx            # Global loading UI
│   └── page.tsx               # Home feed page
├── components/
│   ├── auth/                  # Better Auth UI two-factor components and provider
│   ├── notifications/         # Unread badge, context provider, and read observer
│   ├── profile/               # Profile header, tabs, content, and edit modal
│   ├── tweet/                 # Tweet composer, feed, suspense wrapper, and detail view
│   ├── ui/                    # Reusable shadcn/ui primitives (button, dialog, avatar, etc.)
│   ├── main-layout.tsx        # App shell layout with sidebar
│   ├── sidebar.tsx            # Navigation sidebar and user menu
│   └── tweet.tsx              # Tweet card component
├── lib/
│   ├── actions/               # Server Actions (tweets, profile, notifications)
│   ├── auth/                  # Better Auth server config, client helper, and session actions
│   ├── email.ts               # Sends sign-in codes through Resend
│   ├── format-tweet-date.ts   # Relative date formatting helper
│   ├── get-initials.ts        # Avatar fallback initials helper
│   ├── prisma.ts              # Prisma client singleton with Neon adapter
│   └── utils.ts               # Tailwind class-merging utility
├── prisma/
│   ├── migrations/            # Prisma SQL migrations
│   ├── schema.prisma          # Database schema (User, Session, Account, TwoFactor, Tweet, Like, Retweet, Follow, Notification)
│   ├── seed.ts                # User seed script
│   └── seed-tweets.ts         # Tweet seed script
├── next.config.ts             # Next.js configuration (cacheComponents, Cloudinary image domains)
├── prisma.config.ts           # Prisma CLI configuration
└── package.json               # Dependencies and scripts
```

## Getting Started

Use Node 20.19+, 22.12+ or 24+, which Prisma 7 requires.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root with the following variables:

```env
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET="..."
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="..."
# Optional: emailed sign-in codes
RESEND_API_KEY="..."
EMAIL_FROM="Twitter Clone <no-reply@your-domain.com>"
```

`EMAIL_FROM` must use a domain verified in Resend. Without both email variables, the emailed code option is hidden and two-factor still works with an authenticator app and backup codes.

### 3. Set up the database

Generate the Prisma client and run migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

Run `npx prisma migrate deploy` against the production database before deploying a version that adds a migration. Sign-in fails if the two-factor migration is missing.

Optionally seed sample users and tweets:

```bash
npm run db:seed
npm run db:seedtweets
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
