"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

const sections = [
  { id: "contact", label: "Contact" },
  { id: "privacy", label: "Privacy Policy" },
  { id: "terms", label: "Terms of Use" },
  { id: "cookies", label: "Cookies" },
] as const;

type SectionId = (typeof sections)[number]["id"];

export default function InfoPage() {
  const [active, setActive] = useState<SectionId>("contact");
  const sectionRefs = useRef<Record<SectionId, HTMLElement | null>>({
    contact: null,
    privacy: null,
    terms: null,
    cookies: null,
  });

  // Track which section is in view
  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    for (const { id } of sections) {
      const el = sectionRefs.current[id];
      if (!el) continue;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        { rootMargin: "-50% 0px -50% 0px" }
      );

      observer.observe(el);
      observers.push(observer);
    }

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const scrollTo = (id: SectionId) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* ── Sticky nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-3xl mx-auto px-6 flex items-center justify-between h-14">
          <Link
            href="/"
            className="text-white/40 hover:text-white text-xs tracking-widest uppercase transition-colors shrink-0"
          >
            ← Back
          </Link>

          <div className="flex items-center gap-8">
            {sections.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className={`relative text-xs tracking-widest uppercase transition-colors pb-1 ${
                  active === id
                    ? "text-white"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                {label}
                {active === id && (
                  <span className="absolute bottom-0 left-0 right-0 h-px bg-white" />
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ── Content ── */}
      <main className="max-w-3xl mx-auto px-6 pt-24 pb-20">
        {/* ═══ Contact ═══ */}
        <section
          ref={(el) => { sectionRefs.current.contact = el; }}
          id="contact"
          className="mb-24"
        >
          <h1 className="text-2xl font-light tracking-[0.3em] uppercase mb-12">
            Contact
          </h1>

          {/* Contact cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
            {/* Email */}
            <a
              href="mailto:hello@black42.com"
              className="border border-white/10 rounded-xl px-6 py-6 hover:border-white/30 transition-colors group"
            >
              <svg
                className="w-5 h-5 text-white/40 group-hover:text-white/70 transition-colors mb-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M22 4L12 13 2 4" />
              </svg>
              <p className="text-xs tracking-widest uppercase text-white/40 mb-1">
                Email
              </p>
              <p className="text-sm text-white/80">hello@black42.com</p>
            </a>

            {/* WhatsApp */}
            <a
              href="https://wa.me/34600000000"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white/10 rounded-xl px-6 py-6 hover:border-white/30 transition-colors group"
            >
              <svg
                className="w-5 h-5 text-white/40 group-hover:text-white/70 transition-colors mb-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <p className="text-xs tracking-widest uppercase text-white/40 mb-1">
                WhatsApp
              </p>
              <p className="text-sm text-white/80">+34 600 000 000</p>
            </a>

            {/* Phone */}
            <a
              href="tel:+34600000000"
              className="border border-white/10 rounded-xl px-6 py-6 hover:border-white/30 transition-colors group"
            >
              <svg
                className="w-5 h-5 text-white/40 group-hover:text-white/70 transition-colors mb-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <p className="text-xs tracking-widest uppercase text-white/40 mb-1">
                Phone
              </p>
              <p className="text-sm text-white/80">+34 600 000 000</p>
            </a>
          </div>

          {/* Send a message form */}
          <div>
            <h2 className="text-sm font-light tracking-[0.2em] uppercase text-white/60 mb-6">
              Send a Message
            </h2>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Name"
                  className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors"
                />
                <input
                  type="email"
                  placeholder="Email"
                  className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors"
                />
              </div>
              <textarea
                placeholder="Message"
                rows={5}
                className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-white/30 transition-colors resize-none"
              />
              <button
                type="submit"
                className="border border-white/40 rounded-lg px-8 py-2.5 text-xs tracking-widest uppercase text-white/70 hover:text-white hover:border-white/70 transition-colors"
              >
                Send
              </button>
            </form>
          </div>
        </section>

        <hr className="border-white/10 mb-24" />

        {/* ═══ Privacy Policy ═══ */}
        <section
          ref={(el) => { sectionRefs.current.privacy = el; }}
          id="privacy"
          className="mb-24"
        >
          <h1 className="text-2xl font-light tracking-[0.3em] uppercase mb-10">
            Privacy Policy
          </h1>

          <div className="space-y-8 text-sm leading-relaxed text-white/60">
            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                1. Data Controller
              </h3>
              <p>
                Black 42 (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is the data controller responsible for
                processing your personal data. You can contact us at{" "}
                <span className="text-white/80">hello@black42.com</span>.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                2. Data We Collect
              </h3>
              <p>
                We may collect the following categories of personal data: name, email
                address, phone number, and any information you provide through our
                contact form. We also collect basic usage data such as IP address,
                browser type, and pages visited.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                3. Lawful Basis for Processing
              </h3>
              <p>
                We process your data based on: (a) your consent, where you have
                provided it; (b) the performance of a contract or pre-contractual
                measures; and (c) our legitimate interests in operating and improving
                our services, provided these do not override your fundamental rights.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                4. How We Use Your Data
              </h3>
              <p>
                Your personal data is used to respond to enquiries, provide our
                services, send relevant communications (with your consent), analyse
                website usage, and comply with legal obligations.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                5. Data Sharing
              </h3>
              <p>
                We do not sell your personal data. We may share data with trusted
                service providers who assist in operating our website and services,
                subject to appropriate data processing agreements. Data may be
                transferred outside the EEA only where adequate safeguards are in
                place.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                6. Data Retention
              </h3>
              <p>
                We retain personal data only for as long as necessary to fulfil the
                purposes for which it was collected, or as required by applicable law.
                Contact form submissions are retained for up to 24 months.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                7. Your Rights
              </h3>
              <p>
                Under the General Data Protection Regulation (GDPR), you have the
                right to: access your personal data; request rectification or erasure;
                restrict or object to processing; data portability; and withdraw
                consent at any time. To exercise these rights, contact us at{" "}
                <span className="text-white/80">hello@black42.com</span>.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                8. Supervisory Authority
              </h3>
              <p>
                You have the right to lodge a complaint with your local data
                protection supervisory authority if you believe your data has been
                processed unlawfully.
              </p>
            </div>

            <p className="text-white/30 text-xs">
              Last updated: April 2026
            </p>
          </div>
        </section>

        <hr className="border-white/10 mb-24" />

        {/* ═══ Terms of Use ═══ */}
        <section
          ref={(el) => { sectionRefs.current.terms = el; }}
          id="terms"
          className="mb-24"
        >
          <h1 className="text-2xl font-light tracking-[0.3em] uppercase mb-10">
            Terms of Use
          </h1>

          <div className="space-y-8 text-sm leading-relaxed text-white/60">
            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                1. Acceptance
              </h3>
              <p>
                By accessing and using this website, you agree to be bound by these
                Terms of Use. If you do not agree, please do not use this website.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                2. Intellectual Property
              </h3>
              <p>
                All content on this website — including text, graphics, logos, and
                software — is the property of Black 42 or its licensors and is
                protected by applicable intellectual property laws. You may not
                reproduce, distribute, or create derivative works without prior
                written consent.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                3. Use of the Website
              </h3>
              <p>
                You agree to use this website only for lawful purposes and in a
                manner that does not infringe the rights of, or restrict the use and
                enjoyment of this website by, any third party.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                4. Limitation of Liability
              </h3>
              <p>
                This website and its content are provided &quot;as is&quot; without warranty
                of any kind, express or implied. Black 42 shall not be liable for
                any direct, indirect, incidental, or consequential damages arising
                from the use of or inability to use this website.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                5. External Links
              </h3>
              <p>
                This website may contain links to third-party websites. We are not
                responsible for the content or privacy practices of those sites.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                6. Modifications
              </h3>
              <p>
                We reserve the right to modify these Terms of Use at any time.
                Continued use of the website after changes constitutes acceptance of
                the revised terms.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                7. Governing Law
              </h3>
              <p>
                These terms are governed by and construed in accordance with the laws
                of the European Union and the applicable national law of the
                jurisdiction in which Black 42 operates.
              </p>
            </div>

            <p className="text-white/30 text-xs">
              Last updated: April 2026
            </p>
          </div>
        </section>

        <hr className="border-white/10 mb-24" />

        {/* ═══ Cookie Policy ═══ */}
        <section
          ref={(el) => { sectionRefs.current.cookies = el; }}
          id="cookies"
          className="mb-16"
        >
          <h1 className="text-2xl font-light tracking-[0.3em] uppercase mb-10">
            Cookie Policy
          </h1>

          <div className="space-y-8 text-sm leading-relaxed text-white/60">
            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                1. What Are Cookies
              </h3>
              <p>
                Cookies are small text files placed on your device when you visit a
                website. They are widely used to make websites work efficiently and
                to provide information to site owners.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                2. Cookies We Use
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-white/80 mb-1">Essential Cookies</p>
                  <p>
                    These cookies are necessary for the website to function and
                    cannot be switched off. They are usually set in response to
                    actions you take, such as setting privacy preferences or
                    filling in forms.
                  </p>
                </div>
                <div>
                  <p className="text-white/80 mb-1">Analytics Cookies</p>
                  <p>
                    These cookies allow us to count visits and traffic sources so
                    we can measure and improve site performance. All information
                    these cookies collect is aggregated and anonymous.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                3. Managing Cookies
              </h3>
              <p>
                You can set your browser to refuse all or some cookies, or to alert
                you when cookies are being sent. If you disable or refuse cookies,
                some parts of this website may become inaccessible or not function
                properly.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                4. Third-Party Cookies
              </h3>
              <p>
                We may use third-party services that set their own cookies to help
                us analyse how our website is used. These third parties have their
                own privacy policies and we have no control over their cookies.
              </p>
            </div>

            <div>
              <h3 className="text-white/80 text-xs tracking-[0.2em] uppercase mb-3">
                5. Changes to This Policy
              </h3>
              <p>
                We may update this Cookie Policy from time to time. Any changes will
                be posted on this page with an updated revision date.
              </p>
            </div>

            <p className="text-white/30 text-xs">
              Last updated: April 2026
            </p>
          </div>
        </section>

        {/* ── Footer ── */}
        <div className="border-t border-white/10 pt-8 text-center">
          <p className="text-white/20 text-xs tracking-widest uppercase">
            &copy; 2026 Black 42. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}
