\# AuraP2P — Procurement-to-Pay (P2P) Mini ERP



Epicor-aligned \*\*Procurement-to-Pay (P2P) Mini ERP\*\* web application and installable Progressive Web App (PWA) built with \*\*Next.js (App Router)\*\*, \*\*TypeScript\*\*, \*\*Tailwind CSS\*\*, and \*\*Supabase (PostgreSQL)\*\*.



Designed as an Information Systems (ERP specialization) portfolio project demonstrating end-to-end procurement controls, multi-role RBAC, real-time budget checking, and auditability.



\## Core Workflow (Epicor P2P Standard)



`Requisition Entry (Draft / Pending)` → `Approval (Approved / Rejected)` → `Purchase Order (Issued)` → `Receipt Entry (Received)` → `AP Invoice Entry (Invoiced)` → `Payment Entry (Paid \& Budget Deduction)`



\## Key Features



\- \*\*Role-Based Access Control (RBAC):\*\* Distinct views and permissions for `staff`, `manager`, and `finance` (plus demo/role-switching support).

\- \*\*Requisition Entry \& Budget Checking:\*\* Multi-line requisition creation with real-time department budget visibility (`allocated\_budget` vs `used\_budget`).

\- \*\*Approval Engine:\*\* Manager approval/rejection flow with mandatory rejection notes.

\- \*\*PO, Receipt \& AP Invoice Lifecycle:\*\* Convert approved requisitions into POs, record goods receipts, log AP invoices, and confirm payments with department budget updates.

\- \*\*Audit Logs \& Executive Dashboard:\*\* KPI summary cards, budget utilization breakdown, and searchable compliance history.

\- \*\*PWA Ready:\*\* Configured with `public/manifest.json`, `192x192` \& `512x512` icons, and mobile/tablet responsive layouts.



\## Tech Stack



\- \*\*Framework:\*\* Next.js (App Router, TypeScript)

\- \*\*Styling \& Icons:\*\* Tailwind CSS, Lucide React

\- \*\*Database \& Auth:\*\* Supabase (PostgreSQL via `@supabase/ssr`)

\- \*\*Deployment:\*\* Vercel



\## Project Structure



```text

p2p-mini-erp/

├── public/                 # PWA manifest \& icons (icon-192.png, icon-512.png)

├── src/

│   ├── app/

│   │   ├── (auth)/         # Login page

│   │   └── (dashboard)/    # Dashboard, requisitions, purchase-orders, receipts, ap-invoices, etc.

│   ├── components/         # UI primitives, layout shell, P2P lifecycle stepper

│   ├── lib/                # RBAC helpers, Supabase client/server, utils

│   └── types/              # Database TypeScript definitions

└── supabase/

&#x20;   └── schema.sql          # PostgreSQL ENUMs, tables, and seed data

```



\## Local Setup



1\. \*\*Clone \& install dependencies\*\*

&#x20;  ```bash

&#x20;  git clone \[https://github.com/AMAZINGDGM/p2p-mini-erp.git](https://github.com/AMAZINGDGM/p2p-mini-erp.git)

&#x20;  cd p2p-mini-erp

&#x20;  npm install

&#x20;  ```



2\. \*\*Configure environment variables\*\*

&#x20;  Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

&#x20;  ```env

&#x20;  NEXT\_PUBLIC\_SUPABASE\_URL=your-project-url

&#x20;  NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY=your-anon-key

&#x20;  ```



3\. \*\*Apply database schema\*\*

&#x20;  Run `supabase/schema.sql` inside the Supabase SQL Editor.



4\. \*\*Run development server\*\*

&#x20;  ```bash

&#x20;  npm run dev

&#x20;  ```



\## Deployment (Vercel)



1\. Import `AMAZINGDGM/p2p-mini-erp` into Vercel.

2\. Add `NEXT\_PUBLIC\_SUPABASE\_URL` and `NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY` under \*\*Environment Variables\*\*.

3\. Deploy.

