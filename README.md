# ACE TM Operations System

Internal operations system for ACE TM with Android app (primary) and responsive web app (for iPhone via Safari PWA-style).

## Tech Stack

- **Frontend Web**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Frontend Mobile**: React Native (Expo) + TypeScript
- **Backend**: Next.js API Route Handlers
- **Database & Auth**: Supabase (PostgreSQL + Auth + Storage)
- **Storage**: Supabase Storage buckets for photos/documents

## Project Structure

```
ace-tm-operations/
├── apps/
│   ├── web/              # Next.js web application
│   └── mobile/           # React Native Expo mobile app
├── packages/
│   └── shared/           # Shared TypeScript types and Zod schemas
└── supabase/
    └── migrations/       # Database migrations and RLS policies
```

## Prerequisites

- Node.js 18+ and npm
- Supabase account (or local Supabase CLI)
- For mobile: Expo CLI and Expo Go app (or Android Studio for Android development)

## Setup Instructions

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install workspace dependencies
npm install --workspaces
```

### 2. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)

2. Get your Supabase credentials:
   - Project URL
   - Anon (public) key
   - Service role key (for admin operations)

3. Apply database migrations:
   - Go to SQL Editor in your Supabase dashboard
   - Run the contents of `supabase/migrations/001_initial_schema.sql`
   - Run the contents of `supabase/migrations/002_rls_policies.sql`

4. Create Storage Bucket:
   - Go to Storage in Supabase dashboard
   - Create a new bucket named `project-photos`
   - Set it as **private** (not public)
   - File size limit: 10MB
   - Allowed MIME types: image/jpeg, image/png, image/webp

5. Add Storage RLS Policies:
   - Go to SQL Editor
   - Run the storage policies from `supabase/README.md`

### 3. Environment Variables

#### Web App (`apps/web/.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

#### Mobile App (`apps/mobile/.env`)

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_API_URL=https://your-web-app-url.vercel.app
```

### 4. Build Shared Package

```bash
npm run build:shared
```

### 5. Run Web App

```bash
# Development
npm run dev:web

# Or from web directory
cd apps/web
npm run dev
```

The web app will be available at `http://localhost:3000`

### 6. Run Mobile App

```bash
# Development
npm run dev:mobile

# Or from mobile directory
cd apps/mobile
npm run dev
```

Then:
- Scan QR code with Expo Go app (iOS/Android)
- Or press `a` for Android emulator
- Or press `i` for iOS simulator

## Initial Setup (First User)

1. **Create Admin User**:
   - Go to Supabase Dashboard > Authentication
   - Create a new user with email/password
   - Note the user ID

2. **Create Admin Profile**:
   - Go to SQL Editor
   - Run:
   ```sql
   INSERT INTO profiles (user_id, full_name, role)
   VALUES ('your_user_id', 'Admin User', 'ADMIN');
   ```

3. **Login**:
   - Use the email/password you created
   - You'll be redirected to the dashboard

## Features

### Admin Features

- **Project Management**:
  - Create/edit projects
  - Assign staff to projects
  - View all projects and analytics

- **Inventory Management**:
  - Create inventory items
  - Adjust stock levels
  - View low stock alerts
  - Track inventory movements

- **Staff Management**:
  - View all staff members
  - Assign staff to projects

### Staff Features

- **Project View**:
  - View assigned projects only
  - Project details and timeline

- **Check In/Out**:
  - GPS-enabled check-in/out
  - Location tracking
  - Optional notes

- **Photo Upload**:
  - Upload photos by category
  - Site photos, measurements, installation, issues

- **Issue Reporting**:
  - Report issues with severity and category
  - Attach photos (optional)

- **Measurements**:
  - Record project measurements
  - Label, value, unit, notes

- **Inventory**:
  - View inventory items
  - Create outbound movements (consumption)

## API Endpoints

### Projects
- `GET /api/projects` - List projects (filtered by role)
- `POST /api/projects` - Create project (admin only)
- `GET /api/projects/[id]` - Get project details
- `PATCH /api/projects/[id]` - Update project (admin only)
- `POST /api/projects/[id]/assign` - Assign staff (admin only)

### Check In/Out
- `POST /api/check-in` - Check in to project
- `POST /api/check-out` - Check out from project

### Photos
- `POST /api/photos/upload` - Upload project photo

### Issues
- `POST /api/issues` - Create issue
- `POST /api/issues/[id]/resolve` - Resolve issue (admin only)

### Measurements
- `POST /api/measurements` - Create measurement

### Inventory
- `GET /api/inventory/items` - List inventory items
- `POST /api/inventory/items` - Create item (admin only)
- `POST /api/inventory/movements` - Create movement

## Mobile App Offline Support

The mobile app includes basic offline queue functionality:
- Check-in/out requests are queued when offline
- Queued requests are automatically processed when connection is restored
- Uses AsyncStorage for local persistence

## Deployment

### Web App (Vercel)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Mobile App

1. Build for production:
   ```bash
   cd apps/mobile
   eas build --platform android
   ```

2. Submit to Google Play Store

## Security Notes

- All API endpoints validate authentication
- Role-based access control (RLS) enforced at database level
- Staff can only access assigned projects
- Admin has full access
- Zod schemas validate all API inputs
- Server-side role checks on every write operation

## Troubleshooting

### Database Connection Issues
- Verify Supabase credentials in `.env` files
- Check that migrations have been applied
- Verify RLS policies are active

### Mobile App Not Connecting
- Ensure `EXPO_PUBLIC_API_URL` points to your deployed web app
- Check network connectivity
- Verify Supabase credentials

### Photo Upload Fails
- Verify storage bucket exists and is named `project-photos`
- Check storage RLS policies are applied
- Verify file size is under 10MB

## Development

### Type Checking

```bash
npm run typecheck
```

### Building

```bash
# Build shared package
npm run build:shared

# Build web app
npm run build:web
```

## License

Internal use only - ACE TM Operations

