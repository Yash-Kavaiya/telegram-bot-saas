# BotForge - AI-Powered Telegram Bot Builder

## Overview
BotForge is a SaaS web application for creating AI-powered Telegram bots. Users connect their Telegram bots, upload documents (PDF/TXT/DOCX/Markdown), and the system uses OpenAI to answer questions based on uploaded content. Includes real-time monitoring of bot activity and usage.

## Current State
- Fully functional: Landing page, authenticated dashboard, bot management, document upload, activity monitoring
- Authentication via Replit Auth
- Telegram bot integration via node-telegram-bot-api (polling mode)
- OpenAI integration via Replit AI Integrations (gpt-5-mini)
- PostgreSQL database with Drizzle ORM
- Object Storage configured

## Project Architecture

### Stack
- **Frontend**: React + Vite + TypeScript, Tailwind CSS, Shadcn/UI, wouter routing, TanStack Query
- **Backend**: Express 5, Drizzle ORM, PostgreSQL
- **Integrations**: Replit Auth, OpenAI, Object Storage, Telegram Bot API

### Key Files
- `shared/schema.ts` - Data models: users, bots, documents, messageLogs
- `server/routes.ts` - API endpoints for all CRUD operations
- `server/storage.ts` - Database storage layer with IStorage interface
- `server/telegram.ts` - Telegram bot management (start/stop/polling/message handling)
- `client/src/App.tsx` - Main app with auth routing and sidebar layout
- `client/src/pages/landing.tsx` - Public landing page
- `client/src/pages/dashboard.tsx` - Dashboard with stats overview
- `client/src/pages/bots.tsx` - Bot management (add/toggle/delete)
- `client/src/pages/documents.tsx` - Document upload with drag-and-drop
- `client/src/pages/activity.tsx` - Message monitoring with search/filter
- `client/src/components/app-sidebar.tsx` - Sidebar navigation
- `client/src/hooks/use-auth.ts` - Authentication hook

### Theme
- Primary color: Telegram blue (#0088CC / HSL 202 100% 40%)
- Dark mode support via ThemeProvider
- Font: Inter

### Database
- `users` - Replit Auth managed users
- `bots` - Telegram bot connections with tokens
- `documents` - Uploaded knowledge base files with extracted text content
- `message_logs` - Telegram conversation logs with response times

### API Endpoints
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET/POST /api/bots` - List/create bots
- `PATCH/DELETE /api/bots/:id` - Update/delete bot
- `GET /api/documents` - List documents
- `POST /api/documents/upload` - Upload document (multipart)
- `DELETE /api/documents/:id` - Delete document
- `GET /api/messages` - List message logs

## Recent Changes
- 2026-02-08: Initial build complete. All pages, API endpoints, Telegram integration, and document processing implemented.
- 2026-02-08: Fixed Express 5 route compatibility (`path-to-regexp` v8 wildcard syntax `*objectPath`)

## User Preferences
- Visual design inspired by Telegram's BotFather interface
- Telegram blue (#0088CC) as primary color
