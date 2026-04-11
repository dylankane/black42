const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

let loaded = false;

export function loadGA(): void {
  if (loaded || !GA_ID || typeof window === "undefined") return;
  loaded = true;

  // Inject the gtag script
  const script = document.createElement("script");
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  script.async = true;
  document.head.appendChild(script);

  // Initialise dataLayer and gtag
  window.dataLayer = window.dataLayer ?? [];
  function gtag(...args: unknown[]) { window.dataLayer.push(args); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", GA_ID, { anonymize_ip: true });
}

// Extend Window so TypeScript doesn't complain
declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}
