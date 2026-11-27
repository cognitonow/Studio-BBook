import { Instagram, Facebook } from 'lucide-react';
import Link from 'next/link';

// A simple TikTok icon component.
const TikTokIcon = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5 hover:text-primary transition-colors"
    >
        <path d="M12.52.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.65 4.3 1.55.08 1.4-.04 2.79-.04 4.19-.98-.02-1.97-.06-2.95-.12-.23-1.1-.7-2.15-1.43-3.08-1.55-1.97-3.9-3.2-6.43-3.02-.02 3.78-.01 7.57.02 11.35.02 1.6-.43 3.14-1.28 4.54-1.25 1.99-3.17 3.4-5.46 3.93-1.6.36-3.24.41-4.88.2-1.57-.2-3.08-.7-4.44-1.45v-5.2c.88.3 1.78.47 2.69.51 1.03.04 2.06-.13 3.03-.52.87-.35 1.65-.89 2.29-1.57.88-1.02 1.34-2.29 1.39-3.64.01-4.29.01-8.59-.02-12.88z" />
    </svg>
);


export function Footer() {
  return (
    <footer className="bg-background text-foreground mt-24">
      <div className="container px-4 py-8 mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          {/* Left Side */}
          <div className="flex items-center gap-3 text-sm text-foreground/80">
            <span>© 2025 Beauty Book. All Rights Reserved.</span>
            <span className="text-foreground/50">•</span>
            <Link href="/terms" className="hover:underline">
              T&apos;s and C&apos;s
            </Link>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            <Link href="#" aria-label="Instagram">
              <Instagram className="w-5 h-5 hover:text-primary transition-colors" />
            </Link>
            <Link href="#" aria-label="Facebook">
              <Facebook className="w-5 h-5 hover:text-primary transition-colors" />
            </Link>
            <Link href="#" aria-label="TikTok">
              <TikTokIcon />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
