import { ScrollReveal } from "@/components/ScrollReveal";
import { useI18n } from "@/i18n/LanguageProvider";
import capeHornLogo from "@/assets/partner-cape-horn-engineering.png";

// Partners who have explicitly authorised the use of their logo. Add new ones here.
const partners = [
  {
    name: "Cape Horn Engineering",
    logo: capeHornLogo,
    url: "https://www.cape-horn-eng.com/",
    width: 900,
    height: 215,
  },
];

export const Endorsements = () => {
  const { t } = useI18n();

  return (
    <section id="partners" className="py-16 bg-background/40 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-6">
        <ScrollReveal>
          <div className="text-center mb-10">
            <h2 className="text-accent font-medium tracking-[0.2em] uppercase text-sm md:text-base">
              {t.endorsements.heading}
            </h2>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.15}>
          <ul className="flex flex-wrap items-center justify-center gap-8">
            {partners.map((partner) => (
              <li key={partner.name}>
                <a
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.endorsements.linkLabel} ${partner.name}`}
                  // Partner logos keep their own colours: always on a white tile, in both themes.
                  className="flex items-center justify-center bg-white rounded-lg shadow-elegant hover:shadow-glow transition-all duration-300 px-8 py-6"
                >
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    width={partner.width}
                    height={partner.height}
                    loading="lazy"
                    className="h-14 md:h-16 w-auto"
                  />
                </a>
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
};
