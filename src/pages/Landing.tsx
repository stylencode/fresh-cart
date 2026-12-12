import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Download,
  Laptop,
  MoreVertical,
  PlusSquare,
  RefreshCw,
  ScanLine,
  Share,
  ShoppingBag,
  Smartphone,
  Store,
  Users,
  Warehouse,
} from 'lucide-react'
import { SEED_PRODUCTS } from '../lib/seed'
import { CATEGORIES } from '../lib/util'
import { detectPlatform, useInstallPrompt, type Platform } from '../lib/installPrompt'

const PRODUCT_COUNT = SEED_PRODUCTS.length

function Phone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div
      className={`w-[230px] shrink-0 rounded-[2.75rem] bg-slate-900 p-[6px] shadow-[0_40px_80px_-30px_rgba(6,78,59,0.45)] ring-1 ring-slate-900/10 sm:w-[260px] ${className}`}
    >
      <img src={src} alt={alt} loading="lazy" className="block w-full rounded-[2.35rem]" width={390} height={844} />
    </div>
  )
}

function Eyebrow({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${light ? 'text-emerald-300' : 'text-emerald-700'}`}>
      {children}
    </p>
  )
}

function Feature({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="border-t border-slate-200 pt-6">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
        {icon}
      </div>
      <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">{children}</p>
    </div>
  )
}

function Showcase({
  src,
  alt,
  index,
  label,
  title,
  body,
  flip,
}: {
  src: string
  alt: string
  index: string
  label: string
  title: string
  body: string
  flip?: boolean
}) {
  return (
    <div className="grid items-center gap-12 md:grid-cols-2 md:gap-20">
      <div className={`flex justify-center rounded-[2rem] bg-cream-100 px-6 py-14 ${flip ? 'md:order-2' : ''}`}>
        <Phone src={src} alt={alt} />
      </div>
      <div className="max-w-md">
        <Eyebrow>
          {index} &nbsp;·&nbsp; {label}
        </Eyebrow>
        <h3 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-[2.1rem] sm:leading-tight">{title}</h3>
        <p className="mt-4 text-base leading-relaxed text-slate-500">{body}</p>
      </div>
    </div>
  )
}

const STEPS: Record<Platform, { label: string; icon: ReactNode; steps: ReactNode[] }> = {
  ios: {
    label: 'iPhone',
    icon: <Smartphone className="h-4 w-4" />,
    steps: [
      <>Open this page in <b>Safari</b>.</>,
      <>
        Tap the <b>Share</b> button <Share className="inline h-4 w-4 align-[-2px] text-slate-500" />. On iOS 26, tap{' '}
        <b>•••</b> at the bottom first, then <b>Share</b>.
      </>,
      <>
        Scroll down and tap <b>Add to Home Screen</b> <PlusSquare className="inline h-4 w-4 align-[-2px] text-slate-500" />{' '}
        (it may be under <b>View More</b>).
      </>,
      <>Leave <b>Open as Web App</b> switched on and tap <b>Add</b>.</>,
    ],
  },
  android: {
    label: 'Android',
    icon: <Smartphone className="h-4 w-4" />,
    steps: [
      <>Open this page in <b>Chrome</b>.</>,
      <>Tap <b>Install FreshCart</b> on this page.</>,
      <>
        If you don't see it, open the menu <MoreVertical className="inline h-4 w-4 align-[-2px] text-slate-500" /> and choose{' '}
        <b>Add to Home screen</b> or <b>Install app</b>.
      </>,
      <>Confirm with <b>Install</b>. FreshCart appears in your app drawer.</>,
    ],
  },
  desktop: {
    label: 'Computer',
    icon: <Laptop className="h-4 w-4" />,
    steps: [
      <>Open this page in <b>Chrome</b> or <b>Edge</b>.</>,
      <>Click <b>Install FreshCart</b> on this page.</>,
      <>
        Or click the install icon <Download className="inline h-4 w-4 align-[-2px] text-slate-500" /> at the right end of the
        address bar.
      </>,
      <>FreshCart opens in its own window, ready in your Dock or Start menu.</>,
    ],
  },
}

function InstallButton({ onNeedSteps, variant = 'primary' }: { onNeedSteps: () => void; variant?: 'primary' | 'light' }) {
  const { canPrompt, installed, prompt } = useInstallPrompt()
  const [done, setDone] = useState(false)
  const cls =
    variant === 'primary'
      ? 'inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800'
      : 'inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-50'

  if (installed || done) {
    return (
      <Link to="/" className={cls}>
        Open FreshCart <ArrowRight className="h-4 w-4" />
      </Link>
    )
  }
  return (
    <button
      type="button"
      className={cls}
      onClick={async () => {
        if (canPrompt) {
          if (await prompt()) setDone(true)
        } else onNeedSteps()
      }}
    >
      <Download className="h-4 w-4" /> Install FreshCart
    </button>
  )
}

export default function Landing() {
  const [platform, setPlatform] = useState<Platform>('desktop')
  useEffect(() => setPlatform(detectPlatform()), [])
  useEffect(() => {
    document.title = 'FreshCart · Grocery shopping, beautifully organized'
    return () => {
      document.title = 'FreshCart'
    }
  }, [])

  const goInstall = () => document.getElementById('install')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden bg-cream-50 text-slate-800 antialiased">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-cream-50/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/welcome" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-slate-900">FreshCart</span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-6">
            <a href="#features" className="hidden text-sm text-slate-600 transition hover:text-slate-900 sm:block">
              Features
            </a>
            <a href="#tour" className="hidden text-sm text-slate-600 transition hover:text-slate-900 sm:block">
              Tour
            </a>
            <a href="#install" className="hidden text-sm text-slate-600 transition hover:text-slate-900 sm:block">
              Install
            </a>
            <Link
              to="/"
              className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-800 transition hover:border-emerald-700 hover:text-emerald-800"
            >
              Open app
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[640px] bg-[radial-gradient(60%_60%_at_80%_20%,rgba(16,185,129,0.12),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-6 pb-24 pt-16 md:grid-cols-[1.1fr_1fr] md:pt-28">
          <div className="min-w-0">
            <Eyebrow>Grocery lists for the whole household</Eyebrow>
            <h1 className="mt-6 text-[2.75rem] font-semibold leading-[1.05] tracking-[-0.03em] text-slate-900 sm:text-6xl">
              Grocery shopping,
              <br />
              <span className="text-emerald-700">beautifully organized.</span>
            </h1>
            <p className="mt-7 max-w-md text-lg leading-relaxed text-slate-500">
              One shared list for everyone at home. Start from {PRODUCT_COUNT} everyday products, shop aisle by aisle,
              and let your pantry keep track of itself.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              <InstallButton onNeedSteps={goInstall} />
              <Link to="/" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                Open in your browser
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
            <p className="mt-8 text-xs text-slate-400">Free. No app store needed. Works on iPhone, Android and computers.</p>
          </div>

          <div className="relative mx-auto flex h-[520px] w-full max-w-[420px] items-center justify-center sm:h-[580px]">
            <Phone
              src="/welcome/list.webp"
              alt="FreshCart in-store shopping list with a running total"
              className="absolute right-0 top-0 hidden opacity-90 sm:block sm:w-[230px]"
            />
            <Phone
              src="/welcome/dashboard.webp"
              alt="FreshCart home screen with shopping lists and monthly budget"
              className="relative z-10 sm:-translate-x-16 sm:translate-y-6"
            />
          </div>
        </div>
      </section>

      {/* Quiet stats */}
      <section className="border-y border-slate-200 bg-white">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 divide-slate-200 px-6 md:grid-cols-4 md:divide-x">
          {[
            [String(PRODUCT_COUNT), 'products ready to go'],
            [String(CATEGORIES.length), 'tidy categories'],
            ['Live', 'sync across your family'],
            ['Offline', 'works without signal'],
          ].map(([n, l]) => (
            <div key={l} className="px-2 py-8 text-center md:px-6">
              <dt className="text-3xl font-semibold tracking-tight text-slate-900">{n}</dt>
              <dd className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-400">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-28">
        <div className="max-w-2xl">
          <Eyebrow>Features</Eyebrow>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900">Everything you need, nothing you don't.</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-500">
            FreshCart keeps the weekly shop simple, from planning the list at home to putting things away.
          </p>
        </div>
        <div className="mt-16 grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={<BookOpen className="h-4 w-4" />} title={`A ${PRODUCT_COUNT}-product starter catalog`}>
            Produce, dairy, pantry staples, household goods and more, each with a photo and a typical price. Edit anything
            or add your own.
          </Feature>
          <Feature icon={<ScanLine className="h-4 w-4" />} title="Aisle-by-aisle shopping">
            In-store mode groups your list by aisle and keeps a running total, so checkout holds no surprises.
          </Feature>
          <Feature icon={<Warehouse className="h-4 w-4" />} title="A pantry that refills itself">
            Complete a trip and everything you bought is marked as stocked. Items running low are one tap from the next list.
          </Feature>
          <Feature icon={<Users className="h-4 w-4" />} title="Shared with your household">
            Invite family with a short join code. Everyone sees the same lists, updated live.
          </Feature>
          <Feature icon={<Store className="h-4 w-4" />} title="Organized by store">
            Keep lists for the places you actually shop, and add your own stores in a moment.
          </Feature>
          <Feature icon={<RefreshCw className="h-4 w-4" />} title="Always up to date">
            Updates arrive quietly in the background, and the app keeps working in stores with no signal.
          </Feature>
        </div>
      </section>

      {/* Tour */}
      <section id="tour" className="scroll-mt-20 bg-white py-28">
        <div className="mx-auto max-w-6xl space-y-28 px-6">
          <div className="max-w-2xl">
            <Eyebrow>A closer look</Eyebrow>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900">From the kitchen to the checkout.</h2>
          </div>
          <Showcase
            src="/welcome/catalog.webp"
            alt="Product catalog grouped by category"
            index="01"
            label="Plan"
            title="Build your list in seconds."
            body="Browse clear category sections or simply start typing. Photos, pack sizes and prices make every choice easy, and anything missing takes a moment to add."
          />
          <Showcase
            flip
            src="/welcome/list.webp"
            alt="In-store mode with a running total"
            index="02"
            label="Shop"
            title="Move through the store with ease."
            body="Items are grouped by aisle, checked off with a tap, and totalled as you go. No signal in the back of the store? Everything syncs once you're back online."
          />
          <Showcase
            src="/welcome/pantry.webp"
            alt="Home pantry with stock levels"
            index="03"
            label="Restock"
            title="Always know what's at home."
            body="Finishing a trip refills your pantry automatically. Mark items as full, running low or out, and low items find their way onto the next list."
          />
          <Showcase
            flip
            src="/welcome/household.webp"
            alt="Household settings with members, stores and budget"
            index="04"
            label="Share"
            title="Made for the whole household."
            body="Share a join code and everyone is on the same page. Set a monthly budget, choose your stores, and see spending month by month."
          />
        </div>
      </section>

      <InstallSection platform={platform} setPlatform={setPlatform} />

      {/* Footer */}
      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-10 text-xs text-slate-400 sm:flex-row">
          <div className="flex items-center gap-2 text-slate-600">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-700 text-white">
              <ShoppingBag className="h-3 w-3" />
            </span>
            <span className="font-semibold">FreshCart</span>
          </div>
          <p>Product photos from Wikimedia Commons.</p>
        </div>
      </footer>
    </div>
  )
}

function InstallSection({ platform, setPlatform }: { platform: Platform; setPlatform: (p: Platform) => void }) {
  const current = STEPS[platform]
  const { canPrompt, installed } = useInstallPrompt()
  return (
    <section id="install" className="scroll-mt-16 bg-emerald-950 py-28 text-white">
      <div className="mx-auto grid max-w-6xl gap-16 px-6 md:grid-cols-2 md:items-center">
        <div>
          <Eyebrow light>Install</Eyebrow>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight">Add FreshCart to your home screen.</h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-emerald-100/70">
            FreshCart installs straight from your browser in a few seconds. There's no app store and nothing large to
            download, and it updates itself.
          </p>
          {(canPrompt || installed) && (
            <div className="mt-8">
              <InstallButton variant="light" onNeedSteps={() => {}} />
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white p-2 text-slate-800 shadow-2xl shadow-black/20">
          <div role="tablist" className="grid grid-cols-3 gap-1 rounded-2xl bg-cream-100 p-1">
            {(Object.keys(STEPS) as Platform[]).map((p) => (
              <button
                key={p}
                role="tab"
                aria-selected={p === platform}
                type="button"
                onClick={() => setPlatform(p)}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium transition ${
                  p === platform ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {STEPS[p].icon} {STEPS[p].label}
              </button>
            ))}
          </div>
          <ol className="space-y-5 px-5 py-7 sm:px-7">
            {current.steps.map((s, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-700/30 text-xs font-semibold text-emerald-800">
                  {i + 1}
                </span>
                <span className="pt-0.5 text-sm leading-relaxed text-slate-600 [&_b]:font-semibold [&_b]:text-slate-900">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
