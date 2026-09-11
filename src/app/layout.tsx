import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "MedPulse - Smart Hospital Operations Dashboard",
  description:
    "Enterprise hospital operations dashboard for admins, doctors, and patients.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MedPulse",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#3b82f6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(){
                var extAttrs = ['wotdisconnected', 'wotid', 'data-wot', 'cz-shortcut-listen-for'];
                var HYDRATION_KEYWORDS = ['hydrat', 'server rendered', 'client propert', 'wotdisconnected'];

                // 1. Capture the real fetch before any extension can overwrite it
                try {
                  if (typeof window !== 'undefined' && window.fetch) {
                    var _realFetch = window.fetch.bind(window);
                    Object.defineProperty(window, '_realFetch', { value: _realFetch, writable: false, configurable: false });
                  }
                } catch(e) {}

                // 2. Aggressively strip extension-injected body attributes
                function stripExtAttrs() {
                  try {
                    var body = document.body;
                    if (!body) return;
                    extAttrs.forEach(function(attr) {
                      if (body.hasAttribute(attr)) body.removeAttribute(attr);
                    });
                    // Also strip from all child elements
                    if (body.querySelectorAll) {
                      extAttrs.forEach(function(attr) {
                        var els = body.querySelectorAll('[' + attr + ']');
                        for (var i = 0; i < els.length; i++) els[i].removeAttribute(attr);
                      });
                    }
                  } catch(e) {}
                }
                // Run immediately and also via observer
                stripExtAttrs();
                try {
                  if (typeof MutationObserver !== 'undefined') {
                    new MutationObserver(function() {
                      stripExtAttrs();
                    }).observe(document.documentElement, { attributes: true, subtree: true, childList: true, attributeFilter: extAttrs });
                  }
                } catch(e) {}

                // 3. Filter console.error to suppress extension-caused noise
                try {
                  if (typeof window !== 'undefined' && console && console.error) {
                    var _origError = console.error.bind(console);
                    console.error = function() {
                      var args = Array.prototype.slice.call(arguments);
                      var text = args.join(' ');
                      var isHydrationNoise = HYDRATION_KEYWORDS.some(function(kw) { return text.toLowerCase().indexOf(kw) !== -1; }) && text.indexOf('wotdisconnected') !== -1;
                      var isAbortError = text.indexOf('AbortError') !== -1 || text.indexOf('The user aborted a request') !== -1;
                      if (isHydrationNoise || isAbortError) return;
                      _origError.apply(console, args);
                    };
                  }
                } catch(e) {}

                // 4. Suppress AbortError from extensions hijacking fetch
                try {
                  if (typeof window !== 'undefined') {
                    window.addEventListener('error', function(e) {
                      if (e.message && (e.message.indexOf('abort') !== -1 || e.message.indexOf('AbortError') !== -1)) {
                        e.stopImmediatePropagation();
                        if (e.preventDefault) e.preventDefault();
                        return false;
                      }
                    }, true);
                    window.addEventListener('unhandledrejection', function(e) {
                      if (e.reason && (e.reason.name === 'AbortError' || (e.reason.message && e.reason.message.indexOf('abort') !== -1))) {
                        e.stopImmediatePropagation();
                        if (e.preventDefault) e.preventDefault();
                        return false;
                      }
                    }, true);
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${jakartaSans.variable} ${plexMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <Providers>{children}</Providers>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined') {
                // Initialize error monitoring
                try {
                  window.__errorMonitor = {
                    queue: [],
                    captureException: function(msg, stack) {
                      console.error('[Error Monitor]', msg, stack);
                    }
                  };
                } catch(e) {}
              }
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(() => {});
                });
              }
              // Report Core Web Vitals
              try {
                var script = document.createElement('script');
                script.src = '/_next/static/chunks/web-vitals.js';
                script.onerror = function() {};
              } catch(e) {}
            `,
          }}
        />
      </body>
    </html>
  );
}
