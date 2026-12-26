AuraP2P — Procurement-to-Pay (P2P) Mini ERP
Epicor-aligned Procurement-to-Pay (P2P) Mini ERP web application and installable Progressive Web App (PWA) built with Next.js (App Router), TypeScript, Tailwind CSS, and Supabase (PostgreSQL).

Designed as an Information Systems (ERP specialization) portfolio project demonstrating end-to-end procurement controls, multi-role RBAC, real-time budget checking, and auditability.

Live Demo: https://p2p-mini-erp.vercel.app

Repository: https://github.com/AMAZINGDGM/p2p-mini-erp

Core Workflow (Epicor P2P Standard)
Requisition Entry (Draft / Pending) -> Approval (Approved / Rejected) -> Purchase Order (Issued) -> Receipt Entry (Received) -> AP Invoice Entry (Invoiced) -> Payment Entry (Paid & Budget Deduction)

Key Features
Role-Based Access Control (RBAC): Distinct views and permissions for staff, manager, and finance, synced with Supabase Auth (profiles.role) alongside an explicit preview demo mode.

Requisition Entry & Budget Checking: Multi-line requisition creation with real-time department budget visibility (allocated_budget vs used_budget).

Approval Engine: Manager approval/rejection flow with mandatory rejection notes.

PO, Receipt & AP Invoice Lifecycle: Convert approved requisitions into POs, record goods receipts, log AP invoices, and confirm payments with department budget updates.

Audit Logs & Executive Dashboard: KPI summary cards, budget utilization breakdown, and searchable compliance history.

PWA Ready: Configured with public/manifest.json, 192x192 & 512x512 icons, and mobile/tablet responsive layouts.

Tech Stack
Framework: Next.js (App Router, TypeScript)

Styling & Icons: Tailwind CSS, Lucide React

Database & Auth: Supabase (PostgreSQL, Auth, RLS via @supabase/ssr)

Deployment: Vercel

Project Structure
public/ — PWA manifest and icons (icon-192.png, icon-512.png)

src/app/(auth)/ — Login page

src/app/(dashboard)/ — Dashboard, requisitions, purchase-orders, receipts, ap-invoices, and related modules

src/components/ — UI primitives, layout shell, AuthContext, and P2P lifecycle stepper

src/lib/ — RBAC helpers, Supabase client/server utilities, and shared helpers

src/types/ — Database TypeScript definitions

supabase/schema.sql — PostgreSQL ENUMs, tables, and seed data

Local Setup
Clone and install dependencies:
git clone [https://github.com/AMAZINGDGM/p2p-mini-erp.git](https://github.com/AMAZINGDGM/p2p-mini-erp.git) && cd p2p-mini-erp && npm install

Configure environment variables by copying .env.example to .env.local and setting NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.

Run supabase/schema.sql in the Supabase SQL Editor, create test users in Supabase Auth (staff, manager, finance), and verify their role in public.profiles.

Start the development server with npm run dev.

Deployment (Vercel)
Import AMAZINGDGM/p2p-mini-erp into Vercel.

Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY as Config variables (never service_role).

Deploy, and redeploy with cleared cache whenever NEXT_PUBLIC_* values change.

Security & Portfolio Notes
Portfolio MVP focused on P2P workflows, RBAC, and session synchronization.

Before production use with real funds, enforce strict per-table, per-action RLS policies and server-side validation on all mutations.
