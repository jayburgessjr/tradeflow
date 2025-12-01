# TradeFlow OS

> A production-ready multi-tenant SaaS for home services businesses (HVAC, plumbing, etc.) that automates lead capture, job scheduling, and customer follow-ups.

## 🚀 Features

- **Multi-tenant Architecture**: Isolated data per business with role-based access control
- **Lead Capture**: Public forms, missed call logging, and automated responses
- **Job Scheduling**: Calendar view with technician assignment and conflict detection
- **Automated Messaging**: SMS and email automations for confirmations, reminders, and follow-ups
- **Customer Management**: Complete customer profiles with job history
- **Business Intelligence**: Dashboard with KPIs, charts, and reporting
- **Subscription Billing**: Stripe integration with trial periods
- **Super Admin Panel**: Platform management and tenant oversight

## 📋 Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: NextAuth.js with credentials provider
- **Payments**: Stripe
- **Messaging**: Twilio (SMS), Resend (Email)
- **Deployment**: Vercel (recommended) or any Node.js host

## 🛠️ Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (local or hosted)
- Stripe account (for subscriptions)
- Twilio account (for SMS - optional for development)
- Resend account (for email - optional for development)

## 📦 Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd tradeflow
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/tradeflow?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here-generate-with-openssl-rand-base64-32"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."

# Twilio (optional for dev)
TWILIO_ACCOUNT_SID="AC..."
TWILIO_AUTH_TOKEN="..."
TWILIO_PHONE_NUMBER="+1234567890"

# Resend (optional for dev)
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="noreply@tradeflow.app"

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. **Set up the database**

```bash
# Generate Prisma client
npm run db:generate

# Push database schema (for development)
npm run db:push

# OR run migrations (for production)
npm run db:migrate

# Seed the database with demo data
npm run db:seed
```

5. **Start the development server**

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## 👤 Demo Accounts

After running the seed script, you can log in with these accounts:

### Super Admin
- **Email**: `admin@tradeflow.app`
- **Password**: `admin123`
- **Access**: Platform-wide admin panel at `/admin`

### Demo Tenant (Acme HVAC)
- **Business Owner**:
  - Email: `owner@acmehvac.com`
  - Password: `owner123`
- **Technician**:
  - Email: `mike@acmehvac.com`
  - Password: `tech123`

### Lead Capture Form
- Public form: `http://localhost:3000/t/acme-hvac-demo/lead`

## 📁 Project Structure

```
tradeflow/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Demo data seed script
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── (public routes)
│   │   │   ├── page.tsx       # Homepage
│   │   │   ├── pricing/       # Pricing page
│   │   │   └── features/      # Features page
│   │   ├── auth/              # Authentication pages
│   │   ├── app/               # Main tenant app
│   │   │   ├── dashboard/     # Dashboard
│   │   │   ├── leads/         # Lead management
│   │   │   ├── jobs/          # Job scheduling
│   │   │   ├── customers/     # Customer management
│   │   │   ├── services/      # Services
│   │   │   ├── automations/   # Automation rules
│   │   │   ├── settings/      # Settings
│   │   │   └── onboarding/    # Onboarding flow
│   │   ├── admin/             # Super admin panel
│   │   ├── t/[slug]/lead/     # Public lead capture
│   │   └── api/               # API routes
│   ├── components/            # React components
│   ├── lib/                   # Utilities and helpers
│   │   ├── db.ts              # Prisma client
│   │   ├── auth.ts            # NextAuth config
│   │   ├── utils.ts           # Utility functions
│   │   └── server-utils.ts    # Server-side helpers
│   ├── types/                 # TypeScript types
│   └── middleware.ts          # Auth & tenant middleware
├── .env.example               # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## 🔑 Key Concepts

### Multi-Tenancy

Each business (tenant) has:
- Isolated data (enforced at database and middleware level)
- Unique slug for public forms (`/t/{slug}/lead`)
- Separate users, leads, customers, jobs, and settings
- Independent subscription and billing

### User Roles

1. **SUPER_ADMIN**: Platform owner, manages all tenants
2. **OWNER**: Business owner, full access to their tenant
3. **STAFF**: Technician/employee, limited access (view jobs, update status)

### Lead Flow

1. Lead captured via public form → auto-reply sent
2. Owner reviews in Kanban pipeline
3. Lead converted to job → confirmation sent
4. Job reminders sent automatically (24h and 2h before)
5. After completion → review request sent
6. Follow-up automations for maintenance/referrals

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### Database Setup

For production, use a managed PostgreSQL service:
- [Supabase](https://supabase.com) (free tier available)
- [Neon](https://neon.tech) (free tier available)
- [Railway](https://railway.app)
- [PlanetScale](https://planetscale.com)

### Environment Variables

Make sure to set all required environment variables in your deployment platform:
- `DATABASE_URL`
- `NEXTAUTH_URL` (your production URL)
- `NEXTAUTH_SECRET`
- Stripe keys
- Twilio credentials
- Resend API key

## 🧪 Development

### Database Commands

```bash
# Generate Prisma client
npm run db:generate

# Create a migration
npm run db:migrate

# Push schema without migrations (dev)
npm run db:push

# Open Prisma Studio (database GUI)
npm run db:studio

# Seed database
npm run db:seed
```

### Build & Start

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🔧 Configuration

### Setting Up Twilio (SMS)

1. Create a Twilio account at https://twilio.com
2. Get a phone number
3. Copy your Account SID and Auth Token
4. Add to `.env`:
   ```
   TWILIO_ACCOUNT_SID="AC..."
   TWILIO_AUTH_TOKEN="..."
   TWILIO_PHONE_NUMBER="+1234567890"
   ```

### Setting Up Resend (Email)

1. Create account at https://resend.com
2. Verify your domain
3. Generate API key
4. Add to `.env`:
   ```
   RESEND_API_KEY="re_..."
   RESEND_FROM_EMAIL="noreply@yourdomain.com"
   ```

### Setting Up Stripe

1. Create Stripe account at https://stripe.com
2. Get API keys from dashboard
3. Set up webhook endpoint: `/api/webhooks/stripe`
4. Add webhook secret to `.env`

## 📝 API Routes

### Public API

- `POST /api/public/lead/[slug]` - Create a lead for a tenant

### Authenticated API

- `POST /api/auth/signup` - Create account and tenant
- `PATCH /api/app/leads/[id]/status` - Update lead status
- `POST /api/app/onboarding` - Complete onboarding

## 🎯 Roadmap

Future enhancements to consider:

- [ ] Twilio Voice integration for missed call capture
- [ ] Calendar integrations (Google Calendar, Outlook)
- [ ] Embeddable booking widget
- [ ] Mobile apps (React Native)
- [ ] Advanced reporting and analytics
- [ ] Team performance metrics
- [ ] Public API for third-party integrations
- [ ] Webhooks for custom workflows
- [ ] Multi-location support
- [ ] Inventory management

## 🤝 Contributing

This is a production-ready foundation. Feel free to:
- Add new features
- Improve existing functionality
- Enhance the UI/UX
- Add tests
- Improve documentation

## 📄 License

MIT License - feel free to use this for your own projects!

## 🆘 Support

For questions or issues:
1. Check the documentation in this README
2. Review the code comments
3. Check the demo data in `prisma/seed.ts`
4. Inspect the example pages and components

## 🙏 Acknowledgments

Built with:
- [Next.js](https://nextjs.org)
- [Prisma](https://prisma.io)
- [NextAuth.js](https://next-auth.js.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Stripe](https://stripe.com)
- [Twilio](https://twilio.com)
- [Resend](https://resend.com)

---

**TradeFlow OS** - Never miss another lead. Built for HVAC, plumbing, and home services businesses.
