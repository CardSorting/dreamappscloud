# DreamBees Art - AI Art Generation Platform

A modern, responsive AI art generation platform built with Next.js, React, and TypeScript, focused on creating stunning digital artwork.

## Features

- 🎨 **AI Art Generation** with text-to-image capabilities
- 🤖 **AI Model Library** with various Stable Diffusion models, LoRAs, and ControlNets
- 🖼️ **Gallery** to showcase and browse generated artwork
- 🔍 **Search Functionality** for AI models and artwork
- 📊 **Model Rankings** and popularity charts
- 🎨 **Modern UI** with Tailwind CSS and responsive design
- ⚡ **Fast Performance** with Next.js 14 and App Router
- 📱 **Mobile-First** responsive design

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Images**: Next.js Image Optimization

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

### Setup

1. **Install PostgreSQL**:
   - **macOS**: `brew install postgresql`
   - **Ubuntu**: `sudo apt install postgresql postgresql-contrib`
   - **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/)

2. **Create a database**:
   ```bash
   createdb dreambeesart_db
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Set up environment variables**:
   Create a `.env.local` file in the root directory:
   ```bash
   DATABASE_URL="postgresql://username:password@localhost:5432/dreambeesart_db"
   ```
   
   Replace `username` and `password` with your PostgreSQL credentials.

5. **Run database migrations**:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

6. **Seed the database** (optional):
   ```bash
   npm run db:seed
   ```

7. **Run the development server**:
   ```bash
   npm run dev
   ```

8. **Open your browser** and navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── ai-models/         # AI model library pages
│   ├── categories/        # Category pages
│   ├── analytics/         # Analytics and stats
│   └── profile/           # User profile page
├── components/            # Reusable React components
│   ├── Header.tsx         # Navigation header
│   ├── Footer.tsx         # Site footer
│   ├── AIModelCard.tsx    # AI model card component
│   ├── TextToImageGenerator.tsx # Main art generation interface
│   └── HeroSection.tsx    # Homepage hero
├── lib/                   # Utilities and data
│   ├── civitai.ts         # CivitAI API integration
│   └── imageCache.ts      # Image caching utilities
└── public/                # Static assets and cached images
```

## Available Pages

- **Home** (`/`) - Main landing page with art generation interface
- **AI Models** (`/ai-models`) - Browse and discover AI models
- **Categories** (`/categories`) - Browse model categories
- **Analytics** (`/analytics`) - Platform statistics and insights
- **Profile** (`/profile`) - User profile and preferences

## Customization

### Adding New AI Models

The platform integrates with CivitAI to fetch AI models automatically. You can also seed the database with custom models using the seeding scripts:

```bash
npm run db:seed-civitai
```

### Styling

The app uses Tailwind CSS with custom color schemes defined in `tailwind.config.js`. You can customize:

- Primary colors (currently blue theme)
- Secondary colors (gray theme)
- Typography (Inter font)
- Component styles in `app/globals.css`

### Configuring AI Models

AI model categories and types are managed in the database schema. See `db/schema.ts` for the model structure and `scripts/` directory for management utilities.

## Future Enhancements

- [ ] Advanced art generation features
- [ ] User authentication and profiles
- [ ] Art gallery and sharing
- [ ] Model rating and review system
- [ ] Custom model training interface
- [ ] Batch generation capabilities
- [ ] Admin panel for model management
- [ ] API for third-party integrations
- [ ] Progressive Web App (PWA) features

## Deployment

The app is ready to deploy to any platform that supports Next.js:

- **Vercel** (recommended): `vercel deploy`
- **Netlify**: Connect your GitHub repository
- **Railway**: Deploy with one click
- **Docker**: Use the included Dockerfile

## License

This project is open source and available under the [MIT License](LICENSE).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
