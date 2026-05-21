# Apex Finance Analytics Dashboard

Advanced fintech-style analytics dashboard built with:

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Recharts
- Framer Motion

## Local Development

1. Install dependencies:

```bash
npm ci
```

2. Create environment file:

```bash
cp .env.example .env.local
```

3. Start development server:

```bash
npm run dev
```

4. Build for production locally:

```bash
npm run build
```

## Vercel Deployment

This project is ready for Vercel deployment with these files:

- `vercel.json`: framework and build configuration + basic security headers
- `.vercelignore`: excludes local/dev artifacts from upload
- `.env.example`: deployment env template

### Option A: Deploy from Git (Recommended)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in Vercel.
3. In Vercel Project Settings, add environment variables from `.env.example`.
4. Deploy.

### Option B: Deploy with Vercel CLI

1. Install CLI:

```bash
npm i -g vercel
```

2. Login:

```bash
vercel login
```

3. Deploy preview:

```bash
vercel
```

4. Deploy production:

```bash
vercel --prod
```

## Verification Checklist

- Build succeeds: `npm run build`
- Routes work: `/`, `/transactions`, `/portfolio`, `/assistant`, etc.
- Theme contrast is readable in light and dark modes
- Export actions (CSV/JSON) work in deployed environment
