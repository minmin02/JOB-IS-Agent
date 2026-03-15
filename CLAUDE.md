# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run lint     # ESLint check
npm run start    # Start production server
```

## Architecture

**Stack**: Next.js 15 (App Router) · TypeScript · Tailwind CSS

### Route Structure

| Route | File | Description |
|-------|------|-------------|
| `/` | `src/app/page.tsx` | Landing page — hero, stats, features, how-it-works |
| `/roadmap` | `src/app/roadmap/page.tsx` | Career roadmap generator (form + results) |
| `/login` | `src/app/login/page.tsx` | Login with email/social (Google, Kakao) |
| `/signup` | `src/app/signup/page.tsx` | Registration with grade selection + password strength |
| `/mypage` | `src/app/mypage/page.tsx` | Profile edit (avatar mock upload) + password change |

### Shared Components

- `src/components/Navigation.tsx` — Sticky top nav, active link highlight, mobile hamburger menu
- `src/components/Footer.tsx` — Footer with nav links and legal links
- `src/app/layout.tsx` — Root layout wrapping all pages with `<Navigation>` + `<Footer>`

### Key Design Decisions

**Roadmap generation logic** (`src/app/roadmap/page.tsx`):
- Grade classification: `college_1_2` → "저학년 (junior)", `college_3_4` / `graduate` → "고학년 (senior)"
- `getGradeType()` maps `EducationLevel` enum → `"junior" | "senior" | null`
- `generateRoadmap()` returns 4-phase timeline items tailored to grade type and career input
- Results render as a vertical timeline with colored phase cards

**Styling conventions**: Blue/white color palette throughout. Primary blue is Tailwind `blue-600`. Card style: `rounded-2xl shadow-sm border border-gray-100`. Form inputs: `rounded-xl border-gray-200` with `focus:ring-2 focus:ring-blue-500`.

**All pages are client components** (`"use client"`) except `layout.tsx` and `page.tsx` (server components).

**Social login buttons** use brand colors: Google = white border button with SVG logo, Kakao = `#FEE500` background with `#3C1E1E` text.

**Password validation** (`validatePassword()`): 8+ chars, must include letter and digit. Strength meter scores up to 5 levels across both signup and mypage password change forms.
