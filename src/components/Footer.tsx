import type {AppView} from '../types/omdb';

/**
 * Easy-to-edit footer configuration.
 * Replace the placeholder author name and social URLs below with your real details.
 */
const FOOTER_CONFIG = {
  authorName: '𝐀𝐡𝐧𝐚𝐟 𝐒𝐚𝐢𝐤𝐚𝐭',
  tagline: 'Curated movie & series discovery, powered by OMDb.',
  socialLinks: {
    github: 'https://github.com/ahnafsaikat08',
    facebook: 'https://facebook.com/ahnafsaikat08',
    whatsapp: 'https://wa.me/+8801316020865',
    instagram: 'https://instagram.com/ahnafsaikat',
    telegram: 'https://t.me/ahnafsaikat08',
  },
} as const;

interface FooterProps {
  onNavigate: (view: Exclude<AppView, 'detail'>) => void;
}

const SOCIAL_ITEMS = [
  {
    key: 'github',
    label: 'GitHub',
    href: FOOTER_CONFIG.socialLinks.github,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    ),
  },
  {
    key: 'facebook',
    label: 'Facebook',
    href: FOOTER_CONFIG.socialLinks.facebook,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
        <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24h11.495v-9.294H9.691v-3.622h3.129V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24h-1.918c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.407 24 24 23.407 24 22.676V1.325C24 .593 23.407 0 22.675 0Z" />
      </svg>
    ),
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    href: FOOTER_CONFIG.socialLinks.whatsapp,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
        <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.1-1.34a9.98 9.98 0 0 0 4.94 1.3h.01c5.52 0 10.02-4.49 10.02-10.02C22.07 6.49 17.57 2 12.04 2Zm5.84 14.12c-.25.7-1.45 1.33-2 1.41-.51.08-1.15.11-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.66.5.25.59.84 2.05.91 2.2.07.15.12.33.02.53-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.06 1.13 1.01 2.09 1.32 2.38 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.07.12.07.72-.18 1.42Z" />
      </svg>
    ),
  },
  {
    key: 'instagram',
    label: 'Instagram',
    href: FOOTER_CONFIG.socialLinks.instagram,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
      </svg>
    ),
  },
  {
    key: 'telegram',
    label: 'Telegram',
    href: FOOTER_CONFIG.socialLinks.telegram,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0h-.056Zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635Z" />
      </svg>
    ),
  },
] as const;

export function Footer({onNavigate}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-white/[0.08] bg-[#070709]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand & Social Links */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-8 text-center sm:text-left">
          <div className="flex flex-col items-center sm:items-start gap-2">
            <a
              href="#/browse"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('browse');
              }}
              className="group inline-flex items-center gap-2.5 font-display text-xl font-semibold leading-none tracking-tight text-[#F4F4F5] hover:text-[#E5A93B] transition-colors whitespace-nowrap"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-[#E5A93B]/45 bg-[#0A0A0E] transition-colors group-hover:border-[#E5A93B] shrink-0">
                <img
                  src="/favicon.ico"
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[1.2] object-cover"
                />
              </span>
              <span>Cinephile</span>
            </a>
            <p className="text-xs text-[#A1A1AA] max-w-xs sm:max-w-sm">
              {FOOTER_CONFIG.tagline}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {SOCIAL_ITEMS.map((item) => (
              <a
                key={item.key}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                title={item.label}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#101014] text-[#A1A1AA] transition-colors duration-200 hover:border-[#E5A93B]/50 hover:bg-[#17171D] hover:text-[#E5A93B]"
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Bottom Bar: Copyright & Credits */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-white/[0.08] py-5 text-xs text-[#71717A] text-center sm:text-left">
          <p>
            &copy; <span className="font-mono-tabular">{currentYear}</span> Cinephile. All rights
            reserved.
          </p>
          <p>
            Built with passion by{' '}
            <span className="font-medium text-[#E5A93B]">{FOOTER_CONFIG.authorName}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
