# Django Integration Configuration

## Environment Variables

Create a `.env.local` file in your Next.js project root with the following variables:

```env
# Django Backend Configuration
NEXT_PUBLIC_DJANGO_URL=http://localhost:8000
NEXT_PUBLIC_API_TIMEOUT=30000

# NextAuth.js Configuration (keep existing)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Database Configuration (for NextAuth.js - keep existing)
DATABASE_URL=file:./db.sqlite

# OAuth Providers (keep existing if you have them)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

## Configuration Steps

1. **Copy the environment variables** above to your `.env.local` file
2. **Update the Django URL** if your Django server runs on a different port
3. **Restart your Next.js development server** after adding the environment variables

## Testing the Configuration

You can test if the configuration is working by checking the browser console for any API connection errors when accessing the admin panel.
