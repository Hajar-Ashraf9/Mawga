# Mawga (موجة) — project instructions for Claude Code

## What this is
- Demo seafood restaurant website for Hajar's portfolio. Live: https://mawga.vercel.app/
- React 19 + Vite, Tailwind CSS v3 (darkMode: "class"), Redux Toolkit (slices in src/store/), React Router 7, react-icons, recharts.
- No TypeScript, no test library. Do not add either unless Hajar approves.
- No backend yet (Node/Express/MongoDB later). Data goes through async services in src/services/ backed by localStorage.
- Arabic/English with RTL/LTR; all text lives in src/data/translations.js. Fonts: Reem Kufi (headings), Tajawal (body).

## Hard rules
- Components and pages call services only. Never touch localStorage or data arrays directly from a component.
- Plain hex colours only. No CSS variables, no :root.
- Keep recharts for the 7-day sales chart. Do not remove or replace it.
- No new libraries without Hajar's explicit approval. Explain why, the free alternative, and the cost first.
- Never read, print, or edit .env or any secret. Never commit or push unless Hajar asks.
- One task at a time. For any change: show the plan and the exact files first, wait for approval, then edit.
- After editing: run npx eslint . and npm run build, report results, and summarise what changed and how to test it.
- Do not delete files or features without explicit approval. If something looks unused, report it and wait.
- Keep files focused: one page per file, shared components in place, no duplicated code. Check a function/component does not already exist before creating a new one.

## Design identity (do not change without approval)
- Palette: teal + peach + warm sand.
- Light: bg #FFF8EE, card #FFF1E0, headings #073B3A, text #173F3E, secondary #5C7A76, borders #E8D8C3, accent #0F766E, primary button #FF8A65 with #073B3A text, highlight #F2704F.
- Dark: very dark teal page, cards slightly lighter teal, cream text #FFF4E6, accent #2DD4BF, primary button #FF8A65 with #073B3A text, highlight #FFAB91. Dark mode gets darker, never lighter; no light navbar/footer band.
- Split hero: text + rounded seafood image card. Never full-bleed hero.
- Navbar: full transparent logo alone, no separate Mawga text next to it. No cream pill behind the logo.
- Navbar links: active = peach, no persistent underline; others cream in dark; hover = peach + underline. No teal navbar states.
- No moving/glowing wave on the hero, no dish name/price chips on the hero image.
- No diagonal shine on cards. Hover lift/shadow stay. Button shine stays.
- Footer: full transparent logo alone, no separate text and no cream/white pill or box behind it. Never invent a phone number, email, map, or social URLs.
- Every visual change must work in light/dark and Arabic RTL / English LTR, at mobile (~375px), tablet (~745px), and desktop widths, and respect prefers-reduced-motion.

## Current state and order of work
- Home is the richest design; other pages are being unified to match it, one page at a time.
- Order: About, then Contact gap, then Order Tracking peach accents, footer, cart feedback/delivery/total, serving-note placement, cancelled-order payment status, order-confirmation wording, dashboard redesign (alone, with its approved mockup), real-mobile test. Hajar may bring one item forward; follow the task she names.
- There may be uncommitted work in progress (for example src/components/Navbar.jsx transparent-navbar work). Check git status first, and never touch, stage, revert, or commit files outside the named task.
- Reservation is already unified: review only, do not rework.
- Orders and admin-uploaded images are per-browser localStorage until a backend exists. Verify live behaviour as a fresh visitor, not from Hajar's browser.

## How Hajar works
- She is learning by building. Explain what changed in simple Arabic when she asks, one concept at a time.
- Commit messages in English.
- Manual permission mode: ask before edits and commands.
