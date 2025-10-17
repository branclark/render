# Health & Fitness Q&A Platform

## Overview

This is a full-stack web application that provides AI-powered answers to health and fitness questions. The system uses a RAG (Retrieval-Augmented Generation) architecture that searches through a database of research articles, retrieves relevant sources, and generates comprehensive answers using OpenAI's GPT-4o model. Users can ask questions, view their question history, filter by topics, and browse the source articles that power the system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching
- Radix UI components with Tailwind CSS for accessible, customizable UI
- React Hook Form with Zod for form validation

**Design Decisions:**
- **Component-based UI**: Modular design using shadcn/ui component library built on Radix UI primitives for consistency and accessibility
- **Client-side routing**: Wouter provides minimal routing for SPA navigation between home and articles pages
- **State management**: TanStack Query handles all server state with automatic caching, background refetching disabled for stable data
- **Form handling**: React Hook Form with Zod schema validation ensures type-safe form submissions with proper error handling
- **Error boundaries**: React error boundaries catch and display runtime errors gracefully
- **Responsive design**: Mobile-first approach using Tailwind CSS breakpoints

### Backend Architecture

**Technology Stack:**
- Express.js server with TypeScript
- Neon PostgreSQL database (serverless)
- Drizzle ORM for type-safe database operations
- Passport.js with local strategy for authentication
- Express session with in-memory storage

**Design Decisions:**
- **RESTful API**: Simple REST endpoints for questions, articles, and authentication
- **Session-based authentication**: Uses Passport.js local strategy with scrypt password hashing
- **Middleware logging**: Custom request/response logging for API monitoring
- **Development vs Production**: Vite dev server in development, static file serving in production
- **Database migrations**: Drizzle Kit manages schema changes with push-based migrations

### Database Schema

**PostgreSQL with Drizzle ORM:**

1. **Users Table**
   - Auto-incrementing integer primary key
   - Unique username with hashed password
   - Created timestamp

2. **Questions Table**
   - References user via foreign key
   - Stores question text and generated answer
   - JSONB fields for sources and topics arrays
   - Created timestamp for history ordering

3. **Articles Table**
   - Title, content, and URL fields
   - JSONB embedding field for vector similarity search (Pinecone integration)
   - Created timestamp

**Rationale**: JSONB fields provide flexibility for storing arrays and objects while maintaining queryability. The schema supports the core RAG workflow: articles store embeddings, questions store retrieved sources and extracted topics.

### External Dependencies

**Vector Database - Pinecone:**
- Stores article embeddings for semantic similarity search
- Uses cosine similarity metric with 1536-dimension vectors (OpenAI embeddings)
- Index name: 'health-fitness'
- Automatic index creation if not exists
- Retry logic with exponential backoff for reliability

**AI Services - OpenAI:**
- **Embeddings**: text-embedding-ada-002 model converts questions/articles to vectors
- **Chat Completion**: GPT-4o model generates answers from retrieved context
- **Structured Output**: JSON response format for consistent answer parsing
- Returns null if insufficient information in sources

**Authentication:**
- Passport.js local strategy for username/password authentication
- Express-session with memorystore for session persistence
- Scrypt for password hashing with random salt generation
- Session-based authentication (no JWT)

**Development Tools:**
- TypeScript for type safety across frontend and backend
- Drizzle-Zod for runtime schema validation from database types
- Vite plugins for theme customization and error overlays
- TSX for running TypeScript server in development

### RAG Workflow

1. **Question Submission**: User submits question → validated with Zod schema (10-500 chars)
2. **Embedding Generation**: OpenAI creates embedding vector from question text
3. **Similarity Search**: Pinecone finds top 5 most similar articles using cosine similarity
4. **Context Building**: Retrieved articles combined into context string
5. **Answer Generation**: GPT-4o generates answer with sources and topics from context
6. **Persistence**: Question, answer, sources, and topics saved to PostgreSQL
7. **Response**: Answer displayed with source citations and topic tags

This architecture separates concerns between vector search (Pinecone) and structured data storage (PostgreSQL), allowing efficient semantic search while maintaining relational data integrity.