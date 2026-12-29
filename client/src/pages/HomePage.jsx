import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Lock,
  MessageSquareQuote,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import AnimatedCounter from '../components/common/AnimatedCounter';
import CategoryIcon from '../components/common/CategoryIcon';
import { ItemCardSkeleton } from '../components/common/Skeleton';
import HeroIllustration from '../components/illustrations/HeroIllustration';
import ItemCard from '../components/items/ItemCard';
import { itemService } from '../services/itemService';
import { feedbackService } from '../services/portalServices';
import { ITEM_CATEGORIES, SMART_MATCH_WEIGHT_LIST } from '../utils/constants';

const QUICK_SEARCH_CHIPS = ['AirPods', 'Calculator', 'ID Card', 'Water Bottle', 'Wallet'];

/**
 * FindIt Homepage: showcases campus recovery hero, live database statistics,
 * quick search, category directory, recent Lost/Found feeds, and Smart Matching.
 */
export default function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [recentItems, setRecentItems] = useState([]);
  const [stories, setStories] = useState([]);
  const [stats, setStats] = useState({
    totalReports: 0,
    activeLost: 0,
    activeFound: 0,
    returnedCount: 0,
    recoveryRate: 0,
    registeredStudents: 0,
    categoryCounts: {},
  });
  const [loadingItems, setLoadingItems] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadHomeData() {
      try {
        setLoadingItems(true);
        const [statsRes, itemsRes, storiesRes] = await Promise.all([
          itemService.getPublicStats(),
          itemService.getItems({
            limit: 6,
            sort: 'newest',
            ...(activeTab !== 'all' ? { type: activeTab } : {}),
          }),
          feedbackService.getStories().catch(() => ({ stories: [] })),
        ]);
        if (!mounted) return;
        setStats(statsRes.stats);
        setRecentItems(itemsRes.items || []);
        setStories(storiesRes.stories || []);
      } catch {
        // Gracefully show empty cards if API is temporarily unavailable.
      } finally {
        if (mounted) setLoadingItems(false);
      }
    }
    loadHomeData();
    return () => {
      mounted = false;
    };
  }, [activeTab]);

  const handleHeroSearch = (event) => {
    event.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/browse?q=${encodeURIComponent(q)}` : '/browse');
  };

  return (
    <div className="pb-16">
      {/* Redesigned Editorial Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white py-12 sm:py-16 lg:py-20 dark:border-slate-800 dark:bg-slate-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-20"
          style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/90 px-3.5 py-1.5 text-xs font-semibold text-[#4F46E5] dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
              Campus-Wide Smart Recovery Network • Zero External AI
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-[#0F172A] sm:text-5xl dark:text-white">
              Lost Something?{' '}
              <span className="text-[#4F46E5] dark:text-indigo-400">
                Let&apos;s Find It Together.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Report misplaced electronics, ID cards, notes, and campus essentials in under a
              minute. Weighted local Smart Matching pairs lost and found listings while keeping
              ownership proof strictly private.
            </p>

            {/* Instant Keyword Search Bar */}
            <form onSubmit={handleHeroSearch} className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search AirPods, Student ID, Casio calculator, Library..."
                  className="input-field h-12 pl-10 text-sm shadow-sm"
                />
              </div>
              <button type="submit" className="btn-primary h-12 px-6">
                Search Portal
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Search Tag Chips */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-slate-400">Trending:</span>
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <Link
                  key={chip}
                  to={`/browse?q=${encodeURIComponent(chip)}`}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-600 transition hover:border-[#4F46E5]/50 hover:text-[#4F46E5] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                >
                  {chip}
                </Link>
              ))}
            </div>

            {/* Primary Dual Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/report/lost" className="btn-secondary">
                <PlusCircle className="h-4 w-4 text-rose-500" />
                Report Lost Item
              </Link>
              <Link to="/report/found" className="btn-emerald">
                <CheckCircle2 className="h-4 w-4" />
                Report Found Item
              </Link>
              <Link
                to="/browse"
                className="inline-flex items-center gap-1 px-2 py-2 text-sm font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Browse All Listings →
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <HeroIllustration />
          </motion.div>
        </div>
      </section>

      {/* Live Animated Campus Statistics */}
      <section className="mx-auto -mt-7 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            {
              label: 'Verified Listings',
              value: stats.totalReports,
              accent: 'text-[#4F46E5] dark:text-indigo-400',
              sub: 'Active & resolved campus items',
            },
            {
              label: 'Items Returned',
              value: stats.returnedCount,
              accent: 'text-[#10B981]',
              sub: 'Reunited via desk verification',
            },
            {
              label: 'Active Found Items',
              value: stats.activeFound,
              accent: 'text-[#2563EB] dark:text-blue-400',
              sub: 'Waiting at campus desks',
            },
            {
              label: 'Campus Students',
              value: stats.registeredStudents,
              accent: 'text-[#0F172A] dark:text-white',
              sub: `${stats.recoveryRate}% documented recovery`,
            },
          ].map((stat) => (
            <div key={stat.label} className="surface-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {stat.label}
              </p>
              <p className={`mt-2 font-display text-3xl font-extrabold ${stat.accent}`}>
                <AnimatedCounter value={stat.value} />
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Category Quick-Browse Icons */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Browse by Campus Category
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Jump directly to electronics, ID cards, notes, wallets, or lab gear.
            </p>
          </div>
          <Link
            to="/browse"
            className="text-sm font-semibold text-[#4F46E5] hover:underline dark:text-indigo-400"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {ITEM_CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/browse?category=${encodeURIComponent(category)}`}
              className="surface-card-hover flex flex-col items-center p-4 text-center"
            >
              <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300">
                <CategoryIcon category={category} className="h-5 w-5" />
              </div>
              <span className="line-clamp-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                {category}
              </span>
              <span className="mt-1 text-[11px] text-slate-400">
                {stats.categoryCounts?.[category] || 0} items
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Lost & Found Showcase */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Recent Campus Activity
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Verified listings freshly published across campus zones.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {[
              { id: 'all', label: 'All Items' },
              { id: 'lost', label: 'Lost Only' },
              { id: 'found', label: 'Found Only' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-[#4F46E5] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loadingItems ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <ItemCardSkeleton />
            <ItemCardSkeleton />
            <ItemCardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentItems.map((item, idx) => (
              <ItemCard key={item._id} item={item} index={idx} />
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link to="/browse" className="btn-secondary">
            Explore Full Campus Directory
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* How FindIt Works & Smart Matching Transparency */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="surface-card overflow-hidden p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
                Zero External AI • Deterministic Matching
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                How FindIt Reunites Campus Property Safely
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    icon: FileSearch,
                    step: '01. Report',
                    desc: 'Log lost or found items with campus building, colour, brand, and optional photos.',
                  },
                  {
                    icon: Sparkles,
                    step: '02. Smart Match',
                    desc: 'Our weighted 100-point scoring engine pairs opposite listings instantaneously.',
                  },
                  {
                    icon: ShieldCheck,
                    step: '03. Verify & Return',
                    desc: 'Submit private ownership proof verified securely by Campus Admin before pickup.',
                  },
                ].map((card) => (
                  <div
                    key={card.step}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <card.icon className="h-5 w-5 text-[#4F46E5] dark:text-indigo-400" />
                    <h3 className="mt-3 font-display text-sm font-bold text-slate-900 dark:text-white">
                      {card.step}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {card.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl bg-[#0F172A] p-6 text-white lg:col-span-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <Lock className="h-4 w-4" />
                  Transparent Matching Formula
                </div>
                <h3 className="mt-2 font-display text-lg font-bold">
                  Weighted Similarity Breakdown
                </h3>
                <div className="mt-4 space-y-2.5">
                  {SMART_MATCH_WEIGHT_LIST.map((factor) => (
                    <div key={factor.key}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-slate-300">{factor.label}</span>
                        <span className="font-bold text-white">{factor.weight}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[#10B981]"
                          style={{ width: `${Math.min(100, factor.weight * 3)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                to="/about"
                className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-white"
              >
                Read matching &amp; privacy architecture →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Campus Recovery Stories Strip */}
      {stories.length > 0 && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Campus Recovery Stories
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Verified student feedback after reuniting with misplaced belongings.
              </p>
            </div>
            <Link
              to="/feedback"
              className="text-sm font-semibold text-[#4F46E5] hover:underline dark:text-indigo-400"
            >
              Share yours →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {stories.slice(0, 3).map((story) => (
              <div key={story._id} className="surface-card p-5">
                <div className="flex items-center justify-between text-amber-500">
                  <MessageSquareQuote className="h-5 w-5 text-[#4F46E5]" />
                  <span className="inline-flex items-center gap-1 text-xs font-bold">
                    <Star className="h-3.5 w-3.5 fill-current" /> {story.rating}/5
                  </span>
                </div>
                <p className="mt-3 font-display text-sm font-bold text-slate-900 dark:text-white">
                  {story.subject}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  &ldquo;{story.message}&rdquo;
                </p>
                <p className="mt-3 text-[11px] font-semibold text-slate-400">— {story.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
