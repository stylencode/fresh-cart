import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Download,
  Laptop,
  MoreVertical,
  PlusSquare,
  RefreshCw,
  Share,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Users,
  Wallet,
  Warehouse,
  ScanLine,
  Apple,
} from 'lucide-react'
import { SEED_PRODUCTS } from '../lib/seed'
import { detectPlatform, useInstallPrompt, type Platform } from '../lib/installPrompt'

const PRODUCT_COUNT = SEED_PRODUCTS.length
const MARQUEE = SEED_PRODUCTS.filter((p) => p.imageUrl && !/Paper|Cleaning|Personal/.test(p.category)).slice(0, 28)

function Phone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div
      className={`w-[220px] shrink-0 rounded-[2.6rem] border-[7px] border-slate-900 bg-slate-900 shadow-2xl shadow-emerald-900/30 sm:w-[250px] ${className}`}
    >
      <img src={src} alt={alt} loading="lazy" className="block w-full rounded-[2.1rem]" width={390} height={844} />
    </div>
  )
}

function Feature({ icon, emoji, title, children, tint }: { icon: ReactNode; emoji: string; title: string; children: ReactNode; tint: string }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-900/10">
      <span className="pointer-events-none absolute -right-3 -top-3 text-6xl opacity-15 transition group-hover:rotate-12 group-hover:scale-110 group-hover:opacity-30">
        {emoji}
      </span>
      <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${tint}`}>{icon}</div>
      <h3 className="text-lg font-extrabold tracking-tight text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{children}</p>
    </div>
  )
}

function Showcase({
  src,
  alt,
  kicker,
  title,
  points,
  flip,
  emoji,
}: {
  src: string
  alt: string
  kicker: string
  title: string
  points: string[]
  flip?: boolean
  emoji: string
}) {
  return (
    <div className={`flex flex-col items-center justify-center gap-10 md:flex-row md:gap-20 ${flip ? 'md:flex-row-reverse' : ''}`}>
      <div className="relative">
        <div className="absolute inset-0 -z-10 scale-110 rounded-full bg-emerald-200/50 blur-3xl" />
        <span className="landing-bob absolute -left-10 -top-8 z-10 text-5xl">{emoji}</span>
        <Phone src={src} alt={alt} className={flip ? 'rotate-2' : '-rotate-2'} />
      </div>
      <div className="max-w-md text-center md:text-left">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">{kicker}</p>
        <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{title}</h3>
        <ul className="mt-5 space-y-3 text-left">
          {points.map((p) => (
            <li key={p} className="flex gap-3 text-slate-600">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              <span className="text-sm leading-relaxed">{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const STEPS: Record<Platform, { label: string; icon: ReactNode; steps: ReactNode[] }> = {
  ios: {
    label: 'iPhone',
    icon: <Apple className="h-4 w-4" />,
    steps: [
      <>Open this page in <b>Safari</b>.</>,
      <>
        Tap the <b>Share</b> button <Share className="inline h-4 w-4 align-[-2px] text-sky-600" />. On iOS 26, tap{' '}
        <b>•••</b> at the bottom first, then <b>Share</b>.
      </>,
      <>
        Scroll down and tap <b>Add to Home Screen</b> <PlusSquare className="inline h-4 w-4 align-[-2px]" /> (it may be
        under <b>View More</b>).
      </>,
      <>Leave <b>Open as Web App</b> switched on and tap <b>Add</b>. FreshCart is now on your home screen! 🎉</>,
    ],
  },
  android: {
    label: 'Android',
    icon: <Smartphone className="h-4 w-4" />,
    steps: [
      <>Open this page in <b>Chrome</b>.</>,
      <>Tap the green <b>Install FreshCart</b> button on this page.</>,
      <>
        No button? Tap the menu <MoreVertical className="inline h-4 w-4 align-[-2px]" /> in the top corner, then{' '}
        <b>Add to Home screen</b> or <b>Install app</b>.
      </>,
      <>Tap <b>Install</b>. FreshCart lands in your app drawer like any other app. 🎉</>,
    ],
  },
  desktop: {
    label: 'Computer',
    icon: <Laptop className="h-4 w-4" />,
    steps: [
      <>Open this page in <b>Chrome</b> or <b>Edge</b>.</>,
      <>Click the green <b>Install FreshCart</b> button on this page.</>,
      <>
        Or click the install icon <Download className="inline h-4 w-4 align-[-2px]" /> at the right end of the address bar.
      </>,
      <>FreshCart opens in its own window and shows up in your Dock, Start menu or Launchpad. 🎉</>,
    ],
  },
}

function InstallButton({ onNeedSteps, big }: { onNeedSteps: () => void; big?: boolean }) {
  const { canPrompt, installed, prompt } = useInstallPrompt()
  const [done, setDone] = useState(false)
  const cls = `inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 font-bold text-white shadow-lg shadow-emerald-600/30 transition hover:-translate-y-0.5 hover:bg-emerald-700 active:scale-[0.98] ${
    big ? 'px-7 py-4 text-base' : 'px-5 py-3 text-sm'
  }`

  if (installed || done) {
    return (
      <Link to="/" className={cls}>
        <Sparkles className="h-5 w-5" /> Open FreshCart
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
      <Download className="h-5 w-5" /> Install FreshCart
    </button>
  )
}

export default function Landing() {
  const [platform, setPlatform] = useState<Platform>('desktop')
  useEffect(() => setPlatform(detectPlatform()), [])
  useEffect(() => {
    document.title = 'FreshCart · Grocery lists your whole family will actually use'
    return () => {
      document.title = 'FreshCart'
    }
  }, [])

  const goInstall = () => document.getElementById('install')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden bg-cream-50 text-slate-800">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-cream-50/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link to="/welcome" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-md shadow-emerald-600/25">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">FreshCart</span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-3">
            <a href="#features" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:text-emerald-700 sm:block">
              Features
            </a>
            <a href="#install" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:text-emerald-700 sm:block">
              Install
            </a>
            <Link
              to="/"
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700"
            >
              Open app
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#a7f3d0_0%,transparent_55%),radial-gradient(ellipse_at_bottom_left,#d1fae5_0%,transparent_50%)]" />
        {['🥑', '🍓', '🥕', '🍋', '🥦', '🧀', '🍞', '🍌'].map((e, i) => (
          <span
            key={e}
            aria-hidden
            className="landing-float pointer-events-none absolute hidden select-none text-4xl opacity-70 sm:block"
            style={{
              left: `${[2, 92, 4, 95, 46, 60, 40, 86][i]}%`,
              top: `${[8, 6, 92, 50, 4, 94, 95, 90][i]}%`,
              animationDelay: `${i * 0.7}s`,
              animationDuration: `${6 + (i % 3)}s`,
            }}
          >
            {e}
          </span>
        ))}

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-12 md:grid-cols-2 md:pt-20 lg:gap-6">
          <div className="min-w-0 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-bold text-emerald-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" /> Free · No app store needed
            </span>
            <h1 className="mt-5 text-[2.6rem] font-black leading-[1.05] tracking-tight text-slate-900 sm:text-6xl md:text-5xl lg:text-6xl">
              Grocery runs,
              <br />
              <span className="relative inline-block whitespace-nowrap text-emerald-600">
                minus the chaos
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none" aria-hidden>
                  <path d="M2 9C60 3 140 2 298 7" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-slate-600 md:mx-0">
              FreshCart is the shared shopping list your whole household will actually use. Pick from {PRODUCT_COUNT}{' '}
              ready-made products, shop aisle by aisle, and watch your pantry refill itself.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start sm:justify-center">
              <InstallButton big onNeedSteps={goInstall} />
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-base font-bold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300"
              >
                Try it in the browser <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-500 md:justify-start">
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-600" /> iPhone, Android & computer</span>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-600" /> Works offline</span>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-600" /> Syncs with your family</span>
            </div>
          </div>

          <div className="relative mx-auto flex h-[480px] w-full max-w-[460px] items-center justify-center sm:h-[560px]">
            <Phone src="/welcome/catalog.webp" alt="FreshCart product catalog" className="absolute left-0 top-10 hidden -rotate-[9deg] scale-90 opacity-95 sm:block" />
            <Phone src="/welcome/list.webp" alt="FreshCart in-store shopping list" className="absolute right-0 top-10 hidden rotate-[9deg] scale-90 opacity-95 sm:block" />
            <Phone src="/welcome/dashboard.webp" alt="FreshCart home screen with shopping lists and budget" className="relative z-10" />
            <div className="landing-bob absolute -right-2 bottom-16 z-20 rounded-2xl bg-white px-4 py-3 shadow-xl sm:right-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pantry</p>
              <p className="text-sm font-extrabold text-emerald-700">+6 items restocked ✨</p>
            </div>
            <div className="landing-bob absolute -left-2 top-24 z-20 rounded-2xl bg-white px-4 py-3 shadow-xl sm:left-4" style={{ animationDelay: '1.2s' }}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Alex added</p>
              <p className="text-sm font-extrabold text-slate-800">🫐 Blueberries ×2</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product photo marquee */}
      <section className="border-y border-emerald-900/10 bg-emerald-700 py-6 text-white">
        <p className="mb-4 text-center text-sm font-bold">
          🧺 {PRODUCT_COUNT} everyday products, with photos and prices, ready from day one
        </p>
        <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div className="landing-marquee flex w-max gap-3">
            {[...MARQUEE, ...MARQUEE].map((p, i) => (
              <div key={i} className="flex items-center gap-2 rounded-2xl bg-white/10 py-1.5 pl-1.5 pr-4 ring-1 ring-white/15">
                <img src={p.imageUrl} alt="" loading="lazy" className="h-9 w-9 rounded-xl bg-white object-cover" />
                <span className="whitespace-nowrap text-sm font-semibold">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">Why you'll love it</p>
          <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">Everything your cart needs. Nothing it doesn't.</h2>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={<ShoppingBag className="h-5 w-5 text-emerald-700" />} tint="bg-emerald-100" emoji="🍎" title={`${PRODUCT_COUNT}-product starter catalog`}>
            Fruits, veggies, dairy, snacks, cleaning and more, with photos and typical prices. Search it, add your own, or tweak anything.
          </Feature>
          <Feature icon={<ScanLine className="h-5 w-5 text-sky-700" />} tint="bg-sky-100" emoji="🛒" title="Shop aisle by aisle">
            In-store mode sorts your list by aisle, ticks items off with a tap, and keeps a running total so the checkout never surprises you.
          </Feature>
          <Feature icon={<Warehouse className="h-5 w-5 text-amber-700" />} tint="bg-amber-100" emoji="🥫" title="A pantry that refills itself">
            Finish a trip and everything you bought is marked as stocked. Running low? It's one tap to add it to the next list.
          </Feature>
          <Feature icon={<Users className="h-5 w-5 text-violet-700" />} tint="bg-violet-100" emoji="👨‍👩‍👧" title="Family sync">
            Invite your household with a short join code. Everyone sees the same lists, live, so nobody buys a third jar of peanut butter.
          </Feature>
          <Feature icon={<Store className="h-5 w-5 text-rose-700" />} tint="bg-rose-100" emoji="🏪" title="Your stores">
            King Soopers, Costco, Target, Trader Joe's… Keep a list per store and add the places you actually shop.
          </Feature>
          <Feature icon={<RefreshCw className="h-5 w-5 text-teal-700" />} tint="bg-teal-100" emoji="✨" title="Always up to date">
            FreshCart updates itself quietly in the background, and keeps working offline in a store with no signal.
          </Feature>
        </div>
      </section>

      {/* Screenshots */}
      <section className="bg-gradient-to-b from-white to-cream-50 py-20">
        <div className="mx-auto max-w-6xl space-y-24 px-5">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">Take a peek</p>
            <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">From couch to checkout 🏃</h2>
          </div>
          <Showcase
            src="/welcome/catalog.webp"
            alt="Product catalog grouped by category"
            emoji="🍓"
            kicker="1 · Plan"
            title="Build a list in seconds"
            points={[
              'Browse big, friendly category sections or just start typing.',
              'Real product photos, pack sizes and prices make it easy to pick.',
              'Add anything that is missing in a couple of taps.',
            ]}
          />
          <Showcase
            flip
            src="/welcome/list.webp"
            alt="In-store mode with a running total"
            emoji="🛒"
            kicker="2 · Shop"
            title="Breeze through the store"
            points={[
              'Items grouped by aisle so you never double back for the bananas.',
              'Tap to tick off. The running total updates as you go.',
              'Works with no signal, and syncs when you are back online.',
            ]}
          />
          <Showcase
            src="/welcome/pantry.webp"
            alt="Home pantry with stock levels"
            emoji="🥫"
            kicker="3 · Restock"
            title="Know what's at home"
            points={[
              'Complete a trip and your pantry is refilled automatically.',
              'Mark things Full, Running Low or Out of Stock with one tap.',
              'Low items get pulled into your next list for you.',
            ]}
          />
          <Showcase
            flip
            src="/welcome/household.webp"
            alt="Household settings with members and stores"
            emoji="🏡"
            kicker="4 · Share"
            title="Bring the whole crew"
            points={[
              'Share a join code and your family is in.',
              'Set a monthly budget and see spending by month.',
              'Pick your favorite stores so new lists are one tap away.',
            ]}
          />
        </div>
      </section>

      {/* Budget teaser */}
      <section className="mx-auto max-w-6xl px-5 pb-4">
        <div className="flex flex-col items-center gap-6 rounded-[2rem] bg-slate-900 px-8 py-10 text-white sm:flex-row sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-3xl">💸</span>
            <div>
              <p className="text-xl font-extrabold">Budget-friendly by design</p>
              <p className="text-sm text-slate-300">Set a monthly budget and watch every trip add up, by month and by store.</p>
            </div>
          </div>
          <Wallet className="hidden h-10 w-10 text-emerald-400 sm:block" />
        </div>
      </section>

      <InstallSection platform={platform} setPlatform={setPlatform} />

      {/* Footer */}
      <footer className="border-t border-slate-200 py-10 text-center text-xs text-slate-400">
        <div className="mb-3 flex items-center justify-center gap-2 text-slate-600">
          <ShoppingBag className="h-4 w-4 text-emerald-600" />
          <span className="font-extrabold">FreshCart</span>
        </div>
        Made with 🥬 for busy households. Product photos from Wikimedia Commons.
      </footer>
    </div>
  )
}

function InstallSection({ platform, setPlatform }: { platform: Platform; setPlatform: (p: Platform) => void }) {
  const current = STEPS[platform]
  return (
    <section id="install" className="scroll-mt-16 px-5 py-20">
      <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-800 p-8 text-white shadow-2xl shadow-emerald-700/30 sm:p-12">
        <span aria-hidden className="pointer-events-none absolute -right-6 -top-8 text-[9rem] opacity-15">🛍️</span>
        <div className="relative text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-100">Get the app</p>
          <h2 className="mt-2 text-4xl font-black tracking-tight">Put FreshCart on your home screen</h2>
          <p className="mx-auto mt-3 max-w-xl text-emerald-50">
            No app store, no download size, no fuss. It installs straight from your browser in about 10 seconds.
          </p>
          <div className="mt-6 flex justify-center">
            <InstallSectionButton platform={platform} />
          </div>
        </div>

        <div className="relative mx-auto mt-10 max-w-2xl rounded-3xl bg-white p-2 text-slate-800 shadow-xl">
          <div role="tablist" className="grid grid-cols-3 gap-1 rounded-2xl bg-cream-100 p-1">
            {(Object.keys(STEPS) as Platform[]).map((p) => (
              <button
                key={p}
                role="tab"
                aria-selected={p === platform}
                type="button"
                onClick={() => setPlatform(p)}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                  p === platform ? 'bg-white text-emerald-700 shadow' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {STEPS[p].icon} {STEPS[p].label}
              </button>
            ))}
          </div>
          <ol className="space-y-4 p-5 sm:p-6">
            {current.steps.map((s, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white">
                  {i + 1}
                </span>
                <span className="pt-1 text-sm leading-relaxed text-slate-700">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function InstallSectionButton({ platform }: { platform: Platform }) {
  const { canPrompt, installed, prompt } = useInstallPrompt()
  const cls =
    'inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-base font-black text-emerald-700 shadow-lg transition hover:-translate-y-0.5 active:scale-[0.98]'
  if (installed) {
    return (
      <Link to="/" className={cls}>
        <Sparkles className="h-5 w-5" /> You're all set. Open FreshCart
      </Link>
    )
  }
  if (canPrompt) {
    return (
      <button type="button" className={cls} onClick={() => void prompt()}>
        <Download className="h-5 w-5" /> Install FreshCart
      </button>
    )
  }
  return (
    <p className="rounded-2xl bg-white/15 px-5 py-3 text-sm font-semibold ring-1 ring-white/25">
      {platform === 'ios' ? '👇 Follow the 4 quick steps below in Safari' : '👇 Follow the quick steps below'}
    </p>
  )
}
