# Mara Web Solutions 2.0

A Next.js + TypeScript + Tailwind starter for the Mara Web Solutions agency website.

## Brand asset
The original logo supplied in the conversation is included unchanged at:
`public/branding/mara-logo-original.webp`

Do not redraw, recolour, crop destructively or replace the logo. The site uses it as an image asset.

## Stack
- Next.js App Router / React / TypeScript
- Tailwind CSS
- MySQL + Prisma
- Zod validation
- Lucide-ready design system (simple icon placeholders in the first build)

## Included
- Responsive premium agency homepage
- Albanian, English and Italian locale routes
- Service landing page templates
- Portfolio detail page templates for the four named projects
- Affordable freelance service pricing section
- Lead enquiry form and `/api/leads` endpoint
- Prisma MySQL schema for leads, subscribers, offers, redemptions, projects and blog posts
- Metadata, canonical locale alternates, JSON-LD, robots and sitemap
- Admin dashboard visual placeholder (not yet authenticated)

## Important production gaps
This is a working frontend/backend starter, not a fully production-ready CRM.
Before public launch:
1. Configure MySQL and run migrations.
2. Add server-side rate limiting and spam protection to the lead endpoint.
3. Implement secure admin authentication and authorization before exposing customer records.
4. Implement a real subscriber confirmation/unsubscribe flow.
5. Build admin CRUD for leads, offers, projects and blog posts.
6. Configure email notifications and n8n webhook delivery.
7. Verify all portfolio claims, live URLs, screenshots and customer permissions.
8. Review privacy policy, cookie consent and GDPR requirements.
9. Set up backups, monitoring and error logging.

## Local setup
Requirements: Node.js 20+ and MySQL.

```bash
npm install
cp .env.example .env
```

Set `DATABASE_URL` in `.env`, then:

```bash
npx prisma generate
npx prisma db push
npm run dev
```

Open `http://localhost:3000/en`.

## Hostinger deployment
1. Create a Node.js Web App in Hostinger.
2. Connect the repository or upload the project to GitHub.
3. Set the build command to `npm run build`.
4. Set the start command to `npm run start`.
5. Configure the environment variables from `.env.example` in Hostinger.
6. Configure the MySQL database and run `npx prisma db push` from a suitable deployment/terminal workflow.
7. Test lead submission, email delivery, canonical URLs, sitemap and mobile layout before switching the production domain.

Do not commit `.env` or production credentials.

## Current pricing
The displayed freelance prices are editable launch suggestions, not binding quotes. Review scope and profitability before publishing.
