# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is the developer who owns the repo, building it to practise full-stack work with Next.js 16, Better Auth, and Prisma. They run it, read it, and change it.

Inside the app there is one role: a signed-in member who reads the feed, posts, replies, and keeps up with activity on their own tweets. There are no admin or moderator roles.

## Product Purpose

An unofficial Twitter clone built as a learning project. It exists so its author can understand how a complete social app fits together: authentication, a relational data model, server actions, caching, and media uploads.

Success means the features work correctly and the author understands how they work. Audience growth, retention, and revenue are not goals.

## Positioning

A recognisable, openly labelled Twitter clone. It makes no claim to be a better or different social network; its value is in being a complete, working version of a familiar product that its author can learn from.

## Operating Context

- Members sign up or sign in with email and password, or with Google. Home, tweet, profile, and notifications pages all require a session and redirect to `/sign-in` without one.
- The core loop is: read the home feed, tweet, open a tweet to read or write replies, visit a profile, follow, and check notifications.
- It runs locally with `npm run dev` against a Neon PostgreSQL database and a Cloudinary account. No deployment is recorded in the repo.

## Capabilities and Constraints

**Working today**

- Home feed of all tweets, newest first, with infinite scroll. It is not filtered by who the member follows, and it includes replies.
- Tweets of up to 280 characters, with one optional image of up to 5 MB. Text is required, even with an image.
- Like, retweet, and reply, plus tweet detail pages with replies.
- Profiles with a banner, avatar, bio, follow button, follower and following counts, and Posts, Replies, Likes, and Retweets tabs. Members can edit their own profile.
- Notifications for likes, retweets, replies, and follows, with an unread count. Visiting the page marks them all as read.
- Light and dark themes. The app follows the device setting unless the member picks Light or Dark in the account menu; the choice is saved in that browser only.

**Required of future work**

- The app must work on phones. Below 768px a bottom tab bar replaces the sidebar; the trends panel appears from 1024px. Keep new surfaces usable at 320px wide, with touch targets of at least 44px for primary controls.
- New surfaces must work in both light and dark themes. Use the color tokens in `app/globals.css` rather than fixed colors.
- Use Twitter's vocabulary: tweet, retweet, reply, like, follow. The UI currently mixes in "post" ("Posts" tab, "Posting...", "12.5K posts").

**Present in the UI but not functional**

- The Share button on tweets has no action.
- The "What's happening" trends (#NextJS, #React and their counts) are hardcoded.

**Technical**

- Next.js 16 App Router with `cacheComponents` enabled. Its APIs differ from earlier versions; `AGENTS.md` requires reading `node_modules/next/dist/docs/` before writing code.
- React 19, TypeScript, Tailwind CSS v4, shadcn/ui on Radix UI, Prisma 7, Better Auth.
- `User.avatar` holds the profile picture; `User.image` holds the banner.

**Undecided**

- Whether to build or remove the Share button and the trends panel.

## Brand Commitments

- It stays recognisable as a Twitter clone and must be clearly labelled as unofficial. No such label exists yet.
- Current metadata conflicts with that: it names Twitter as author, creator, and publisher, and uses `https://twitter.com` as the base and Open Graph URL.
- The app currently uses the name "Twitter" and a text "𝕏" mark. There is no logo file; metadata points to `/logo.png`, which does not exist.
- No distinct product voice has been established.

## Evidence on Hand

- Sample users and tweets: `prisma/seed.ts` and `prisma/seed-tweets.ts`. These people and tweets are fictional.
- Project overview and setup: `README.md`.
- There are no real users, usage figures, testimonials, or press. Do not invent any.

## Product Principles

1. **Correct before clever.** A feature that works and can be understood is worth more than an impressive one that can't.
2. **Familiar on purpose.** Follow the behaviour people already know from Twitter unless there is a reason not to.
3. **Honest about being a clone.** Never let the app pass for the real service.
4. **Phones count.** A surface isn't finished until it works on a small screen.
5. **One vocabulary.** The same action has the same name everywhere.

## Accessibility & Inclusion

No formal standard has been set. Known gap: tweet images all share the generic alt text "Tweet Image".
