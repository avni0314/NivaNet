# Overview

NivaNet is an environmental gamification platform that transforms invisible digital carbon footprints into living wildlife ecosystems. The application motivates sustainable behavior through emotional connection by allowing users to track their carbon impact, complete eco-missions, and watch their virtual ecosystem evolve based on their environmental choices. Built as a full-stack web application with real-time tracking, mission submissions with photo verification, and tangible impact through NGO partnerships.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite for build tooling
- **UI Library**: Shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with custom design tokens for environmental theming (greens, earth tones)
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for client-side routing (lightweight React router alternative)
- **Animations**: Framer Motion for ecosystem animations and micro-interactions
- **Forms**: React Hook Form with Zod validation for mission submissions

## Backend Architecture
- **Framework**: Express.js with TypeScript for REST API endpoints
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth integration using OpenID Connect with session-based authentication
- **File Handling**: Multer middleware for photo upload processing (mission verification)
- **Session Management**: Express sessions with PostgreSQL session store for persistence

## Database Schema Design
The application uses a relational database structure with the following core entities:
- **Users**: Stores karma points, ecosystem levels, and profile information
- **Missions**: Predefined environmental challenges with categories (transportation, cleanup, energy)
- **Mission Submissions**: User-uploaded photos and descriptions for mission completion
- **Carbon Tracking**: Daily carbon footprint data from user activities
- **Impact Tracking**: Records of real-world environmental impact (trees planted, plastic removed)
- **Community Activity**: Social features and user interactions

## Authentication & Authorization
- **Replit Auth Integration**: Leverages Replit's OpenID Connect provider for seamless authentication
- **Session-based Security**: Uses secure HTTP-only cookies with PostgreSQL session storage
- **Route Protection**: Middleware-based authentication checks for API endpoints
- **User Management**: Automatic user creation and profile synchronization on first login

## File Upload System
- **Image Processing**: Multer-based file upload with type validation (JPEG/PNG only)
- **Size Limits**: 5MB maximum file size for mission photo submissions
- **Verification Flow**: Photo uploads trigger review workflow for karma award approval

## Real-time Features
- **Ecosystem Evolution**: Dynamic UI updates based on karma level changes
- **Progress Tracking**: Live updates of carbon savings and environmental impact
- **Leaderboard System**: Real-time karma rankings across users

## External Dependencies

- **Database**: PostgreSQL via Neon Database for scalable cloud hosting
- **Authentication**: Replit Auth service for user authentication and profile management
- **UI Components**: Radix UI primitives for accessible component foundation
- **Validation**: Zod for runtime type checking and form validation
- **Image Handling**: Multer for file upload processing and validation
- **Styling**: Tailwind CSS for utility-first styling approach
- **Build Tools**: Vite for fast development and optimized production builds
- **Type Safety**: TypeScript across the entire stack for development reliability