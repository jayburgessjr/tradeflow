import Link from 'next/link';
import { TrendingUp, Calendar, MessageSquare, BarChart3, Users, Zap, Shield, Smartphone } from 'lucide-react';

export default function FeaturesPage() {
  const features = [
    {
      icon: TrendingUp,
      title: 'Lead Capture',
      description: 'Never miss a lead with hosted forms, missed call logging, and integrations with Google Business and Facebook.',
    },
    {
      icon: MessageSquare,
      title: 'Automated Messaging',
      description: 'Send automatic SMS and email confirmations, reminders, and follow-ups to keep customers engaged.',
    },
    {
      icon: Calendar,
      title: 'Smart Scheduling',
      description: 'Manage your team\'s calendar, schedule jobs, and avoid conflicts with intelligent time slot suggestions.',
    },
    {
      icon: BarChart3,
      title: 'Business Intelligence',
      description: 'Track leads, conversions, revenue, and technician performance with actionable dashboards and reports.',
    },
    {
      icon: Users,
      title: 'Customer Management',
      description: 'Build lasting relationships with complete customer profiles, job history, and automated follow-ups.',
    },
    {
      icon: Zap,
      title: 'Workflow Automation',
      description: 'Automate review requests, maintenance reminders, and referral asks to generate repeat business.',
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Your data is encrypted and backed up. Multi-tenant architecture keeps your business data isolated.',
    },
    {
      icon: Smartphone,
      title: 'Mobile-Friendly',
      description: 'Access TradeFlow OS from any device. Your team can update job statuses from the field.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white">
        <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-primary-600">
            TradeFlow OS
          </Link>
          <div className="flex gap-4 items-center">
            <Link href="/" className="text-gray-600 hover:text-gray-900">
              Home
            </Link>
            <Link href="/pricing" className="text-gray-600 hover:text-gray-900">
              Pricing
            </Link>
            <Link href="/auth/signin" className="text-gray-600 hover:text-gray-900">
              Sign In
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Everything you need to grow your trade business
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          TradeFlow OS automates your entire customer journey — from first contact to repeat business.
        </p>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature) => (
            <div key={feature.title} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="bg-primary-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="space-y-12">
            <div className="flex items-start gap-6">
              <div className="bg-primary-600 text-white rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 text-xl font-bold">
                1
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Capture Leads Automatically</h3>
                <p className="text-gray-600">
                  Leads come in through your website form, missed calls, or social media. TradeFlow OS captures
                  everything in one place and sends an instant auto-reply so customers know you're on it.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-6">
              <div className="bg-primary-600 text-white rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 text-xl font-bold">
                2
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Schedule & Confirm Jobs</h3>
                <p className="text-gray-600">
                  Convert leads to jobs with a few clicks. The system checks your team's availability, schedules
                  the appointment, and sends automatic confirmations and reminders via SMS and email.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-6">
              <div className="bg-primary-600 text-white rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 text-xl font-bold">
                3
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Generate Repeat Business</h3>
                <p className="text-gray-600">
                  After job completion, TradeFlow OS automatically requests reviews, asks for referrals, and
                  schedules follow-up maintenance. Turn one-time customers into loyal repeat clients.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">See it in action</h2>
          <p className="text-xl mb-8">Start your free trial and experience the difference</p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/auth/signup"
              className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100"
            >
              Start Free Trial
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
