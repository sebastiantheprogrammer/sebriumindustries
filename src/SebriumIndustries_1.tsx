import React, { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import BackgroundPaths from "./components/ui/background-paths";
import Footer from "./components/ui/animated-footer";
import GooeyText from "./components/ui/gooey-text-morphing";

/**
 * ---------------------------------------------------------------------------
 *  BlurText
 * ---------------------------------------------------------------------------
 *  Recreates the runtime.studio scroll effect: text starts blurred / faded /
 *  slightly shifted down, and "snaps" into sharp focus word-by-word as it
 *  scrolls into the viewport. Uses an IntersectionObserver (no scroll-jank)
 *  plus a small stagger delay per word.
 * ---------------------------------------------------------------------------
 */
interface BlurTextProps {
  text: string;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  delay?: number; // ms, base delay before the group starts animating
  stagger?: number; // ms, delay added per word
}

const BlurText: React.FC<BlurTextProps> = ({
  text,
  as = "span",
  className = "",
  delay = 0,
  stagger = 45,
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as as any;

  return (
    <Tag ref={ref as any} className={className}>
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block will-change-[filter,opacity,transform]"
          style={{
            filter: visible ? "blur(0px)" : "blur(10px)",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0px)" : "translateY(14px)",
            transition: "filter 0.7s ease, opacity 0.7s ease, transform 0.7s ease",
            transitionDelay: `${delay + i * stagger}ms`,
          }}
        >
          {word}
          {i !== words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
};

/**
 * ---------------------------------------------------------------------------
 *  Reveal — generic fade/translate-up on scroll (for non-text blocks)
 * ---------------------------------------------------------------------------
 */
const Reveal: React.FC<{ children: ReactNode; className?: string; delay?: number }> = ({
  children,
  className = "",
  delay = 0,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: active ? 1 : 0,
        transform: active ? "translateY(0px)" : "translateY(40px)",
        transition: `opacity 0.8s ease ${delay}ms, transform 0.8s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
};

function WebDevelopmentLogo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      el.src = "/project-logos/webdev.mp4";
      el.play().catch(() => { /* Keep the poster when autoplay is disabled. */ });
    }, { threshold: 0.6 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <video ref={ref} muted playsInline preload="none" poster="/project-logos/webdev.webp"
      aria-label="Sebrium Web Development" width={800} height={320}
      className="pointer-events-none w-full max-w-[280px] shrink-0 mix-blend-screen" />
  );
}

function AnimatedLogo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [useAnimatedImage, setUseAnimatedImage] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const logoFilter = "invert(1) hue-rotate(180deg)";

  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Safari can decode VP9 without preserving the alpha channel. Use a
    // genuinely transparent animated WebP on Apple browsers instead.
    const appleBrowser = /Apple/i.test(navigator.vendor) || /iPad|iPhone|iPod/i.test(navigator.userAgent);
    const supportsAlphaVideo = !appleBrowser && Boolean(el.canPlayType('video/webm; codecs="vp9"'));
    if (!supportsAlphaVideo) {
      setUseAnimatedImage(true);
      return;
    }

    let cancelled = false;
    el.src = "/Sebrium-Transparent.webm";
    el.play().catch(() => {
      if (!cancelled) {
        setPlaying(false);
        setUseAnimatedImage(true);
      }
    });
    return () => {
      cancelled = true;
      el.pause();
    };
  }, []);

  const imagePlaying = useAnimatedImage && imageLoaded;

  return (
    <div className="relative h-[140px] sm:h-[180px] md:h-[230px] lg:h-[280px]" role="img" aria-label="Sebrium Industries">
      <img src="/Sebrium-Still.webp" alt="" className="absolute left-0 top-1/2 w-full -translate-y-1/2"
        style={{ filter: logoFilter, opacity: playing || imagePlaying ? 0 : 1 }} />
      {useAnimatedImage && (
        <img src="/Sebrium-Transparent-Apple.webp?v=1" alt="" aria-hidden="true"
          className="absolute left-0 top-1/2 w-full -translate-y-1/2"
          style={{ filter: logoFilter, opacity: imageLoaded ? 1 : 0 }}
          onLoad={() => setImageLoaded(true)}
          onError={() => { setImageLoaded(false); setUseAnimatedImage(false); }} />
      )}
      <video ref={video} muted playsInline preload="none" aria-hidden="true"
        className="absolute left-0 top-1/2 w-full -translate-y-1/2"
        style={{ filter: logoFilter, opacity: playing && !imagePlaying ? 1 : 0 }}
        onPlaying={() => setPlaying(true)} onEnded={() => setPlaying(false)}
        onError={() => { setPlaying(false); setUseAnimatedImage(true); }} />
    </div>
  );
}

/**
 * ---------------------------------------------------------------------------
 *  Data
 * ---------------------------------------------------------------------------
 */
const PROJECTS = [
  {
    id: "01",
    name: "ScheduleSnap",
    logo: "/project-logos/schedulesnap.svg?v=3",
    href: "https://schedulesnap.sebrium.com",
    desc: "Turn your school schedule into a clean app.",
    cta: "View Project ↗",
  },
  {
    id: "02",
    name: "BellBoard",
    logo: "/project-logos/bellboard.svg?v=3",
    href: "https://bellboard.sebrium.com",
    desc: "A school marketplace platform for students.",
    cta: "View Project ↗",
  },
  {
    id: "03",
    name: "Sebrium Web Development",
    logo: null,
    href: "/web-design",
    desc: "Professional websites, landing pages, and redesigns for businesses.",
    cta: "View Service ↗",
  },
  {
    id: "04",
    name: "Crusader Kitchen",
    logo: "/project-logos/crusader-kitchen.png",
    href: "https://www.crusaderkitchen.com/",
    desc: "Fresh weekly meal prep with online ordering for high-protein meals.",
    cta: "View Project ↗",
  },
];

const TIMELINE = [
  {
    year: "2025",
    title: "Started with web design",
    desc: "Building clean websites for businesses, brands, and creators.",
  },
  {
    year: "2026",
    title: "Built ScheduleSnap",
    desc: "A better way for students to view schedules.",
  },
  {
    year: "2026",
    title: "Built BellBoard",
    desc: "A safer way for students to buy and sell.",
  },
  {
    year: "Future",
    title: "Sebrium Software",
    desc: "More products, sharper websites, and useful digital tools.",
  },
];

const WEB_DESIGN_SERVICES = [
  "Business websites and brand sites",
  "Landing pages for offers, products, and launches",
  "Website redesigns for outdated or unclear sites",
  "SEO-ready page structure and metadata",
  "Responsive builds for mobile, tablet, and desktop",
  "Launch support, handoff, and simple upkeep",
];

const WEB_DESIGN_PACKAGES = [
  {
    name: "Starter Site",
    desc: "A clean single-page website for a business, creator, or new offer.",
    details: ["1 page", "Responsive design", "Contact CTA", "Basic SEO setup"],
  },
  {
    name: "Business Site",
    desc: "A sharper multi-section site for businesses that need more trust and clarity.",
    details: ["3-5 sections", "Service copy", "Lead-focused layout", "Launch support"],
  },
  {
    name: "Custom Build",
    desc: "A more involved website or product-facing page built around your workflow.",
    details: ["Custom scope", "Advanced layout", "Product-minded structure", "Ongoing support options"],
  },
];

const WEB_DESIGN_PROCESS = [
  {
    title: "Direction",
    desc: "We define what the website needs to do, who it is for, and what action visitors should take.",
  },
  {
    title: "Design",
    desc: "The visual system, layout, and copy are shaped around credibility, clarity, and conversion.",
  },
  {
    title: "Build",
    desc: "The site is built responsive, fast, SEO-aware, and ready to launch without unnecessary clutter.",
  },
  {
    title: "Launch",
    desc: "Final polish, deployment support, and handoff so the site is easy to use after it goes live.",
  },
];

/**
 * ---------------------------------------------------------------------------
 *  Page
 * ---------------------------------------------------------------------------
 */
const SebriumIndustries: React.FC = () => {
  return (
    <div className="relative isolate text-[#f6f9ff] font-sans antialiased overflow-x-hidden">
      <BackgroundPaths />
      {/* NAV */}
      <nav className="relative z-10 flex items-center justify-center px-6 md:px-12 py-6 md:min-h-[88px]">
        <div className="hidden md:flex gap-9 font-accent text-[15px] font-semibold tracking-[0.04em]">
          <a href="#projects" className="hover:opacity-60 transition-opacity">Projects</a>
          <a href="/web-design" className="hover:opacity-60 transition-opacity">Web Design</a>
          <a href="#about" className="hover:opacity-60 transition-opacity">About</a>
          <a href="#timeline" className="hover:opacity-60 transition-opacity">Timeline</a>
          <a href="#contact" className="hover:opacity-60 transition-opacity">Contact</a>
        </div>
      </nav>

      {/* HERO */}
      <header className="relative z-10 min-h-screen flex items-center justify-center px-6 md:px-12 pt-16 md:pt-20 pb-20 text-center">
        <div className="w-full max-w-5xl flex flex-col items-center">
          <Reveal className="w-full">
            <AnimatedLogo />
          </Reveal>
          <Reveal delay={120}>
            <p className="mt-5 font-accent text-[15px] font-semibold uppercase tracking-[0.16em] text-white">
              Pronounced /Seb ree um/
            </p>
          </Reveal>
          <Reveal delay={250} className="mt-8 flex w-full justify-center">
            <GooeyText
              texts={[
                "Software ventures built to ship.",
                "Digital products made to scale.",
                "Useful tools designed to last.",
              ]}
              morphTime={2.2}
              cooldownTime={2}
              className="mx-auto flex h-14 w-full max-w-4xl items-center justify-center md:h-16"
              textClassName="w-full whitespace-nowrap px-4 font-sans text-[22px] sm:text-[30px] md:text-[34px] font-semibold leading-none tracking-[-0.02em] text-white"
            />
          </Reveal>

          <Reveal delay={500} className="mt-10 flex flex-wrap justify-center gap-5">
            <a
              href="#projects"
              className="font-accent px-7 py-4 text-[15px] font-semibold uppercase tracking-[0.08em] border border-white bg-white text-[#101318] transition-transform hover:-translate-y-1"
            >
              Explore Projects ↗
            </a>
            <a
              href="#contact"
              className="font-accent px-7 py-4 text-[15px] font-semibold uppercase tracking-[0.08em] border border-white transition-transform hover:-translate-y-1"
            >
              Contact ↗
            </a>
          </Reveal>
        </div>
      </header>

      {/* ABOUT */}
      <section id="about" className="relative z-10 grid md:grid-cols-2 gap-16 md:gap-20 px-6 md:px-12 py-24">
        <Reveal>
          <h2 className="font-accent text-4xl md:text-6xl font-semibold tracking-[0.04em] mb-8">
            About
          </h2>
          <BlurText
            as="p"
            text="Sebrium is the umbrella company for software, SaaS products, and digital ventures."
            className="text-3xl md:text-5xl font-medium leading-[1.08] tracking-[-0.03em]"
          />
        </Reveal>

        <div className="border-l border-white/25 pl-10 md:pl-16">
          {[
            "Focused on useful products that solve real problems.",
            "From idea to execution.",
            "Always experimenting. Always building.",
          ].map((item, i) => (
            <Reveal key={i} delay={i * 120}>
              <div className="py-7 border-b border-white/25 text-lg">{item}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="relative z-10 overflow-hidden text-[#f6f9ff] px-6 md:px-12 py-24">
        <div className="relative z-10">
        <h2 className="font-accent text-4xl md:text-6xl font-semibold tracking-[0.04em] mb-12">
          Projects
        </h2>

        <div className="grid items-stretch gap-7 md:grid-cols-2">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.id} delay={i * 120} className="h-full">
              <div className="group flex h-full min-h-[320px] flex-col items-center justify-between border border-white/25 bg-[#0c192b] p-8 text-center transition-all duration-300 hover:-translate-y-2 hover:bg-[#172e4a] hover:border-white/60">
                <div className="flex w-full flex-1 flex-col items-center justify-center">
                  <div className="flex h-16 w-full items-center justify-center">
                  {p.logo ? <img
                    src={p.logo}
                    alt={p.name}
                    className={`h-10 w-auto max-w-[180px] object-contain transition duration-300 sm:h-12 sm:max-w-[220px] md:h-14 md:max-w-[230px] ${p.name === "Crusader Kitchen" ? "" : "invert"}`}
                  /> : (
                    <WebDevelopmentLogo />
                  )}
                  </div>
                  <p className="mt-7 max-w-[260px] leading-relaxed">{p.desc}</p>
                </div>
                <a href={p.href} className="font-accent mt-6 inline-block text-[15px] font-semibold tracking-[0.04em] hover:opacity-70 transition-opacity">
                  {p.cta}
                </a>
              </div>
            </Reveal>
          ))}
        </div>
        </div>
      </section>

      {/* WEB DESIGN TEASER */}
      <section className="relative z-10 grid gap-12 px-6 py-24 md:grid-cols-[1fr_0.9fr] md:px-12">
        <Reveal>
          <h2 className="font-accent text-[clamp(1.65rem,8vw,2.25rem)] md:text-[clamp(2rem,4.3vw,3.75rem)] leading-tight font-semibold tracking-[0.04em] mb-8">
            Web Design and Development
          </h2>
          <BlurText
            as="p"
            text="Websites for businesses that need to look credible and ship fast."
            className="text-3xl md:text-6xl font-medium leading-[1.02] tracking-[-0.04em]"
          />
          <p className="mt-8 max-w-2xl text-lg leading-relaxed">
            Sebrium handles website projects, redesigns, and landing pages with a clean visual direction and a product-minded build process.
          </p>
          <a
            href="/web-design"
            className="font-accent mt-10 inline-block border border-white bg-white px-7 py-4 text-[15px] font-semibold uppercase tracking-[0.08em] text-[#101318] transition-transform hover:-translate-y-1"
          >
            View Web Design and Development ↗
          </a>
        </Reveal>

        <Reveal delay={150} className="border border-white/25 bg-[#0c192b] p-7 md:p-9">
          <div className="font-accent mb-7 text-[15px] font-semibold uppercase tracking-[0.12em]">
            Built For
          </div>
          <div className="grid gap-0">
            {[
              "Local businesses that need a sharper online presence.",
              "Founders launching a product, offer, or service.",
              "Teams replacing an outdated or unclear website.",
            ].map((item) => (
              <div key={item} className="border-b border-white/25 py-4 text-lg last:border-b-0">
                {item}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* TIMELINE */}
      <section id="timeline" className="relative z-10 border-b border-white/25 px-6 md:px-12 py-24">
        <h2 className="font-accent text-4xl md:text-6xl font-semibold tracking-[0.04em] mb-10">
          Timeline
        </h2>

        {TIMELINE.map((t, i) => (
          <Reveal key={i} delay={i * 100}>
            <div className="grid grid-cols-[100px_1fr] md:grid-cols-[180px_1fr] py-7 border-b border-white/25">
              <div className="font-accent text-xl md:text-2xl font-semibold">{t.year}</div>
              <div>
                <h3 className="text-lg md:text-xl mb-2 font-medium">{t.title}</h3>
                <p>{t.desc}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative z-10 grid md:grid-cols-2 gap-12 items-end px-6 md:px-12 py-24">
        <Reveal>
          <BlurText
            as="h2"
            text="Contact"
            className="font-accent text-4xl md:text-6xl font-semibold tracking-[0.04em]"
          />
        </Reveal>

        <Reveal delay={150}>
          <a
            href="mailto:hello@sebrium.com"
            className="font-accent text-2xl font-semibold border-b border-white/25 pb-2 w-fit inline-block hover:opacity-60 transition-opacity"
          >
            hello@sebrium.com ↗
          </a>
        </Reveal>
      </section>

      <Footer
        leftLinks={[
          { href: "#projects", label: "Projects" },
          { href: "/web-design", label: "Web Design" },
          { href: "#about", label: "About" },
          { href: "#timeline", label: "Timeline" },
        ]}
        rightLinks={[
          { href: "#contact", label: "Contact" },
          { href: "mailto:hello@sebrium.com", label: "Email" },
        ]}
        copyrightText="Sebrium 2026. All Rights Reserved"
        barCount={23}
      />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-18px); }
        }
      `}</style>
    </div>
  );
};

export const WebDesignPage: React.FC = () => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Web Development | Sebrium";
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <div className="relative isolate text-[#f6f9ff] font-sans antialiased overflow-x-hidden">
      <BackgroundPaths />

      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6">
        <a href="/" className="flex items-center gap-3" aria-label="Back to Sebrium home">
          <img
            src="/SIsebriumindustries.svg"
            alt="Sebrium"
            className="hidden h-10 w-auto invert md:block"
          />
        </a>

        <div className="hidden md:flex gap-9 font-accent text-[15px] font-semibold tracking-[0.04em]">
          <a href="/#projects" className="hover:opacity-60 transition-opacity">Projects</a>
          <a href="/web-design" className="hover:opacity-60 transition-opacity">Web Design</a>
          <a href="/#about" className="hover:opacity-60 transition-opacity">About</a>
          <a href="/#timeline" className="hover:opacity-60 transition-opacity">Timeline</a>
          <a href="/#contact" className="hover:opacity-60 transition-opacity">Contact</a>
        </div>
      </nav>

      <main>
        <section className="relative z-10 grid min-h-[calc(100vh-96px)] gap-12 px-6 pb-24 pt-16 md:grid-cols-[1.1fr_0.9fr] md:px-12 md:pt-24">
          <Reveal>
            <a
              href="/"
              className="font-accent mb-10 inline-block text-[15px] font-semibold uppercase tracking-[0.12em] hover:opacity-60 md:hidden"
            >
              ← Sebrium
            </a>
            <div className="font-accent mb-8 text-[15px] font-semibold uppercase tracking-[0.16em]">
              Web Design Agency
            </div>
            <BlurText
              as="h1"
              text="Still need a website?"
              className="text-5xl font-medium leading-[0.96] tracking-[-0.05em] md:text-8xl"
            />
            <p className="mt-8 max-w-2xl text-lg leading-relaxed md:text-xl">
              Sebrium builds clean, fast, credible websites for businesses that need more than a template. We design around clarity, trust, and getting visitors to take action.
            </p>
            <p className="mt-5 max-w-2xl leading-relaxed">
              Ozone Designs is now part of Sebrium. New website projects, redesigns, and landing pages are handled here with a stronger product-minded process.
            </p>
            <div className="mt-10 flex flex-wrap gap-5">
              <a
                href="#inquiry"
                className="font-accent border border-white bg-white px-7 py-4 text-[15px] font-semibold uppercase tracking-[0.08em] text-[#101318] transition-transform hover:-translate-y-1"
              >
                Start a Website ↗
              </a>
              <a
                href="#packages"
                className="font-accent border border-white/25 px-7 py-4 text-[15px] font-semibold uppercase tracking-[0.08em] transition-transform hover:-translate-y-1"
              >
                View Options ↗
              </a>
            </div>
          </Reveal>

          <Reveal delay={150} className="grid content-between border border-white/25 bg-[#0c192b] p-7 md:p-9">
            <div>
              <div className="font-accent mb-7 text-[15px] font-semibold uppercase tracking-[0.12em]">
                What We Build
              </div>
              <div className="grid gap-0">
                {WEB_DESIGN_SERVICES.map((service) => (
                  <div key={service} className="border-b border-white/25 py-4 text-lg last:border-b-0">
                    {service}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        <section id="packages" className="relative z-10 px-6 py-24 md:px-12">
          <Reveal>
            <h2 className="font-accent mb-8 text-4xl font-semibold tracking-[0.04em] md:text-6xl">
              Website Options
            </h2>
          </Reveal>
          <div className="grid gap-7 md:grid-cols-3">
            {WEB_DESIGN_PACKAGES.map((pack, i) => (
              <Reveal key={pack.name} delay={i * 120}>
                <div className="flex min-h-[360px] flex-col justify-between border border-white/25 bg-[#0c192b] p-7 transition-all duration-300 hover:-translate-y-2 hover:bg-[#172e4a] hover:border-white/60">
                  <div>
                    <h3 className="text-3xl font-medium tracking-[-0.03em]">{pack.name}</h3>
                    <p className="mt-5 leading-relaxed">{pack.desc}</p>
                  </div>
                  <div className="mt-8">
                    {pack.details.map((detail) => (
                      <div key={detail} className="border-t border-current py-3">
                        {detail}
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="relative z-10 grid gap-10 px-6 py-24 md:grid-cols-[0.7fr_1.3fr] md:px-12">
          <Reveal>
            <h2 className="font-accent text-4xl font-semibold tracking-[0.04em] md:text-6xl">
              Process
            </h2>
          </Reveal>
          <div>
            {WEB_DESIGN_PROCESS.map((item, i) => (
              <Reveal key={item.title} delay={i * 100}>
                <div className="border-b border-white/25 py-7">
                  <h3 className="text-2xl font-medium tracking-[-0.02em]">{item.title}</h3>
                  <p className="mt-3 max-w-3xl leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="inquiry" className="relative z-10 px-6 py-24 md:px-12">
          <Reveal delay={150} className="border border-white/25 bg-[#10223a] p-8 text-white md:p-12">
            <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <div className="font-accent mb-6 text-[15px] font-semibold uppercase tracking-[0.16em]">
                  Start a Website
                </div>
                <h2 className="max-w-4xl text-4xl font-medium leading-[1.02] tracking-[-0.04em] md:text-6xl">
                  Need a cleaner, sharper website for your business?
                </h2>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed">
                  Send a quick note with what you need, what the site is for, and when you want to launch.
                </p>
              </div>
              <a
                href="mailto:hello@sebrium.com?subject=Website%20Project%20Inquiry"
                className="font-accent inline-block border border-white px-7 py-4 text-center text-[15px] font-semibold uppercase tracking-[0.08em] transition-transform hover:-translate-y-1"
              >
                Email Sebrium ↗
              </a>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer
        leftLinks={[
          { href: "/#projects", label: "Projects" },
          { href: "/web-design", label: "Web Design" },
          { href: "/#about", label: "About" },
          { href: "/#timeline", label: "Timeline" },
        ]}
        rightLinks={[
          { href: "/#contact", label: "Contact" },
          { href: "mailto:hello@sebrium.com", label: "Email" },
        ]}
        copyrightText="Sebrium 2026. All Rights Reserved"
        barCount={23}
      />
    </div>
  );
};

export default SebriumIndustries;
