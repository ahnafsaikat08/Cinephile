import {ExternalLink, KeyRound, RefreshCw} from 'lucide-react';
import {CINEMA_ASSETS} from '../lib/media';

interface ApiSetupNoticeProps {
  onRetry: () => void;
  checking?: boolean;
}

export function ApiSetupNotice({onRetry, checking = false}: ApiSetupNoticeProps) {
  return (
    <div className="flex flex-col">
      {/* Atmospheric cinema hero welcome frame */}
      <section className="relative overflow-hidden border-b border-white/[0.08]">
        <img
          src={CINEMA_ASSETS.heroBackdrop}
          alt="Minimalist cinema theater overlooking a twilight skyline"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/85 to-[#070709]/55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/60"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-2xl flex flex-col items-start gap-5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#E5A93B]">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>OMDb API key required</span>
            </div>

            <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.08] tracking-tight text-[#F4F4F5] text-balance">
              Connect your OMDb catalog to start streaming
            </h1>

            <p className="text-[15px] leading-relaxed text-[#D4D4D8] max-w-xl">
              Cinephile pulls live movie and TV series metadata, ratings, posters, and episode lists
              directly from OMDb through a cached server proxy. Add your free API key to unlock
              the full browse library and search.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onRetry}
                disabled={checking}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#E5A93B] px-5 text-sm font-semibold text-[#0A0907] hover:bg-[#F2B705] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} aria-hidden="true" />
                {checking ? 'Checking...' : 'Check Configuration'}
              </button>

              <a
                href="https://www.omdbapi.com/apikey.aspx"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-white/[0.08] border border-white/[0.14] px-5 text-sm font-medium text-[#F4F4F5] hover:bg-white/[0.14] transition-colors whitespace-nowrap"
              >
                Get free OMDb key
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Clear configuration instructions + cinema preview stills */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F4F4F5]">
              Setup in two quick steps
            </h2>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Requests pass through the built-in server proxy first with automatic response
              caching to stay well within the 1,000 daily request limit.
            </p>
          </div>

          <div className="flex flex-col divide-y divide-white/[0.08] border-y border-white/[0.08]">
            <div className="py-5 flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-[#F4F4F5]">
                01. Recommended — Server proxy secret
              </h3>
              <p className="text-sm text-[#A1A1AA]">
                Set <code className="font-mono-tabular text-[#E5A93B]">OMDB_API_KEYS</code>{' '}
                (comma-separated for automatic fallback) or a single{' '}
                <code className="font-mono-tabular text-[#E5A93B]">OMDB_API_KEY</code> in your
                environment secrets or <code className="font-mono-tabular text-[#F4F4F5]">.env</code> file.
                Keys stay on the server and enable shared in-memory caching on{' '}
                <code className="font-mono-tabular text-[#F4F4F5]">/api/omdb</code>.
              </p>
              <pre className="mt-1 overflow-x-auto rounded-lg bg-[#101014] border border-white/[0.08] p-3 font-mono-tabular text-xs text-[#E4E4E7]">
{`OMDB_API_KEYS="key1,key2,key3"
OMDB_API_KEY="your_omdb_key_here"`}
              </pre>
            </div>

            <div className="py-5 flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-[#F4F4F5]">
                02. Optional — Default Hero feature
              </h3>
              <p className="text-sm text-[#A1A1AA]">
                Set <code className="font-mono-tabular text-[#E5A93B]">VITE_HERO_IMDB_ID</code> in your{' '}
                <code className="font-mono-tabular text-[#F4F4F5]">.env</code> file to choose which
                IMDb title appears first in the Home Hero Banner (read inside{' '}
                <code className="font-mono-tabular text-[#F4F4F5]">src/lib/catalog.ts</code>).
              </p>
              <pre className="mt-1 overflow-x-auto rounded-lg bg-[#101014] border border-white/[0.08] p-3 font-mono-tabular text-xs text-[#E4E4E7]">
{`VITE_HERO_IMDB_ID="tt15239678"`}
              </pre>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 gap-4">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
            <img
              src={CINEMA_ASSETS.spotlightScifi}
              alt="Architectural observatory corridor bathed in amber light"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4">
              <p className="font-display text-base text-[#F4F4F5]">Popular Movies &amp; Classics</p>
              <p className="text-xs text-[#A1A1AA]">Full plots, IMDb, Rotten Tomatoes &amp; Metacritic scores</p>
            </div>
          </div>

          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-white/[0.08] bg-[#101014]">
            <img
              src={CINEMA_ASSETS.spotlightNoir}
              alt="Rain-slicked nocturnal alley with warm streetlamps"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4">
              <p className="font-display text-base text-[#F4F4F5]">Series, Seasons &amp; Episodes</p>
              <p className="text-xs text-[#A1A1AA]">Integrated episode switcher with Continue Watching</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
