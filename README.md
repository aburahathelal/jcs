# Jatiya Chatra Shakti

A Bengali-first organizational platform frontend built with Next.js, React, TypeScript, and Tailwind CSS.

## Run locally

1. Install Node.js 20 or later.
2. Install dependencies with npm ci.
3. Copy .env.example to .env.local and set local development secrets.
4. Start the development server with npm run dev.
5. Open http://localhost:3000.

## Production build

- Build with npm run build.
- Run with npm run start.

## Configuration and data

Environment variables belong in .env.local, which is ignored by Git. .env.example contains placeholders only. Local .data files are ignored and should not be used as a production backup. Configure a managed database, object storage, authentication, backups, and production secrets before deployment.

## Notes

This repository currently contains the web application frontend and local development flows. Review security, data protection, and deployment configuration before production use.
