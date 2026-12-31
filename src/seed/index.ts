/**
 * Loads the approved MarketMind Labs content into a fresh database.
 * Run once after the first deploy:  npm run seed
 * Safe to re-run: existing items (matched by slug) are updated, not duplicated.
 * It never creates projects, case studies, testimonials or blog posts, because
 * those must be real.
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import { doc, h2, p, ul } from './lexical'

const ctx = { disableRevalidate: true }

const services = [
  { title: 'Brand Marketing', shortLabel: 'Branding', icon: 'spark', summary: 'Build a brand people recognise, remember and choose. We shape how your business looks, sounds and shows up, then turn it into campaigns with a clear idea behind them.', features: ['Brand Strategy', 'Brand Identity and Positioning', 'Brand Communication', 'Creative Campaigns'] },
  { title: 'Performance Marketing', shortLabel: 'Performance', icon: 'target', summary: 'Paid campaigns built around business outcomes. We plan, launch and keep refining Meta and paid campaigns so every rupee works harder to bring in qualified leads.', features: ['Meta Advertising', 'Lead Generation', 'Paid Advertising Campaigns', 'Campaign Optimisation'] },
  { title: 'Social Media Management', shortLabel: 'Social Media', icon: 'social', summary: 'Consistent, scroll-stopping social presence. From the monthly plan to the final reel, we handle strategy, content and day-to-day management of your channels.', features: ['Social Media Strategy', 'Content Planning', 'Social Media Management', 'Creative Posts and Reels'] },
  { title: 'SEO & Search Visibility', shortLabel: 'SEO', icon: 'search', summary: 'Be found when customers are searching. We improve your website, Google Business Profile and local listings so you show up for the searches that matter to your business.', features: ['Search Engine Optimisation', 'Google Business Profile Optimisation', 'Local SEO', 'Search Visibility Strategy'] },
  { title: 'Website Development', shortLabel: 'Websites', icon: 'web', summary: 'Fast, good-looking websites that turn visitors into enquiries. Business sites, creative showcases and focused landing pages built to perform on every device.', features: ['Business Websites', 'Creative Website Design', 'Landing Pages', 'Website Optimisation'] },
  { title: 'Creative Production', shortLabel: 'Production', icon: 'video', summary: 'Content that looks as good as your brand deserves. Our team shoots, edits and designs reels, videos and graphics ready for every platform.', features: ['Reels and Video Production', 'Professional Video Shooting', 'Video Editing', 'Graphic Design and Creative Content'] },
  { title: 'Event Management', shortLabel: 'Events', icon: 'event', summary: 'Bring your brand to life offline. We plan and run events and activations that create real-world moments and keep the conversation going online.', features: ['Event Planning', 'Brand Activations', 'Promotional Events', 'Event Marketing'] },
]

const faqs = [
  { question: 'Do you publish your prices?', answer: 'No. Every business has different goals, so we put together a customised plan and proposal after understanding your needs. Get in touch and we will share a recommendation for your budget and goals.' },
  { question: 'Where is MarketMind Labs based?', answer: 'We are based in Vadodara, Gujarat, India, and work with businesses across India. Meetings can happen in person in Vadodara, by phone, on WhatsApp or over Google Meet.' },
  { question: 'Can you handle all of our marketing in one place?', answer: 'Yes. We offer brand marketing, performance marketing, social media management, SEO, website development, creative production and event management, so you can work with one integrated team.' },
  { question: 'How do you use AI?', answer: 'AI helps us research faster, test more ideas and work more efficiently. Strategy, creative decisions and quality checks are always handled by our team.' },
  { question: 'How do we get started?', answer: 'Send an enquiry, request a free marketing audit or book a consultation. We will understand your business and objectives, then recommend a strategy and plan.' },
]

async function upsert(payload: any, collection: string, slug: string, data: Record<string, unknown>) {
  const existing = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0, draft: true })
  if (existing.docs[0]) return payload.update({ collection, id: existing.docs[0].id, data, context: ctx, draft: false })
  return payload.create({ collection, data: { ...data, slug }, context: ctx })
}

async function run() {
  const payload = await getPayload({ config })
  payload.logger.info('Seeding MarketMind Labs content…')

  await payload.updateGlobal({
    slug: 'site-settings',
    context: ctx,
    data: {
      businessName: 'MarketMind Labs',
      tagline: 'Strategy / Creativity / Growth',
      email: 'themarketmindlabs@gmail.com',
      phones: [{ number: '+91 63534 61643' }, { number: '+91 75076 79513' }],
      whatsapp: '916353461643',
      whatsappMessage: "Hi MarketMind Labs, I'd like to discuss a project.",
      address: { locality: 'Vadodara', region: 'Gujarat', postalCode: '390001', country: 'India' },
      banner: { enabled: false },
      headerCtaLabel: 'Get Started',
      headerCtaLink: '/contact',
      siteUrl: process.env.NEXT_PUBLIC_SERVER_URL || 'https://marketmindlabs.in',
      titleSuffix: ' | MarketMind Labs',
      defaultTitle: 'MarketMind Labs | Digital Marketing & Creative Agency in Vadodara, India',
      defaultDescription: 'MarketMind Labs is an AI-powered digital marketing, advertising and creative agency in Vadodara, Gujarat. Branding, performance marketing, Meta ads, social media, SEO, websites and video production.',
      allowIndexing: true,
    },
  })

  const serviceIds: Record<string, number | string> = {}
  for (const [i, s] of services.entries()) {
    const d = await upsert(payload, 'services', s.title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-'), {
      title: s.title,
      shortLabel: s.shortLabel,
      summary: s.summary,
      icon: s.icon,
      features: s.features.map((label) => ({ label })),
      body: doc(p(s.summary), h2("What's included"), ul(s.features), h2('How we work'), p('Every engagement starts with understanding your business, audience and objectives. We then build a clear plan, create the work, run it across the right platforms and keep improving it based on results.')),
      order: i + 1,
      visible: true,
      _status: 'published',
    })
    serviceIds[s.title] = d.id
  }

  for (const [i, f] of faqs.entries()) {
    const ex = await payload.find({ collection: 'faqs', where: { question: { equals: f.question } }, limit: 1 })
    if (!ex.docs[0]) await payload.create({ collection: 'faqs', data: { ...f, order: i + 1, visible: true, showOnHomepage: true }, context: ctx })
  }

  await payload.updateGlobal({
    slug: 'homepage',
    context: ctx,
    data: {
      _status: 'published',
      heroBadge: 'AI-powered digital marketing & creative agency',
      heroLine1: "We don't just market brands.",
      heroLine2: 'We make them matter.',
      heroText: 'We combine strategy, creativity and intelligent technology to help businesses build powerful brands, connect with the right audience and accelerate growth.',
      heroPrimary: { label: "Let's Talk", link: '/contact' },
      heroSecondary: { label: 'Explore Our Services', link: '/services' },
      floaters: [{ label: 'Strategy' }, { label: 'Creativity' }, { label: 'Growth' }],
      marqueeLabel: 'Strategy · Creativity · Growth, all under one roof',
      marquee: ['Brand Marketing', 'Meta Ads', 'Lead Generation', 'Social Media', 'SEO', 'Websites', 'Reels & Video', 'Brand Activations'].map((label) => ({ label })),
      servicesIntro: "One integrated partner for brand, performance, content, search, web and events. Pick a service to see what's inside.",
      about: {
        eyebrow: 'About MarketMind Labs',
        heading: 'Creative thinking. Strategic marketing.',
        headingAccent: 'Real business growth.',
        paragraphs: [
          { text: 'MarketMind Labs is a digital marketing and creative agency helping businesses transform their ideas into impactful brands.' },
          { text: 'From building your digital identity to executing performance-driven campaigns, we bring strategy, creativity and technology together to deliver integrated marketing solutions.' },
          { text: 'Our approach is built around understanding your business, connecting with your audience and creating meaningful growth opportunities.' },
        ],
      },
      workIntro: 'A home for our brand, social, advertising, web and video projects. Case studies are being added soon.',
      processIntro: 'Five steps that take you from a business goal to campaigns that keep getting better.',
      process: [
        { title: 'Discover', text: 'Understand the business, audience and objectives.' },
        { title: 'Strategize', text: 'Develop a clear marketing and creative strategy.' },
        { title: 'Create', text: 'Develop impactful content, campaigns and brand experiences.' },
        { title: 'Execute', text: 'Implement marketing activities across relevant platforms.' },
        { title: 'Optimize', text: 'Analyse performance and continuously improve.' },
      ],
      why: {
        heading: 'One partner.',
        headingAccent: 'Multiple possibilities.',
        items: [
          { title: 'Integrated marketing solutions', text: 'Brand, performance, content, web and events handled by one team, so nothing gets lost between agencies.', icon: 'grid' },
          { title: 'Creative and strategic thinking', text: 'Every idea starts from your business goals, then gets the creative craft it needs to stand out.', icon: 'bulb' },
          { title: 'AI-assisted workflows', text: 'We use AI to research faster, test more ideas and move quicker, while people stay in charge of the thinking.', icon: 'ai' },
          { title: 'Business-focused marketing', text: 'We measure success in enquiries, customers and growth, not just likes and impressions.', icon: 'bars' },
          { title: 'Data-informed decisions', text: 'Campaign data guides what we keep, change and scale, so budgets go where they perform best.', icon: 'chart' },
          { title: 'Complete creative and digital execution', text: 'Shoots, edits, design, ads, websites and events done in-house, from the first idea to launch.', icon: 'check' },
        ],
      },
      showTestimonials: true,
      showFaqs: true,
      showInsights: true,
      ctaHeading: 'Your next growth story',
      ctaAccent: 'starts here.',
      ctaText: "Have a business idea, a brand to build or a marketing challenge to solve? Let's create something meaningful together.",
      ctaButton: { label: "Let's Build Something Great", link: '/contact' },
      seoTitle: 'MarketMind Labs | Digital Marketing & Creative Agency in Vadodara, India',
      seoDescription: 'MarketMind Labs is an AI-powered digital marketing, advertising and creative agency in Vadodara, Gujarat. Branding, performance marketing, Meta ads, social media, SEO, websites and video production.',
    },
  })

  await payload.updateGlobal({
    slug: 'about-page',
    context: ctx,
    data: {
      _status: 'published',
      heading: 'Creative thinking. Strategic marketing.',
      headingAccent: 'Real business growth.',
      intro: 'MarketMind Labs is an AI-powered digital marketing, advertising and creative agency based in Vadodara, Gujarat, India.',
      story: doc(
        p('We help businesses build stronger brands, establish their digital presence, attract customers and achieve measurable business growth through strategic marketing, creative communication and technology.'),
        p('We are an all-in-one marketing partner providing brand marketing, performance marketing, creative production, digital marketing and website development solutions.'),
        p('AI is an important advantage in how we work. It helps us research, test and deliver faster, while our team leads the strategy, creativity and decisions behind every project.'),
      ),
      values: [
        { title: 'Strategy first', text: 'We start with your business goals and audience, then decide what to create.' },
        { title: 'Creativity with purpose', text: 'Ideas that look great and move people to act.' },
        { title: 'Growth you can measure', text: 'We track what matters and keep improving it.' },
      ],
      seo: { title: 'About MarketMind Labs | Digital Marketing Agency in Vadodara', description: 'Meet MarketMind Labs, an AI-powered digital marketing, advertising and creative agency in Vadodara helping businesses build brands and grow.' },
    },
  })

  await upsert(payload, 'pages', 'privacy-policy', {
    title: 'Privacy Policy',
    intro: 'How MarketMind Labs collects, uses and protects the information you share with us.',
    _status: 'published',
    content: doc(
      p('This policy explains how MarketMind Labs ("we", "us") collects and uses personal information when you visit this website or contact us. We only collect what we need to respond to you.'),
      h2('What we collect'),
      ul(['Enquiry details you submit through our forms: your name, business name, email address, phone number, website, the service you are interested in, preferred meeting time and your message.', 'Messages you send us directly by email or WhatsApp.', 'Basic technical data, such as a one-way hashed version of your IP address, to prevent spam and abuse.']),
      h2('How we use it'),
      ul(['To reply to your enquiry, prepare your audit or arrange your consultation.', 'To prepare proposals and provide the services you ask for.', 'To protect the website from spam and misuse.']),
      p('We do not sell your personal information, and we do not add you to marketing lists without your permission.'),
      h2('Where it is stored'),
      p('Enquiries are stored securely in our website database and are only visible to authorised members of our team. Our website is hosted on Vercel and our database and media storage use reputable cloud providers.'),
      h2('Your rights'),
      p("Under India's Digital Personal Data Protection Act, 2023 and other applicable laws, you can ask to access, correct or erase your personal data, or withdraw your consent. Email themarketmindlabs@gmail.com and we will respond promptly."),
      h2('Contact'),
      p('MarketMind Labs, Vadodara, Gujarat, India – 390001. Email: themarketmindlabs@gmail.com'),
    ),
  })

  await upsert(payload, 'pages', 'terms', {
    title: 'Terms of Use',
    intro: 'Terms for using the MarketMind Labs website.',
    _status: 'published',
    content: doc(
      p('By using this website you agree to these terms. If you do not agree, please do not use the site.'),
      h2('About this website'),
      p('This website is operated by MarketMind Labs, a digital marketing and creative agency based in Vadodara, Gujarat, India. It provides general information about our services. Nothing on this site is an offer or a binding quotation. All services are provided under a separate written agreement or proposal.'),
      h2('Pricing and proposals'),
      p('We provide customised solutions, so we do not publish prices. Any fees, timelines and deliverables are agreed in writing before work begins.'),
      h2('Intellectual property'),
      p('The MarketMind Labs name, logo, text, graphics and design of this website belong to MarketMind Labs unless stated otherwise. Project work shown on this site may belong to our clients and is displayed with their permission.'),
      h2('Use of the site'),
      ul(['Do not misuse the forms, send spam or attempt to disrupt the site.', "Do not submit false information or someone else's details without permission."]),
      h2('Limitation of liability'),
      p('We work to keep the information on this website accurate, but it is provided "as is" without warranties. To the extent permitted by law, MarketMind Labs is not liable for any loss arising from use of this website.'),
      h2('Governing law'),
      p('These terms are governed by the laws of India. Courts in Vadodara, Gujarat have jurisdiction over any dispute.'),
    ),
  })

  // Optional: create the first admin from environment variables (local testing / CI only)
  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    const ex = await payload.find({ collection: 'users', where: { email: { equals: process.env.SEED_ADMIN_EMAIL } }, limit: 1 })
    if (!ex.docs[0]) await payload.create({ collection: 'users', data: { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD, name: 'Admin', roles: ['admin'] } })
  }

  payload.logger.info('Seed complete.')
  process.exit(0)
}

try {
  await run()
} catch (e) {
  console.error(e)
  process.exit(1)
}
