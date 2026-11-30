# CLAUDE.md - Developer Guidelines

## Architecture Overview
- **Framework**: Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **Database**: Supabase PostgreSQL with RPC Stored Procedures
- **State & Cache**: Hybrid SWR (Local storage fallback + Supabase Cloud Sync)

## Key Conventions
1. **Never perform multiple sequential REST queries for Checkout**. Always use the PostgreSQL function `process_pos_transaction` to guarantee atomicity and save Supabase free-tier quota.
2. **Never store raw base64 images into database rows**. Store public CDN URLs to prevent database storage exhaustion.
3. **Keep Client Bundle Ultra-Lightweight**: Avoid heavy UI libraries; use Lucide icons and Tailwind utility classes.
