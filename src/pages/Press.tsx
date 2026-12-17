import { Head } from "vite-react-ssg";
import { Download, ExternalLink, FileText, Image as ImageIcon, Mail, Newspaper } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrollReveal } from "@/components/ScrollReveal";
import { useI18n } from "@/i18n/LanguageProvider";
import oceanBg from "@/assets/hero-ocean-tech.webp";
import simThumb from "@/assets/press-simulator-thumb.jpg";
import press from "@/data/press.json";

const SITE_URL = "https://cafarfoilingsystem.com";
const PRESS_EMAIL = "contact@cafarfoilingsystem.com";

type Lang = "it" | "en";

/**
 * One article about CAFAR. Added by hand or by the daily press-monitoring task,
 * which appends verified items to src/data/press.json.
 */
type Coverage = {
  date: string; // ISO yyyy-mm-dd, the article's real publication date
  outlet: string;
  country?: string;
  language?: string;
  type?: Partial<Record<Lang, string>>;
  title: string; // the article's own headline, in its original language
  summary?: Partial<Record<Lang, string>>;
  quote?: string;
  url: string;
};

type Release = {
  date: string;
  title: Record<Lang, string>;
  files: Partial<Record<Lang, { docx?: string; pdf?: string }>>;
};

const data = press as { updated: string; releases: Release[]; coverage: Coverage[] };

const COPY = {
  en: {
    metaTitle: "Press | CAFAR — Canting Foil Arm System",
    metaDescription:
      "CAFAR press area: press coverage, press releases, photos and logos of the patented Canting Foil Arm System and its Mini 6.50 simulator.",
    eyebrow: "Press",
    heading: "Press & media",
    intro:
      "What the press writes about CAFAR, our press releases and the material you can use in your articles.",
    coverageHeading: "Press coverage",
    coverageEmpty:
      "The first articles are on their way. This page is updated as soon as they come out.",
    readArticle: "Read the article",
    releasesHeading: "Press releases",
    releaseLang: { it: "Italian", en: "English" },
    kitHeading: "Media kit",
    kitText:
      "Photos and logos are free to use in editorial coverage of CAFAR. Please credit “CAFAR”.",
    photo: "Simulator screenshot",
    photoMeta: "JPG · 2000 × 1299",
    logo: "Logo",
    logoNeg: "Logo, negative",
    logoMeta: "PNG · 2400 px wide",
    contactHeading: "Press contact",
    contactText:
      "Interviews with the inventor Francesco Belvisi, videos and more images are available on request.",
    updated: "Last updated",
    locale: "en-GB",
  },
  it: {
    metaTitle: "Stampa | CAFAR — Canting Foil Arm System",
    metaDescription:
      "Area stampa CAFAR: rassegna stampa, comunicati, foto e loghi del sistema brevettato Canting Foil Arm e del suo simulatore Mini 6.50.",
    eyebrow: "Stampa",
    heading: "Rassegna stampa",
    intro:
      "Cosa scrive la stampa di CAFAR, i nostri comunicati e il materiale che potete usare nei vostri articoli.",
    coverageHeading: "Dicono di noi",
    coverageEmpty:
      "I primi articoli sono in arrivo. Questa pagina si aggiorna appena escono.",
    readArticle: "Leggi l'articolo",
    releasesHeading: "Comunicati stampa",
    releaseLang: { it: "Italiano", en: "Inglese" },
    kitHeading: "Kit stampa",
    kitText:
      "Foto e loghi sono liberamente utilizzabili per articoli su CAFAR. Si prega di citare «CAFAR».",
    photo: "Schermata del simulatore",
    photoMeta: "JPG · 2000 × 1299",
    logo: "Logo",
    logoNeg: "Logo, negativo",
    logoMeta: "PNG · larghezza 2400 px",
    contactHeading: "Contatti stampa",
    contactText:
      "Interviste con l'ideatore Francesco Belvisi, video e altre immagini sono disponibili su richiesta.",
    updated: "Ultimo aggiornamento",
    locale: "it-IT",
  },
} as const;

const formatDate = (iso: string, locale: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });

const Press = () => {
  const { lang } = useI18n();
  const c = COPY[lang];
  const canonical = lang === "it" ? `${SITE_URL}/it/stampa` : `${SITE_URL}/press`;
  const coverage = [...data.coverage].sort((a, b) => b.date.localeCompare(a.date));
  const releases = [...data.releases].sort((a, b) => b.date.localeCompare(a.date));
  // Show the release in the page language first, then the other one.
  const langOrder: Lang[] = lang === "it" ? ["it", "en"] : ["en", "it"];

  const kit = [
    { label: c.photo, meta: c.photoMeta, href: "/press/CAFAR_simulator_2000x1299.jpg", thumb: simThumb, dark: false },
    { label: c.logo, meta: c.logoMeta, href: "/press/CAFAR_logo.png", thumb: "/press/CAFAR_logo.png", dark: false },
    { label: c.logoNeg, meta: c.logoMeta, href: "/press/CAFAR_logo_negative.png", thumb: "/press/CAFAR_logo_negative.png", dark: true },
  ];

  return (
    <div className="min-h-screen relative">
      <Head>
        <title>{c.metaTitle}</title>
        <meta name="description" content={c.metaDescription} />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={c.metaTitle} />
        <meta property="og:description" content={c.metaDescription} />
        <meta property="og:url" content={canonical} />
        <meta name="twitter:title" content={c.metaTitle} />
        <meta name="twitter:description" content={c.metaDescription} />
      </Head>

      <div
        className="fixed inset-0 z-0"
        style={{ backgroundImage: `url(${oceanBg})`, backgroundSize: "cover", backgroundPosition: "center" }}
      >
        <div className="absolute inset-0 bg-background/55" />
      </div>

      <div className="relative z-10">
        <Navbar />

        <main>
          <section className="pt-28 pb-10 bg-background/35 backdrop-blur-sm">
            <div className="max-w-4xl mx-auto px-6 text-center">
              <p className="text-accent font-medium mb-2">{c.eyebrow}</p>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">{c.heading}</h1>
              <p className="text-xl text-foreground/80 max-w-3xl mx-auto">{c.intro}</p>
            </div>
          </section>

          <section className="pb-16 bg-background/35 backdrop-blur-sm">
            <div className="max-w-4xl mx-auto px-6 space-y-10">
              {/* Coverage */}
              <ScrollReveal>
                <div className="bg-card rounded-xl shadow-elegant p-6 md:p-10">
                  <h2 className="flex items-center gap-3 text-2xl font-bold text-foreground mb-6">
                    <Newspaper className="h-6 w-6 text-accent" aria-hidden="true" />
                    {c.coverageHeading}
                  </h2>
                  {coverage.length === 0 ? (
                    <p className="text-muted-foreground">{c.coverageEmpty}</p>
                  ) : (
                    <ol className="divide-y divide-border">
                      {coverage.map((item) => {
                        const summary = item.summary?.[lang] ?? item.summary?.en ?? item.summary?.it;
                        const type = item.type?.[lang] ?? item.type?.en;
                        return (
                          <li key={item.url} className="py-6 first:pt-0 last:pb-0">
                            <p className="text-sm text-muted-foreground mb-1">
                              <time dateTime={item.date}>{formatDate(item.date, c.locale)}</time>
                              <span className="mx-2">·</span>
                              <span className="font-semibold text-foreground">{item.outlet}</span>
                              {item.country && <span> ({item.country})</span>}
                              {type && <span className="italic"> · {type}</span>}
                            </p>
                            <h3 className="text-lg font-semibold text-foreground mb-2" lang={item.language}>
                              {item.title}
                            </h3>
                            {summary && <p className="text-muted-foreground leading-relaxed mb-2">{summary}</p>}
                            {item.quote && (
                              <blockquote className="border-l-2 border-accent pl-4 italic text-foreground/80 mb-2" lang={item.language}>
                                {item.quote}
                              </blockquote>
                            )}
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-medium text-accent hover:text-accent/80 transition-colors"
                            >
                              {c.readArticle}
                              <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            </a>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              </ScrollReveal>

              {/* Press releases */}
              <ScrollReveal delay={0.05}>
                <div className="bg-card rounded-xl shadow-elegant p-6 md:p-10">
                  <h2 className="flex items-center gap-3 text-2xl font-bold text-foreground mb-6">
                    <FileText className="h-6 w-6 text-accent" aria-hidden="true" />
                    {c.releasesHeading}
                  </h2>
                  <ol className="divide-y divide-border">
                    {releases.map((r) => (
                      <li key={r.date + r.title.en} className="py-6 first:pt-0 last:pb-0">
                        <p className="text-sm text-muted-foreground mb-1">
                          <time dateTime={r.date}>{formatDate(r.date, c.locale)}</time>
                        </p>
                        <h3 className="text-lg font-semibold text-foreground mb-3">{r.title[lang]}</h3>
                        <div className="flex flex-wrap gap-x-6 gap-y-2">
                          {langOrder.map((l) => {
                            const f = r.files[l];
                            if (!f) return null;
                            return (
                              <p key={l} className="text-sm">
                                <span className="text-muted-foreground mr-2">{c.releaseLang[l]}:</span>
                                {f.pdf && (
                                  <a href={f.pdf} download className="font-medium text-accent hover:text-accent/80 mr-3">
                                    PDF
                                  </a>
                                )}
                                {f.docx && (
                                  <a href={f.docx} download className="font-medium text-accent hover:text-accent/80">
                                    Word
                                  </a>
                                )}
                              </p>
                            );
                          })}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </ScrollReveal>

              {/* Media kit */}
              <ScrollReveal delay={0.1}>
                <div className="bg-card rounded-xl shadow-elegant p-6 md:p-10">
                  <h2 className="flex items-center gap-3 text-2xl font-bold text-foreground mb-2">
                    <ImageIcon className="h-6 w-6 text-accent" aria-hidden="true" />
                    {c.kitHeading}
                  </h2>
                  <p className="text-muted-foreground mb-6">{c.kitText}</p>
                  <ul className="grid sm:grid-cols-3 gap-4">
                    {kit.map((k) => (
                      <li key={k.href}>
                        <a
                          href={k.href}
                          download
                          className="group block rounded-lg border border-border overflow-hidden hover:border-accent transition-colors"
                        >
                          <div
                            className={`aspect-[16/10] flex items-center justify-center ${k.dark ? "bg-[#051B48]" : "bg-white"}`}
                          >
                            <img
                              src={k.thumb}
                              alt={k.label}
                              loading="lazy"
                              className={k.thumb === simThumb ? "h-full w-full object-cover" : "max-h-[60%] max-w-[80%] object-contain"}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 p-3">
                            <div>
                              <p className="text-sm font-medium text-foreground">{k.label}</p>
                              <p className="text-xs text-muted-foreground">{k.meta}</p>
                            </div>
                            <Download className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                          </div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>

              {/* Contact */}
              <ScrollReveal delay={0.15}>
                <div className="bg-card rounded-xl shadow-elegant p-6 md:p-10 text-center">
                  <h2 className="text-2xl font-bold text-foreground mb-3">{c.contactHeading}</h2>
                  <p className="text-muted-foreground max-w-2xl mx-auto mb-5">{c.contactText}</p>
                  <a
                    href={`mailto:${PRESS_EMAIL}`}
                    className="inline-flex items-center gap-2 font-semibold text-accent hover:text-accent/80 transition-colors"
                  >
                    <Mail className="h-5 w-5" aria-hidden="true" />
                    {PRESS_EMAIL}
                  </a>
                </div>
              </ScrollReveal>

              <p className="text-center text-xs text-muted-foreground">
                {c.updated}: <time dateTime={data.updated}>{formatDate(data.updated, c.locale)}</time>
              </p>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default Press;
