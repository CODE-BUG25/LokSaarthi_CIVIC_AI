# CivicAI Research Platform

## Overview

A full-stack research platform showcasing two AI systems for India's civic challenges:
- **NagarVaani** — LLM-powered multilingual grievance resolution (12 Indian languages)
- **AquaSentinel** — Groundwater depletion early warning system using InSAR + ML

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/civic-ai-platform)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Routing**: Wouter

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Architecture

### Frontend (artifacts/civic-ai-platform)
Pages:
- `/` — Platform home with dual system overview and stats
- `/nagarvaani` — NagarVaani dashboard: stats, language distribution, live demo pipeline
- `/nagarvaani/grievances` — Grievances management table
- `/aquasentinel` — AquaSentinel dashboard: city risk, InSAR timeseries, ward list
- `/aquasentinel/wards/:id` — Ward detail with predictions and intervention recommendations
- `/research` — Research overview with methodology, architectures, evaluation metrics

### Backend (artifacts/api-server/src/routes)
- `grievances.ts` — CRUD, NagarVaani pipeline processing, stats endpoints
- `groundwater.ts` — Wards, readings, predictions, InSAR timeseries, city risk
- `platform.ts` — Overall platform stats

### Database Tables (lib/db/src/schema)
- `grievances` — Citizen complaints with multilingual fields, classification, formal complaint
- `wards` — Monitored groundwater wards across 3 cities (Meerut, Nashik, Ludhiana)
- `groundwater_readings` — Historical readings 2016-2024 (324 data points)
- `groundwater_predictions` — ML predictions 2025-2026 with confidence bands (72 records)

## Seed Data
- 12 grievances in 11 Indian languages (Hindi, Bengali, Telugu, Marathi, Tamil, Gujarati, Kannada, Malayalam, Odia, Punjabi, Assamese, Bhojpuri)
- 9 wards across Meerut (UP), Nashik (Maharashtra), Ludhiana (Punjab)
- Historical groundwater readings from 2016-2024
- ML predictions for 2025-2026

## API Endpoints
All prefixed with `/api`:
- GET/POST `/grievances` — list/create
- GET/PATCH `/grievances/:id` — get/update
- POST `/grievances/process` — NagarVaani pipeline
- GET `/grievances/stats/summary`, `/stats/language-breakdown`, `/stats/department-breakdown`
- GET `/groundwater/wards`, `/groundwater/wards/:id`
- GET `/groundwater/readings`, `/groundwater/predictions`
- GET `/groundwater/stats/city-risk`, `/groundwater/stats/insar-timeseries`
- GET `/stats/platform`
