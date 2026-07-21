"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import { upload } from "@vercel/blob/client";

type SiteData = { content: Record<string, string>; media: Record<string, string> };

const prahariSlides = [
  { image: "/extracted/prahari-bg.webp", label: "The shield around our world" },
  { image: "/extracted/prahari-poster.webp", label: "The mission begins" },
];

const marketStages = [
  { image: "/extracted/market-stage1.webp", label: "Seed", value: "₹2", earning: "₹8", copy: "A promise begins beneath the soil." },
  { image: "/extracted/market-stage2.webp", label: "Farmer", value: "₹5", earning: "₹8", copy: "Care, labour and hope shape every harvest." },
  { image: "/extracted/market-stage3.webp", label: "Harvest", value: "₹8", earning: "₹8", copy: "The field gives its first measure of value." },
  { image: "/extracted/market-market.webp", label: "Market", value: "₹42", earning: "₹9", copy: "The crop travels while its price multiplies." },
  { image: "/extracted/market-consumer.webp", label: "Consumer", value: "₹280", earning: "₹10", copy: "At the table, value becomes a luxury." },
  { image: "/extracted/market-farmer-end.webp", label: "The truth", value: "?", earning: "₹10", copy: "Who truly grows the wealth?" },
];

const services = [
  ["◉", "Production", "From development and planning to a confident final frame."],
  ["▶", "Streaming", "Stories shaped for modern audiences and digital platforms."],
  ["▣", "Distribution", "Connecting films with audiences across territories."],
  ["✦", "Brand Films", "Cinematic communication built around a brand's truth."],
  ["☆", "Festivals", "Festival strategy, presentation and international reach."],
  ["◆", "Commercials", "Focused, memorable films for products and campaigns."],
];

function Logo({ variant = "horizontal" }: { variant?: "horizontal" | "primary" }) {
  const src = variant === "primary" ? "/brand/logo-primary.png" : "/brand/logo-horizontal.png";
  return <a className={`logo logo--${variant}`} href="#home" aria-label="BWFPI home"><img src={src} alt="BWFPI — Blue Water Film Productions International" /></a>;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);
  const [prahariIndex, setPrahariIndex] = useState(0);
  const [marketIndex, setMarketIndex] = useState(0);
  const [serviceIndex, setServiceIndex] = useState<number | null>(null);
  const [formSent, setFormSent] = useState(false);
  const [talentStatus, setTalentStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [talentMessage, setTalentMessage] = useState("");
  const [siteData, setSiteData] = useState<SiteData>({ content: {}, media: {} });

  useEffect(() => {
    fetch("/api/site-content", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data: SiteData) => setSiteData(data))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (motionPaused) return;
    const timer = window.setInterval(() => setPrahariIndex((value) => (value + 1) % prahariSlides.length), 5500);
    return () => window.clearInterval(timer);
  }, [motionPaused]);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-section]"));
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActiveSection((entry.target as HTMLElement).dataset.section || "home")),
      { rootMargin: "-35% 0px -55%", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateProgress = () => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(distance > 0 ? Math.min(100, (window.scrollY / distance) * 100) : 0);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => { window.removeEventListener("scroll", updateProgress); window.removeEventListener("resize", updateProgress); };
  }, []);

  useEffect(() => {
    document.querySelectorAll<HTMLVideoElement>("video").forEach((video) => motionPaused ? video.pause() : void video.play().catch(() => undefined));
  }, [motionPaused]);

  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (serviceIndex === null) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setServiceIndex(null);
    document.body.classList.add("modal-open");
    window.addEventListener("keydown", close);
    return () => { document.body.classList.remove("modal-open"); window.removeEventListener("keydown", close); };
  }, [serviceIndex]);

  const activeMarket = marketStages[marketIndex];
  const editableMarketImages = ["market-seed", "market-farmer", "market-harvest", "market-market", "market-consumer", "market-truth"];
  const activeMarketImage = siteData.media[editableMarketImages[marketIndex]] ?? activeMarket.image;
  const activeService = useMemo(() => serviceIndex === null ? null : services[serviceIndex], [serviceIndex]);
  const copy = (key: string, fallback: string) => siteData.content[key] === undefined ? fallback : siteData.content[key];
  const prahariImage = prahariIndex === 0 ? (siteData.media["prahari-background"] ?? prahariSlides[0].image) : (siteData.media["prahari-poster"] ?? prahariSlides[1].image);
  const contactEmail = copy("contact.email", "bluewater.fu@gmail.com");
  const contactPhone = copy("contact.phone", "+91 89888 25777");
  const goPrahari = (direction: number) => setPrahariIndex((prahariIndex + direction + prahariSlides.length) % prahariSlides.length);
  const goMarket = (direction: number) => setMarketIndex((marketIndex + direction + marketStages.length) % marketStages.length);

  const submitContact = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`${data.get("project")} enquiry from ${data.get("name")}`);
    const body = encodeURIComponent(`Name: ${data.get("name")}\nEmail: ${data.get("email")}\nProject: ${data.get("project")}\n\n${data.get("message")}`);
    setFormSent(true);
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  };

  const submitTalent = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTalentStatus("sending");
    setTalentMessage("");
    const form = event.currentTarget;
    try {
      const data = new FormData(form);
      const resumeFile = data.get("resume") instanceof File && (data.get("resume") as File).size ? data.get("resume") as File : null;
      const profileFile = data.get("profile") instanceof File && (data.get("profile") as File).size ? data.get("profile") as File : null;
      for (const file of [resumeFile, profileFile]) if (file && file.size > 10 * 1024 * 1024) throw new Error(`${file.name} must be smaller than 10 MB.`);
      const applicationId = crypto.randomUUID();
      const uploadFile = async (file: File | null, kind: "talent-resume" | "talent-profile"): Promise<Awaited<ReturnType<typeof upload>> | null> => file ? upload(
        `talent-applications/${applicationId}/${kind === "talent-resume" ? "resume" : "profile"}-${file.name}`,
        file,
        { access: "public", handleUploadUrl: "/api/blob/upload", clientPayload: JSON.stringify({ kind }) },
      ) : null;
      const [resumeBlob, profileBlob] = await Promise.all([uploadFile(resumeFile, "talent-resume"), uploadFile(profileFile, "talent-profile")]);
      const value = (key: string) => String(data.get(key) || "");
      const response = await fetch("/api/talent", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationType: value("applicationType"), fullName: value("fullName"), email: value("email"), phone: value("phone"), city: value("city"),
          role: value("role"), experience: value("experience"), languages: value("languages"), portfolioUrl: value("portfolioUrl"), introduction: value("introduction"),
          consent: data.get("consent") === "on",
          resume: resumeBlob && resumeFile ? { url: resumeBlob.url, pathname: resumeBlob.pathname, name: resumeFile.name, contentType: resumeFile.type } : null,
          profile: profileBlob && profileFile ? { url: profileBlob.url, pathname: profileBlob.pathname, name: profileFile.name, contentType: profileFile.type } : null,
        }),
      });
      const result = await response.json() as { publicId?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "We could not submit your application.");
      setTalentStatus("success");
      setTalentMessage(`Application received. Your reference number is ${result.publicId}.`);
      form.reset();
    } catch (error) {
      setTalentStatus("error");
      setTalentMessage(error instanceof Error ? error.message : "We could not submit your application. Please try again.");
    }
  };

  const nav = [
    ["home", "Home"], ["about", "About"], ["films", "Films"], ["vision", "Vision"], ["leadership", "Leadership"], ["contact", "Contact"],
  ];

  return (
    <main>
      <header className="site-header">
        <div className="scroll-progress" aria-hidden="true"><span style={{ width: `${scrollProgress}%` }} /></div>
        <div className="shell header-inner">
          <Logo />
          <button className="menu-button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
          <nav className={menuOpen ? "open" : ""} aria-label="Primary navigation">
            {nav.map(([id, label]) => <a key={id} className={activeSection === id ? "active" : ""} href={`#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>)}
          </nav>
          <div className="socials" aria-label="Social links"><a href="#contact" aria-label="Facebook">f</a><a href="#contact" aria-label="Instagram">◎</a><a href="#films" aria-label="YouTube">▶</a></div>
        </div>
      </header>

      <section className="hero" id="home" data-section="home">
        {siteData.media.hero ? <img className="hero-video" src={siteData.media.hero} alt="" aria-hidden="true" /> : <video className="hero-video" autoPlay muted loop playsInline preload="metadata" poster="/media/home-poster.webp" aria-hidden="true" tabIndex={-1} disablePictureInPicture><source src="/media/home-loop.mp4" type="video/mp4" /></video>}
        <div className="shell hero-content reveal" data-reveal>
          <p className="eyebrow">{copy("hero.eyebrow", "Blue Water Film Productions International")}</p>
          <h1>{copy("hero.title", "We tell stories that travel the world.")}</h1>
          <p>{copy("hero.subtitle", "Global vision. Cinematic craft. Meaningful impact.")}</p>
          <a className="button" href="#films">Explore stories <span>→</span></a>
        </div>
        <button className="motion-toggle" type="button" onClick={() => setMotionPaused((value) => !value)} aria-pressed={motionPaused}>{motionPaused ? "▶ Play motion" : "Ⅱ Pause motion"}</button>
        <a className="scroll-cue" href="#about" aria-label="Continue to our purpose"><span>⌄</span><small>Scroll</small></a>
      </section>

      <section className="about" id="about" data-section="about">
        {siteData.media.about ? <img className="about-video" src={siteData.media.about} alt="" aria-hidden="true" /> : <video className="about-video" autoPlay muted loop playsInline preload="metadata" poster="/media/about-poster.webp" aria-hidden="true" tabIndex={-1} disablePictureInPicture><source src="/media/about-background.mp4" type="video/mp4" /></video>}
        <div className="about-shade" aria-hidden="true" />
        <div className="shell about-content" data-reveal>
          <div className="about-panel">
            <p className="eyebrow">{copy("about.eyebrow", "Our purpose")}</p>
            <h2>{copy("about.title", "Cinema is memory.")}</h2>
            <p>{copy("about.body", "We create stories that inspire, unite and remain with audiences long after the final frame—across cultures, generations and geographies.")}</p>
            <a className="button button--dark" href="#vision">Discover our purpose <span>→</span></a>
          </div>
        </div>
        <div className="shell pillars" data-reveal>
          <article><i>≈</i><div><h3>Water</h3><p>Every story begins with life.</p></div></article>
          <article><i>◎</i><div><h3>Earth</h3><p>Every story belongs somewhere.</p></div></article>
          <article><i>▰</i><div><h3>Cinema</h3><p>Every story deserves to be remembered.</p></div></article>
        </div>
      </section>

      <section className="prahari" id="films" data-section="films" style={{ "--prahari-image": `url(${prahariImage})` } as React.CSSProperties}>
        <div className="shell prahari-layout" data-reveal>
          <div className="project-copy">
            <p className="eyebrow">Featured story 01</p>
            <h2>{copy("prahari.title", "Prahari")}</h2>
            <h3>{copy("prahari.subtitle", "This is my earth")}</h3>
            <p>{copy("prahari.body", "When science becomes humanity's greatest shield.")}</p>
            <button className="button" onClick={() => setPrahariIndex((prahariIndex + 1) % prahariSlides.length)}>Explore the mission <span>→</span></button>
          </div>
          <button className="prahari-poster" onClick={() => setPrahariIndex(1)} aria-label="Show the Prahari mission poster"><img src={siteData.media["prahari-poster"] ?? "/extracted/prahari-poster.webp"} alt="Prahari mission poster artwork" /><strong>{copy("prahari.title", "Prahari")}</strong><span>{copy("prahari.subtitle", "This is my earth")}</span></button>
        </div>
        <div className="shell carousel-controls">
          <button onClick={() => goPrahari(-1)} aria-label="Previous Prahari image">‹</button>
          <div className="carousel-thumbs">
            {prahariSlides.map((slide, index) => <button key={slide.image} className={prahariIndex === index ? "selected" : ""} onClick={() => setPrahariIndex(index)} aria-label={`Show ${slide.label}`}><img src={index === 0 ? (siteData.media["prahari-background"] ?? slide.image) : (siteData.media["prahari-poster"] ?? slide.image)} alt="" /><span>{slide.label}</span></button>)}
          </div>
          <button onClick={() => goPrahari(1)} aria-label="Next Prahari image">›</button>
        </div>
      </section>

      <section className="market" aria-labelledby="market-title" style={{ "--market-image": `url(${activeMarketImage})` } as React.CSSProperties}>
        <div className="shell market-layout">
          <div className="project-copy market-copy">
            <p className="eyebrow">Featured story 02</p>
            <h2 id="market-title">{copy("market.title", "Market")}</h2>
            <h3>{copy("market.subtitle", "A story of value. Not price.")}</h3>
            <p>{activeMarket.copy}</p>
          </div>
          <div className="market-focus" aria-live="polite">
            <span>Stage {String(marketIndex + 1).padStart(2, "0")}</span>
            <h3>{activeMarket.label}</h3>
            <div><small>Market value</small><b>{activeMarket.value}</b><small>Farmer&apos;s earning</small><b className="green">{activeMarket.earning}</b></div>
            <div className="market-nav"><button type="button" onClick={() => goMarket(-1)} aria-label="Previous market stage">←</button><button type="button" onClick={() => goMarket(1)} aria-label="Next market stage">→</button></div>
          </div>
        </div>
        <div className="shell market-timeline" role="tablist" aria-label="Market value journey" data-reveal>
          {marketStages.map((stage, index) => <button key={stage.label} className={marketIndex === index ? "active" : ""} role="tab" aria-selected={marketIndex === index} tabIndex={marketIndex === index ? 0 : -1} onClick={() => setMarketIndex(index)} onKeyDown={(event) => { if (event.key === "ArrowRight") goMarket(1); if (event.key === "ArrowLeft") goMarket(-1); }}><img src={siteData.media[editableMarketImages[index]] ?? stage.image} alt="" /><span>{stage.label}</span><b>{stage.value}</b></button>)}
        </div>
        <div className="shell market-question">{copy("market.question", "Who truly grows the wealth?")}</div>
      </section>

      <section className="talent" aria-labelledby="talent-title">
        <div className="shell talent-layout" data-reveal>
          <div className="talent-copy">
            <p className="eyebrow">Join our creative network</p>
            <h2 id="talent-title">Your next frame starts here.</h2>
            <p>Actors, artists and film technicians can share their profile with BWFPI for upcoming productions, brand films and original stories.</p>
            <div className="talent-types" aria-label="Who can apply">
              <div><i>★</i><span><b>Actors &amp; artists</b><small>Lead, supporting, child and character roles</small></span></div>
              <div><i>◉</i><span><b>Film technicians</b><small>Camera, direction, sound, art, edit, VFX and production</small></span></div>
            </div>
            <p className="talent-note">Files are securely submitted to BWFPI. Maximum 10 MB per file.</p>
          </div>
          <form className="talent-form" onSubmit={submitTalent} encType="multipart/form-data">
            <div className="form-heading"><span>Talent application</span><strong>Work with BWFPI</strong></div>
            <div className="ap-support" aria-label="BWFPI support for Andhra Pradesh creative talent">
              <div className="amaravati-mark" aria-label="Amaravati, Andhra Pradesh">
                <i aria-hidden="true">☸</i>
                <span><strong>Amaravati</strong><small>Andhra Pradesh · The People&apos;s Capital</small></span>
              </div>
              <div className="ap-support-copy">
                <p className="eyebrow">{copy("talent.supportTitle", "Supporting Andhra Pradesh's creative vision")}</p>
                <p>{copy("talent.supportBody", "BWFPI independently supports the vision of the Government of Andhra Pradesh by helping strengthen the state's film and creative ecosystem through technology, opportunity and collaboration. We invite new talent to step forward and experienced professionals to receive the recognition and limelight they deserve.")}</p>
                <small>An independent BWFPI initiative in support of Andhra Pradesh&apos;s creative growth. This is not an official government communication or endorsement.</small>
              </div>
            </div>
            <div className="form-grid">
              <label>I am applying as<select name="applicationType" required defaultValue=""><option value="" disabled>Select category</option><option value="Actor / Artist">Actor / Artist</option><option value="Film Technician">Film Technician</option></select></label>
              <label>Full name<input name="fullName" required autoComplete="name" placeholder="Your full name" /></label>
              <label>Email<input name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></label>
              <label>Phone / WhatsApp<input name="phone" type="tel" required autoComplete="tel" placeholder="+91 ..." /></label>
              <label>Current city<input name="city" required autoComplete="address-level2" placeholder="City, State" /></label>
              <label>Role / department<input name="role" required placeholder="Actor, DOP, Editor, Sound..." /></label>
              <label>Experience<select name="experience" required defaultValue=""><option value="" disabled>Select experience</option><option>Fresher</option><option>Less than 2 years</option><option>2–5 years</option><option>5–10 years</option><option>10+ years</option></select></label>
              <label>Languages<input name="languages" placeholder="Odia, Hindi, English..." /></label>
              <label className="form-wide">Portfolio / showreel link<input name="portfolioUrl" type="url" placeholder="https://youtube.com/... or portfolio website" /></label>
              <label className="file-field">CV / résumé <small>PDF, DOC or DOCX</small><input name="resume" type="file" accept=".pdf,.doc,.docx" /></label>
              <label className="file-field">Headshot / profile photo <small>JPG, PNG or WEBP</small><input name="profile" type="file" accept="image/jpeg,image/png,image/webp" /></label>
              <label className="form-wide">About your work<textarea name="introduction" maxLength={1000} placeholder="Tell us about your experience, skills and the kind of work you are looking for..." /></label>
            </div>
            <label className="consent"><input name="consent" type="checkbox" required /> <span>I confirm that the information and files are mine and may be reviewed by BWFPI for professional opportunities.</span></label>
            <button className="button talent-submit" type="submit" disabled={talentStatus === "sending"}>{talentStatus === "sending" ? "Uploading..." : "Submit application"} <span>→</span></button>
            {talentMessage && <p className={`talent-status ${talentStatus}`} role="status">{talentMessage}</p>}
          </form>
        </div>
      </section>

      <section className="vision" id="vision" data-section="vision" style={{ "--vision-image": `url(${siteData.media.vision ?? "/extracted/global-vision.webp"})` } as React.CSSProperties}>
        <div className="shell vision-layout" data-reveal>
          <div>
            <p className="eyebrow">Our global vision</p>
            <h2>{copy("vision.title", "Stories without borders.")}</h2>
            <p>{copy("vision.body", "Connecting stories, cultures and audiences across the world.")}</p>
          </div>
          <div className="service-grid">
            {services.map(([icon, title], index) => <button key={title} onClick={() => setServiceIndex(index)}><i>{icon}</i><span>{title}</span><b>＋</b></button>)}
          </div>
        </div>
      </section>

      <section className="leadership" id="leadership" data-section="leadership">
        <div className="shell leadership-layout" data-reveal>
          <div className="section-heading"><p className="eyebrow">The people behind the vision</p><h2>Leadership</h2><p>Purpose-led leadership for stories with a lasting impact.</p></div>
          <article className="leader-card"><img className="leader-photo leader-photo--male" src={siteData.media["leader-male"] ?? "/team/neelajalam.webp"} alt="Mr. Neelajalam Veeranki" /><div><h3>Mr. Neelajalam Veeranki</h3><small>Chairman &amp; Managing Director</small><blockquote>“Stories create impact long after the credits roll.”</blockquote></div></article>
          <article className="leader-card"><img className="leader-photo leader-photo--female" src={siteData.media["leader-female"] ?? "/team/harsha-pujitha.webp"} alt="Ms. Harsha Pujitha Veeranki" /><div><h3>Ms. Harsha Pujitha Veeranki</h3><small>Director</small><blockquote>“Strong stories deserve strong foundations.”</blockquote></div></article>
        </div>
      </section>

      <section className="contact" id="contact" data-section="contact" style={{ "--contact-image": `url(${siteData.media.contact ?? "/extracted/contact.webp"})` } as React.CSSProperties}>
        <div className="shell contact-layout" data-reveal>
          <div className="contact-copy"><Logo variant="primary" /><p>{copy("contact.tagline", "Let's tell a story that travels.")}</p>{contactEmail && <a href={`mailto:${contactEmail}`}>{contactEmail}</a>}{contactPhone && <a href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}>{contactPhone}</a>}<p className="address">{copy("contact.address", "Boppan Sairam Residency, Bypass Road, near KKR Gowtham School, Gudivada, Krishna District, Andhra Pradesh 521327, India")}</p></div>
          <form onSubmit={submitContact}>
            <p className="eyebrow">Start a conversation</p>
            <h2>Bring your story to life.</h2>
            <label>Name<input name="name" required placeholder="Your name" /></label>
            <label>Email<input name="email" type="email" required placeholder="you@example.com" /></label>
            <label>Project<select name="project" defaultValue=""><option value="" disabled>Select project type</option><option>Film production</option><option>Brand film</option><option>Commercial</option><option>Distribution</option><option>Other</option></select></label>
            <label>Message<textarea name="message" required placeholder="Tell us about the story..." /></label>
            <button className="button" type="submit">Send enquiry <span>→</span></button>
            {formSent && <p className="form-success" role="status">Thank you. Your message is ready—please email it to us to complete the enquiry.</p>}
          </form>
        </div>
        <div className="shell footer-line">
          <span>© 2026 Blue Water Film Productions International Pvt. Ltd.</span>
          <span className="footer-credit">Developed by <a href="https://jagai.in" target="_blank" rel="noopener noreferrer">Jagai.in</a></span>
          <a href="#home">Back to top ↑</a>
        </div>
      </section>

      {activeService && <div className="modal-backdrop" role="presentation" onClick={() => setServiceIndex(null)}><div className="service-modal" role="dialog" aria-modal="true" aria-labelledby="service-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setServiceIndex(null)} aria-label="Close service details">×</button><i>{activeService[0]}</i><p className="eyebrow">BWFPI service</p><h2 id="service-title">{activeService[1]}</h2><p>{activeService[2]}</p><a className="button button--dark" href="#contact" onClick={() => setServiceIndex(null)}>Discuss a project <span>→</span></a></div></div>}
    </main>
  );
}
