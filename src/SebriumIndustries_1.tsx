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
    desc: "A student scheduling app that makes school timetables easier to navigate.",
    cta: "View Project ↗",
  },
  {
    id: "02",
    name: "BellBoard",
    logo: "/project-logos/bellboard.svg?v=3",
    href: "https://bellboard.sebrium.com",
    desc: "A school marketplace designed around student buyers and sellers.",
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
    desc: "An online ordering experience for a school meal-prep operation.",
    cta: "View Project ↗",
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
const SERVICES = [
  {
    title: "Custom software",
    description: "Replace repetitive work and disconnected tools with software built around your business.",
    examples: ["Internal tools and dashboards", "Workflow automation", "Business-specific applications"],
    link: "mailto:hello@sebrium.com?subject=Custom%20Software%20Inquiry",
    action: "Discuss your workflow",
    type: "software",
  },
  {
    title: "Web design and development",
    description: "Build a clear, credible online presence that makes it easier for customers to choose your business.",
    examples: ["Business websites", "Landing pages and redesigns", "Online ordering and integrations"],
    link: "/web-design",
    action: "Explore web development",
    type: "web",
  },
  {
    title: "Sebrium products",
    description: "We also build, launch, and improve our own software products for specific communities and needs.",
    examples: ["Dentle", "ScheduleSnap", "BellBoard"],
    link: "#projects",
    action: "Explore our products",
    type: "products",
  },
];

const SOFTWARE_PROCESS = [
  { title: "Discover", desc: "Understand your workflow, the problem, and what success looks like.", outcome: "Clear requirements" },
  { title: "Prototype", desc: "Design a focused solution and validate it with the people who will use it.", outcome: "Working prototype" },
  { title: "Build", desc: "Develop the software, connect the right systems, and test it.", outcome: "Functional product" },
  { title: "Launch & improve", desc: "Deploy, support adoption, and improve based on feedback.", outcome: "Useful, live software" },
];

function Arrow({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`font-accent text-2xl leading-none text-white/50 ${className}`}>→</span>;
}

function ServiceDiagram({ type }: { type: string }) {
  if (type === "web") {
    return <div className="flex h-28 items-center justify-center border-b border-white/25"><WebDevelopmentLogo /></div>;
  }
  if (type === "products") {
    return (
      <div className="flex h-28 items-center gap-2 border-b border-white/25 text-center font-accent text-xs sm:text-sm">
        <div className="flex-1 border border-white/25 px-1 py-4">Problem</div><Arrow/>
        <div className="flex-1 border border-white/25 px-1 py-4">Product</div><Arrow/>
        <div className="flex-1 border border-white/25 bg-[#172e4a] px-1 py-4">Users</div>
      </div>
    );
  }
  return (
    <div className="grid h-28 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-white/25 font-accent text-xs sm:text-sm">
      <div className="grid gap-1 text-center"><div className="border border-white/25 py-1.5">Spreadsheets</div><div className="border border-white/25 py-1.5">Manual work</div></div>
      <Arrow/>
      <div className="border border-white/25 bg-[#172e4a] py-5 text-center">One workflow</div>
    </div>
  );
}

const SebriumIndustries: React.FC = () => {
  return (
    <div className="relative isolate text-[#f6f9ff] font-sans antialiased overflow-x-hidden">
      <BackgroundPaths />
      <nav className="relative z-10 mx-auto flex max-w-[1600px] items-center justify-center px-6 py-6 md:min-h-[88px] md:px-12" aria-label="Main navigation">
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-3 font-accent text-sm font-semibold tracking-[0.04em] md:gap-x-9 md:text-[15px]">
          <a href="#services" className="hover:opacity-60 transition-opacity">Services</a>
          <a href="#projects" className="hover:opacity-60 transition-opacity">Projects</a>
          <a href="#process" className="hover:opacity-60 transition-opacity">Process</a>
          <a href="#about" className="hover:opacity-60 transition-opacity">About</a>
          <a href="#contact" className="hover:opacity-60 transition-opacity">Contact ↗</a>
        </div>
      </nav>

      <main>
        {/* Keep the original logo, morphing text, and animated background. */}
        <header className="relative z-10 flex min-h-[calc(100svh-88px)] items-center justify-center px-6 pb-20 text-center md:px-12 md:pb-28">
          <div className="flex w-full max-w-5xl flex-col items-center">
            <Reveal className="w-full max-w-[800px]">
              <AnimatedLogo />
            </Reveal>
            <h1 className="sr-only">Sebrium builds custom software, websites, and digital products</h1>
            <Reveal delay={180} className="mt-4 flex w-full justify-center">
              <div aria-hidden="true" className="w-full">
                <GooeyText
                  texts={["Custom software.", "Web development.", "Digital products."]}
                  morphTime={2.2}
                  cooldownTime={2}
                  className="mx-auto flex h-14 w-full max-w-4xl items-center justify-center md:h-16"
                  textClassName="w-full whitespace-nowrap px-2 font-sans text-[27px] sm:text-[35px] md:text-[44px] font-semibold leading-none tracking-[-0.035em] text-white"
                />
              </div>
            </Reveal>
            <Reveal delay={250} className="mt-3">
              <p className="mx-auto max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
                We build technology that helps businesses work better.
              </p>
            </Reveal>
            <Reveal delay={400} className="mt-8 flex flex-wrap justify-center gap-4">
              <a href="#contact" className="font-accent border border-white bg-white px-7 py-4 text-[15px] font-semibold uppercase tracking-[0.08em] text-[#101318] transition-transform hover:-translate-y-1">Discuss a project ↗</a>
              <a href="#projects" className="font-accent border border-white px-7 py-4 text-[15px] font-semibold uppercase tracking-[0.08em] transition-transform hover:-translate-y-1">See our work ↗</a>
            </Reveal>
          </div>
        </header>

        {/* Service branches */}
        <section id="services" className="relative z-10 mx-auto max-w-[1600px] scroll-mt-8 px-6 py-20 md:px-12 md:py-28">
          <Reveal>
            <h2 className="font-accent text-4xl font-semibold tracking-[0.04em] md:text-6xl">What we do</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/80">One software company. Three ways we turn ideas and business needs into working technology.</p>
          </Reveal>
          <Reveal delay={100} className="mt-10">
            <div className="mx-auto w-fit border border-white/50 bg-[#0c192b] px-7 py-4 text-center font-accent text-lg font-semibold tracking-[0.08em]">SEBRIUM INDUSTRIES</div>
            <div className="mx-auto h-8 w-px bg-white/25" aria-hidden="true" />
            <div className="relative grid gap-5 md:grid-cols-3 md:gap-6">
              <div className="absolute left-[16.666%] right-[16.666%] top-0 hidden h-px bg-white/25 md:block" aria-hidden="true" />
              {SERVICES.map((service) => (
                <div key={service.title} className="relative flex flex-col md:pt-8">
                  <div className="absolute left-1/2 top-0 hidden h-8 w-px bg-white/25 md:block" aria-hidden="true" />
                  <article className="flex h-full flex-col border border-white/25 bg-[#0c192b] p-6 transition-all duration-300 hover:border-white/60 md:p-7">
                    <ServiceDiagram type={service.type}/>
                    <h3 className="mt-6 font-accent text-2xl font-semibold leading-tight">{service.title}</h3>
                    <p className="mt-3 min-h-[76px] leading-relaxed text-white/80">{service.description}</p>
                    <ul className="mb-6 mt-5 flex-1 text-sm">
                      {service.examples.map(example => <li key={example} className="flex items-center gap-3 border-t border-white/25 py-3"><span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-white/70"/>{example}</li>)}
                    </ul>
                    <a href={service.link} className="font-accent inline-block w-fit border-b border-white/50 pb-1 font-semibold hover:opacity-70">{service.action} ↗</a>
                  </article>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Featured build and product evidence */}
        <section id="projects" className="relative z-10 mx-auto max-w-[1600px] scroll-mt-8 px-6 py-20 md:px-12 md:py-28">
          <Reveal>
            <h2 className="font-accent text-4xl font-semibold tracking-[0.04em] md:text-6xl">Built by Sebrium</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/80">Real projects, from everyday student tools to software used by a growing dental education community.</p>
          </Reveal>
          <Reveal delay={100} className="mt-10">
            <article className="grid border border-white/25 bg-[#0c192b] lg:grid-cols-[1.04fr_0.96fr]">
              <div className="p-7 sm:p-10 lg:p-12">
                <div className="font-accent text-sm font-semibold uppercase tracking-[0.12em] text-white/70">Featured product · Dental education</div>
                <h3 className="mt-4 inline-flex items-center gap-4 text-[2.5rem] font-normal leading-none text-white md:gap-5 md:text-[3.1rem]" style={{ fontFamily: '"Story Script", cursive' }}><span className="grid h-16 w-16 shrink-0 place-items-center rounded-[13px] bg-[#067f73] md:h-20 md:w-20 md:rounded-2xl" aria-hidden="true"><svg className="h-[62.5%] w-[62.5%]" viewBox="0 0 32 32" focusable="false"><path fill="#fff" d="M10.4 3.8c2.1 0 3.5 1.1 5.6 1.1s3.5-1.1 5.6-1.1c3.9 0 6.5 3.2 6 7.6-.3 2.6-1.4 4.6-2.5 6.5-1 1.8-1.4 3.7-1.8 5.8-.5 2.6-1.3 5.5-3.3 5.5-1.5 0-1.9-2.2-2.4-4.6-.4-1.9-.7-3.4-1.6-3.4s-1.2 1.5-1.6 3.4c-.5 2.4-.9 4.6-2.4 4.6-2 0-2.8-2.9-3.3-5.5-.4-2.1-.8-4-1.8-5.8-1.1-1.9-2.2-3.9-2.5-6.5-.5-4.4 2.1-7.6 6-7.6Z"/></svg></span><span>Dentle</span></h3>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">A daily diagnostic puzzle for dental students and professionals. Players work through a clinical case, unlock clues, and learn the reasoning behind the answer.</p>
                <div className="mt-8 grid grid-cols-2 border-y border-white/25">
                  <div className="border-r border-white/25 py-6 pr-4">
                    <div className="font-accent text-5xl font-semibold tracking-[-0.04em] md:text-6xl">700+</div>
                    <p className="mt-2 text-sm text-white/75">Users reached<br/>by December 2026</p>
                  </div>
                  <div className="py-6 pl-5">
                    <div className="font-accent text-5xl font-semibold tracking-[-0.04em] md:text-6xl">6</div>
                    <p className="mt-2 text-sm text-white/75">Attempts per<br/>daily challenge</p>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-relaxed text-white/75">From an idea to a live learning product built for a real audience.</p>
                <a href="https://dentle.sebrium.com" target="_blank" rel="noopener noreferrer" className="font-accent mt-7 inline-block border border-white bg-white px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#101318] transition-transform hover:-translate-y-1">Explore Dentle ↗</a>
              </div>
              <div className="flex flex-col justify-center border-t border-white/25 bg-[#10223a] p-7 sm:p-10 lg:border-l lg:border-t-0">
                <h4 className="font-accent text-sm font-semibold uppercase tracking-[0.12em] text-white/75">The learning loop</h4>
                <div className="mt-6 border border-white/25 bg-[#0c192b] p-5">
                  <p className="font-accent text-xs font-semibold tracking-[0.12em] text-white/60">DAILY CASE</p>
                  <p className="mt-3 text-lg font-medium">Read a clinical scenario.</p>
                  <div className="mt-4 h-1 w-full bg-white/20"/><div className="mt-2 h-1 w-4/5 bg-white/20"/>
                </div>
                <div className="flex h-10 items-center justify-center" aria-hidden="true"><span className="text-xl text-white/50">↓</span></div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="border border-white/25 bg-[#0c192b] p-4 text-center">
                    <p className="font-accent text-sm font-semibold">Make a guess</p>
                    <div className="mx-auto mt-3 flex max-w-[130px] justify-center gap-1" aria-hidden="true">{Array.from({length:6}, (_,i)=><span key={i} className={`aspect-square w-3.5 border border-white/40 ${i===0?"bg-white/70":""}`}/>)}</div>
                  </div>
                  <Arrow/>
                  <div className="border border-white/25 bg-[#0c192b] p-4 text-center">
                    <p className="font-accent text-sm font-semibold">Unlock clues</p>
                    <div className="mx-auto mt-3 max-w-[90px]" aria-hidden="true"><div className="h-1 bg-white/45"/><div className="mt-1.5 h-1 w-3/4 bg-white/25"/></div>
                  </div>
                </div>
                <p className="mt-2 text-center text-xs text-white/65">Incorrect guesses reveal more information.</p>
                <div className="flex h-9 items-center justify-center" aria-hidden="true"><span className="text-xl text-white/50">↓</span></div>
                <div className="border border-white/50 bg-[#172e4a] p-5 text-center"><p className="font-accent text-lg font-semibold">Learn the explanation</p><p className="mt-1 text-sm text-white/75">Understand the diagnosis and clinical reasoning.</p></div>
              </div>
            </article>
          </Reveal>
          <div className="mt-6 grid items-stretch gap-6 md:grid-cols-3">
            {PROJECTS.filter(p=>p.logo!==null).map((p, i) => (
              <Reveal key={p.id} delay={i * 100} className="h-full">
                <article className="group flex h-full flex-col border border-white/25 bg-[#0c192b] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-white/60 hover:bg-[#172e4a]">
                  <div className="flex h-24 items-center justify-center border-b border-white/25 pb-5">
                    <img src={p.logo!} alt={p.name} className={`max-h-16 w-auto max-w-[190px] object-contain ${p.name === "Crusader Kitchen" ? "" : "invert"}`}/>
                  </div>
                  <h3 className="mt-5 font-accent text-xl font-semibold">{p.name}</h3>
                  <p className="mt-2 flex-1 leading-relaxed text-white/75">{p.desc}</p>
                  <a href={p.href} className="font-accent mt-6 w-fit border-b border-white/50 pb-1 font-semibold hover:opacity-70">{p.cta}</a>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Visual, end-to-end software delivery process */}
        <section id="process" className="relative z-10 mx-auto max-w-[1600px] scroll-mt-8 px-6 py-20 md:px-12 md:py-28">
          <Reveal>
            <h2 className="font-accent text-4xl font-semibold tracking-[0.04em] md:text-6xl">How we work</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/80">Start with the problem, not the technology. We develop practical software and improve it with feedback.</p>
          </Reveal>
          <div className="mt-10 grid gap-4 lg:grid-cols-4 lg:gap-5">
            {SOFTWARE_PROCESS.map((step, i) => (
              <Reveal key={step.title} delay={i*100} className="relative h-full">
                <article className="relative flex h-full flex-col border border-white/25 bg-[#0c192b] p-6">
                  <div className="font-accent mb-4 flex h-10 w-10 items-center justify-center border border-white/50 text-lg font-semibold">{i+1}</div>
                  <h3 className="font-accent text-2xl font-semibold">{step.title}</h3>
                  <p className="mt-3 flex-1 leading-relaxed text-white/75">{step.desc}</p>
                  <div className="mt-6 border-t border-white/25 pt-3 font-accent text-sm font-semibold text-white/90">{step.outcome}</div>
                </article>
                {i<SOFTWARE_PROCESS.length-1&&<span aria-hidden="true" className="absolute -bottom-4 left-1/2 z-10 text-white/80 lg:-right-[17px] lg:bottom-auto lg:left-auto lg:top-1/2 lg:-translate-y-1/2"><span className="lg:hidden">↓</span><span className="hidden lg:inline">→</span></span>}
              </Reveal>
            ))}
          </div>
          <Reveal delay={100} className="mt-9 grid gap-6 border border-white/25 bg-[#0c192b] p-6 md:grid-cols-[1fr_auto_1fr] md:items-center md:p-9">
            <div><p className="font-accent text-sm font-semibold uppercase tracking-[0.12em] text-white/60">Before</p><h3 className="mt-2 text-xl font-semibold">Disconnected processes</h3><div className="mt-4 flex flex-wrap gap-2">{["Manual entry", "Separate tools", "Repetitive tasks"].map(x=><span key={x} className="border border-white/25 px-3 py-2 text-sm">{x}</span>)}</div></div>
            <div className="text-center text-3xl text-white/60"><span className="md:hidden" aria-hidden="true">↓</span><span className="hidden md:inline" aria-hidden="true">→</span></div>
            <div><p className="font-accent text-sm font-semibold uppercase tracking-[0.12em] text-white/60">After</p><h3 className="mt-2 text-xl font-semibold">A unified workflow</h3><div className="mt-4 grid gap-2 border border-white/40 bg-[#172e4a] p-3 sm:grid-cols-3"><span className="text-center text-sm">Capture</span><span className="border-t border-white/25 pt-2 text-center text-sm sm:border-l sm:border-t-0 sm:pt-0">Process</span><span className="border-t border-white/25 pt-2 text-center text-sm sm:border-l sm:border-t-0 sm:pt-0">Act</span></div></div>
          </Reveal>
        </section>

        {/* About and company history */}
        <section id="about" className="relative z-10 mx-auto grid max-w-[1600px] scroll-mt-8 gap-12 px-6 py-20 md:grid-cols-[1fr_1fr] md:px-12 md:py-28">
          <Reveal>
            <h2 className="font-accent text-4xl font-semibold tracking-[0.04em] md:text-6xl">About Sebrium</h2>
            <BlurText as="p" text="A software company focused on solving real problems." className="mt-8 text-3xl font-medium leading-[1.08] tracking-[-0.03em] md:text-5xl"/>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">Sebrium began with website development and has grown into a home for custom software, digital products, and independent ventures. We work directly with businesses, learn how they operate, and build technology around their needs.</p>
            <a href="#contact" className="font-accent mt-6 inline-block border-b border-white/50 pb-1 font-semibold hover:opacity-70">Work with Sebrium ↗</a>
          </Reveal>
          <div id="timeline" className="scroll-mt-8 border-l border-white/25 pl-6 md:pl-10">
            <h3 className="font-accent mb-5 text-2xl font-semibold">Our story</h3>
            {[
              { date: "2025", title: "Started with web development", desc: "Building websites for businesses and creators." },
              { date: "2026", title: "Launched student software", desc: "ScheduleSnap and BellBoard addressed everyday student needs." },
              { date: "2026", title: "Built Dentle", desc: "A daily dental learning product that reached 700+ users by December." },
              { date: "Today", title: "Building business software and products", desc: "Helping businesses identify problems and turn them into focused software solutions." },
            ].map((item,i)=><Reveal key={item.title} delay={i*100}><div className="relative grid grid-cols-[65px_1fr] gap-4 border-b border-white/25 py-5"><span className="absolute -left-[29px] top-7 h-2 w-2 bg-white md:-left-[45px]" aria-hidden="true"/><div className="font-accent font-semibold">{item.date}</div><div><h4 className="font-medium">{item.title}</h4><p className="mt-1 text-sm leading-relaxed text-white/75">{item.desc}</p></div></div></Reveal>)}
          </div>
        </section>

        <section id="contact" className="relative z-10 mx-auto max-w-[1600px] scroll-mt-8 px-6 py-16 md:px-12 md:py-24">
          <Reveal className="border border-white/25 bg-[#10223a] p-8 md:p-12">
            <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <h2 className="font-accent max-w-3xl text-4xl font-semibold leading-tight tracking-[0.02em] md:text-6xl">Have a problem worth solving?</h2>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">Tell us how your business works, what is slowing you down, or what you want to build. We'll start with a conversation.</p>
              </div>
              <div className="flex flex-col items-start gap-5">
                <a href="mailto:hello@sebrium.com?subject=Sebrium%20Project%20Inquiry" className="font-accent border border-white bg-white px-7 py-4 text-center text-[15px] font-semibold uppercase tracking-[0.08em] text-[#101318] transition-transform hover:-translate-y-1">Start a conversation ↗</a>
                <a href="mailto:hello@sebrium.com" className="font-accent border-b border-white/25 pb-1 text-sm font-semibold hover:opacity-60">hello@sebrium.com</a>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer
        leftLinks={[
          { href: "#services", label: "Services" },
          { href: "#projects", label: "Projects" },
          { href: "/web-design", label: "Web Development" },
          { href: "#process", label: "Process" },
        ]}
        rightLinks={[
          { href: "#about", label: "About" },
          { href: "#contact", label: "Contact" },
          { href: "mailto:hello@sebrium.com", label: "Email" },
        ]}
        copyrightText="Sebrium 2026. All Rights Reserved"
        barCount={23}
      />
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
