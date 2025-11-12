# LendAPlate Frontend

A mobile-first food rescue platform built with React and TypeScript.

## Tech Stack

- **React 18** + **TypeScript** - UI framework
- **Vite** - Build tool
- **Wouter** - Routing
- **TanStack Query** - Server state management
- **shadcn/ui** + **Tailwind CSS** - UI components and styling
- **React Hook Form** + **Zod** - Form handling and validation

## Project Structure

```
client/src/
├── components/     # Reusable UI components
├── pages/          # Route pages (Login, Home, Business, Admin, Profile, Claims)
├── context/        # AuthContext for authentication
├── lib/            # API layer (api.js) and utilities
└── index.css       # Design tokens and global styles
```

## User Roles

Three distinct user experiences:

1. **Customer** - Browse and claim food listings
2. **Business** - Create and manage food listings
3. **Admin** - Moderate platform and view analytics

## Key Features

### Authentication
- Login/Register with role-based access
- Demo accounts: `customer_demo`, `business_demo`, `admin_demo` (password: `demo123`)
- Session persistence via localStorage

### Customer Dashboard (Home)
- Browse available food listings
- Claim items with quantity selection
- View claimed items in "Claims" page

### Business Dashboard
- **New Listing Tab**: Create food listings with form validation
- **My Listings Tab**: View and edit existing listings
- **Analytics Tab**: View statistics and impact metrics

### Profile Management
- Edit profile (username, name, email, business name)
- Change password
- Account settings

### Admin Panel
- View all users
- Moderate listings
- Platform statistics

## Mock API Layer

**Location**: `client/src/lib/api.js`

Complete backend simulation using localStorage:
- User authentication
- CRUD operations for listings and claims
- Profile management
- Pre-loaded with demo data

All API functions return promises with realistic delays.

## Design System

**Color Palette** (defined in `index.css`):
- **Primary**: Sage green (#2F6F4E) - Brand color
- **Secondary**: Apricot (#F29F58) - Accents
- **Link**: Teal (#1F6AA5) - Interactive elements
- **Success**: Green - Positive states

**Responsive**: Mobile-first (375px → 768px → 1024px+)

## Common Patterns

### Data Fetching
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['/api/listings'],
})
```

### Mutations
```typescript
const mutation = useMutation({
  mutationFn: (data) => createListing(data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['/api/listings'] })
    toast({ title: 'Success!' })
  }
})
```

### Forms
```typescript
const form = useForm({
  resolver: zodResolver(schema),
  defaultValues: { ... }
})

<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormField control={form.control} name="title" ... />
  </form>
</Form>
```

## Routes

- `/login`, `/register` - Public (redirects to dashboard if authenticated)
- `/` - Customer home (browse listings)
- `/claims` - Customer claims
- `/business` - Business dashboard
- `/admin` - Admin panel
- `/profile` - User profile (all roles)

## Running Locally

### Prerequisites
- **Node.js** v20.11 or higher ([Download](https://nodejs.org))
  - Required for `import.meta.dirname` support in build configuration
- **npm** (comes with Node.js)

Check your installation:
```bash
node --version  # Should be v20.11.0 or higher
npm --version
```

### Installation

1. **Navigate to the project folder**
```bash
cd path/to/lendaplate
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

4. **Open in browser**

The app will be available at: **http://localhost:5000**

### Testing the App

Login with demo accounts:
- **Customer**: `customer_demo` / `demo123`
- **Business**: `business_demo` / `demo123`
- **Admin**: `admin_demo` / `demo123`

### Development Tools

**Hot Reload**: Changes to code update instantly in the browser

**Data Storage**: All data persists in localStorage under `lendaplate_mock_storage`

**Debugging**: 
- **localStorage**: Browser DevTools → Application → Local Storage
- **React DevTools**: Install browser extension to inspect components
- **TanStack Query DevTools**: Built-in (appears in dev mode)

### Troubleshooting

**Port 5000 already in use?**
```bash
# Mac/Linux
lsof -ti:5000 | xargs kill -9

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Dependencies not installing?**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**App not loading?**
- Check console for errors
- Clear browser cache
- Clear localStorage: `localStorage.clear()`
- Restart the dev server

## Backend Integration

To replace mock API with real backend:
1. Update functions in `client/src/lib/api.js`
2. Replace localStorage calls with fetch/axios
3. Add authentication tokens
4. Keep TanStack Query structure unchanged
