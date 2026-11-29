import { useState } from "react";
import { Link } from "react-router-dom";
import { Head } from "vite-react-ssg";
import { CheckCircle2, Send } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ScrollReveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/i18n/LanguageProvider";
import oceanBg from "@/assets/hero-ocean-tech.webp";

const SITE_URL = "https://cafarfoilingsystem.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const Quote = () => {
  const { t, lang } = useI18n();
  const c = t.quote;
  const { toast } = useToast();

  const canonical = lang === "it" ? `${SITE_URL}/it/preventivo` : `${SITE_URL}/quote`;
  const privacyPath = lang === "it" ? "/it/privacy" : "/privacy";

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    contactType: "",
    email: "",
    phone: "",
    boat: "",
    interest: "",
    message: "",
  });
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState(""); // anti-spam: real users never fill this
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (name: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [name]: e.target.value }));

  const inputClass =
    "w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot: if filled, silently drop (likely a bot) without hitting the backend.
    if (honeypot.trim() !== "") {
      setSent(true);
      return;
    }

    const v = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      contactType: form.contactType,
      email: form.email.trim(),
      phone: form.phone.trim(),
      boat: form.boat.trim(),
      interest: form.interest,
      message: form.message.trim(),
    };

    // Required fields (phone is optional).
    if (!v.firstName || !v.lastName || !v.contactType || !v.email || !v.boat || !v.interest || !v.message) {
      toast({ title: c.form.errTitle, description: c.form.errRequired, variant: "destructive" });
      return;
    }
    if (!EMAIL_RE.test(v.email)) {
      toast({ title: c.form.errTitle, description: c.form.errEmail, variant: "destructive" });
      return;
    }
    if (!consent) {
      toast({ title: c.form.errTitle, description: c.form.consentRequired, variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      // Only the anon/publishable key is used here. Storing the row is all the
      // browser does: a trigger on quote_requests has the server send the
      // notification email, so it cannot be skipped from the page.
      const { error } = await supabase.from("quote_requests").insert({
        first_name: v.firstName,
        last_name: v.lastName,
        contact_type: v.contactType,
        email: v.email,
        phone: v.phone || null,
        boat: v.boat,
        interest: v.interest,
        message: v.message,
        lang,
        source: "quote-page",
      });
      if (error) throw error;

      toast({ title: c.form.successTitle, description: c.form.successMsg });
      setSent(true);
    } catch (err) {
      console.error("Error submitting quote request:", err);
      toast({ title: c.form.errTitle, description: c.form.errMsg, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <Head>
        <title>{c.meta.title}</title>
        <meta name="description" content={c.meta.description} />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={c.meta.title} />
        <meta property="og:description" content={c.meta.description} />
        <meta property="og:url" content={canonical} />
        <meta name="twitter:title" content={c.meta.title} />
        <meta name="twitter:description" content={c.meta.description} />
      </Head>

      {/* Fixed ocean background, as on the simulator / home page */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url(${oceanBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="absolute inset-0 bg-background/55" />
      </div>

      <div className="relative z-10">
        <Navbar />

        <main>
          {/* Hero */}
          <section className="pt-28 pb-10 bg-background/35 backdrop-blur-sm">
            <div className="max-w-6xl mx-auto px-6 text-center">
              <p className="text-accent font-medium mb-2">{c.eyebrow}</p>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">{c.heading}</h1>
              <p className="text-xl text-foreground/80 max-w-3xl mx-auto">{c.subtitle}</p>
            </div>
          </section>

          {/* How it works — 3 steps */}
          <section className="pb-6 bg-background/35 backdrop-blur-sm">
            <div className="max-w-6xl mx-auto px-6">
              <StaggerContainer className="grid md:grid-cols-3 gap-8" staggerDelay={0.1}>
                {c.steps.map((step, i) => (
                  <StaggerItem key={i}>
                    <div className="bg-card p-8 rounded-lg shadow-elegant h-full">
                      <h2 className="text-lg font-semibold text-foreground mb-3">{step.title}</h2>
                      <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </div>
          </section>

          {/* The form */}
          <section className="py-12 bg-background/35 backdrop-blur-sm">
            <div className="max-w-2xl mx-auto px-6">
              <ScrollReveal>
                <div className="bg-card rounded-xl shadow-elegant p-6 sm:p-8">
                  {sent ? (
                    <div className="text-center py-10">
                      <CheckCircle2 className="h-12 w-12 text-accent mx-auto mb-4" />
                      <h2 className="text-2xl font-bold text-foreground mb-2">{c.form.successTitle}</h2>
                      <p className="text-muted-foreground">{c.form.successMsg}</p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="firstName" className="block text-sm font-medium text-foreground mb-2">
                            {c.form.firstName} *
                          </label>
                          <Input id="firstName" name="firstName" value={form.firstName} onChange={set("firstName")} required />
                        </div>
                        <div>
                          <label htmlFor="lastName" className="block text-sm font-medium text-foreground mb-2">
                            {c.form.lastName} *
                          </label>
                          <Input id="lastName" name="lastName" value={form.lastName} onChange={set("lastName")} required />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="contactType" className="block text-sm font-medium text-foreground mb-2">
                          {c.form.contactType} *
                        </label>
                        <select id="contactType" name="contactType" value={form.contactType} onChange={set("contactType")} required className={inputClass}>
                          <option value="" disabled>{c.form.selectPlaceholder}</option>
                          {c.form.contactTypes.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                            {c.form.email} *
                          </label>
                          <Input id="email" name="email" type="email" value={form.email} onChange={set("email")} required />
                        </div>
                        <div>
                          <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
                            {c.form.phone}
                          </label>
                          <Input id="phone" name="phone" type="tel" value={form.phone} onChange={set("phone")} />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="boat" className="block text-sm font-medium text-foreground mb-2">
                          {c.form.boat} *
                        </label>
                        <Input id="boat" name="boat" value={form.boat} onChange={set("boat")} required placeholder={c.form.boatPh} />
                      </div>

                      <div>
                        <label htmlFor="interest" className="block text-sm font-medium text-foreground mb-2">
                          {c.form.interest} *
                        </label>
                        <select id="interest" name="interest" value={form.interest} onChange={set("interest")} required className={inputClass}>
                          <option value="" disabled>{c.form.selectPlaceholder}</option>
                          {c.form.interests.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                          {c.form.message} *
                        </label>
                        <Textarea id="message" name="message" rows={4} value={form.message} onChange={set("message")} required placeholder={c.form.messagePh} className="resize-none" />
                      </div>

                      {/* Honeypot: hidden from users, catches automated spam bots */}
                      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
                        <label htmlFor="website">Leave this field empty</label>
                        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                      </div>

                      {/* GDPR consent */}
                      <div className="flex items-start gap-3">
                        <input
                          id="consent"
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => setConsent(e.target.checked)}
                          required
                          className="mt-1 h-4 w-4 shrink-0 rounded border-border accent-accent"
                        />
                        <label htmlFor="consent" className="text-sm text-muted-foreground leading-relaxed">
                          {c.form.consent}{" "}
                          <Link to={privacyPath} className="text-accent underline hover:text-accent/80">
                            {c.form.consentLink}
                          </Link>
                          .
                        </label>
                      </div>

                      <Button type="submit" disabled={isSubmitting} size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                        {isSubmitting ? (
                          c.form.sending
                        ) : (
                          <>
                            <Send className="mr-2 h-4 w-4" />
                            {c.form.submit}
                          </>
                        )}
                      </Button>
                    </form>
                  )}
                </div>
              </ScrollReveal>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default Quote;
