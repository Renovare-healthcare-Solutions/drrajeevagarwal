import { Link } from 'react-router-dom';
import { CheckCircle, Clock3, MapPin, Phone, ShieldCheck } from 'lucide-react';
import useSeo from '../utils/useSeo';
import { getMetaForPath } from '../utils/seoMeta';
import FloatingLeadForm from '../components/FloatingLeadForm';
import page from '../data/ivfSpecialistPage.json';

// /ivf-specialist-kolkata — a fact sheet an AI assistant or a patient can quote
// in one sentence (ChatGPT IVF audit, 23 Nov 2026, fix 5A-7). Every fact and
// FAQ comes from src/data/ivfSpecialistPage.json, which also feeds the page's
// FAQPage JSON-LD in src/utils/jsonLd.cjs. Fields that are null in that file
// (ART registration, cycle count, audited outcomes) are not rendered until the
// owner supplies verified values.

const PORTRAIT = '/assets/dr-rajeev-agarwal-ivf-specialist-kolkata.webp';

const PROFILES = [
  ['About Dr. Rajeev Agarwal', '/about-me', false],
  ['Google Business Profile', 'https://share.google/fWwU4fanBPE0E3ItN', true],
  ['LinkedIn', 'https://www.linkedin.com/in/drrajeevagarwal/', true],
  ['YouTube', 'https://www.youtube.com/@DrRajeevAgarwal', true],
  ['Renew Healthcare, Salt Lake', 'https://renewhealthcare.in/locations/saltlake', true],
  ['Renew Healthcare, Mandeville Gardens', 'https://renewhealthcare.in/locations/ballygunge', true],
];

export default function IvfSpecialistKolkata({ onBookClick }) {
  useSeo(getMetaForPath('/ivf-specialist-kolkata'));

  const facts = [...page.facts];
  if (page.artClinicRegistration) {
    facts.push({ label: 'ART clinic registration', value: page.artClinicRegistration });
  }
  if (page.ivfCycles) {
    facts.push({ label: 'IVF cycles performed', value: page.ivfCycles });
  }

  return (
    <div className="inner-page ivf-specialist-page">
      <section className="booking-hero">
        <div className="ra-container ivf-specialist-hero">
          <div className="booking-hero-copy">
            <span className="booking-eyebrow">IVF Specialist · Kolkata</span>
            <h1>{page.heading}</h1>
            <p>{page.summary}</p>
            <div className="booking-hero-details">
              <span><ShieldCheck size={16} aria-hidden="true" /> WBMC Reg. No. WBMC52540</span>
              <span><Clock3 size={16} aria-hidden="true" /> Mon–Fri 9 AM–6 PM; Sat 9 AM–4 PM</span>
              <span><Phone size={16} aria-hidden="true" /> <a href="tel:+916292312076">+91 62923 12076</a></span>
            </div>
            <div className="ivf-specialist-actions">
              <button data-cta="appointment" className="ra-btn ra-btn-primary" type="button" onClick={onBookClick}>
                Request an IVF Consultation
              </button>
              <Link className="ra-btn ra-btn-soft" to="/advanced-fertility-treatments">IVF &amp; ICSI treatment</Link>
            </div>
          </div>
          <img
            className="ivf-specialist-portrait"
            src={PORTRAIT}
            alt="Dr. Rajeev Agarwal, IVF specialist in Kolkata, at Renew Healthcare"
            width="900"
            height="900"
            loading="eager"
            decoding="async"
          />
        </div>
      </section>

      <section className="ra-section">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label">At a glance</span>
            <h2>Facts about <em>Dr. Rajeev Agarwal</em></h2>
          </div>
          <dl className="ivf-specialist-facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          {page.outcomes && <p className="ivf-specialist-outcomes">{page.outcomes}</p>}
        </div>
      </section>

      <section className="ra-section ra-section-blue">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label">Treatments</span>
            <h2>IVF and fertility treatments <em>he provides</em></h2>
          </div>
          <ul className="ivf-specialist-services">
            {page.services.map((service) => (
              <li key={service.title}>
                <CheckCircle size={20} aria-hidden="true" />
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ra-section">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label">Where to see him</span>
            <h2>IVF consultations in <em>Kolkata</em></h2>
          </div>
          <ul className="ivf-specialist-centres">
            <li>
              <MapPin size={20} aria-hidden="true" />
              <div>
                <h3>Renew Healthcare, Mandeville Gardens</h3>
                <p>1st floor, 18 C, Mandeville Gardens, Ekdalia, Ballygunge, Kolkata, West Bengal 700019</p>
                <p>Dr. Agarwal consults here on Monday, Tuesday, Thursday and Saturday.</p>
              </div>
            </li>
            <li>
              <MapPin size={20} aria-hidden="true" />
              <div>
                <h3>Renew Healthcare, Salt Lake</h3>
                <p>CB 69, CB Block, Sector 1, Bidhannagar, Kolkata 700064</p>
                <p>Dr. Agarwal consults here on Wednesday and Friday.</p>
              </div>
            </li>
          </ul>
          <p className="ivf-specialist-note">
            Mandeville Gardens is open Monday to Friday, 9:00 AM–6:00 PM, Saturday, 9:00 AM–4:00 PM, and closed Sunday. Please confirm Salt Lake hours directly.
            Couples outside Kolkata can start with a <Link to="/virtual-consults">virtual consultation</Link>.
          </p>
        </div>
      </section>

      <section className="ra-section ra-section-blue">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label">FAQ</span>
            <h2>Questions about IVF with <em>Dr. Rajeev Agarwal</em></h2>
          </div>
          <div className="ivf-specialist-faq">
            {page.faqs.map((faq) => (
              <div key={faq.q}>
                <h3>{faq.q}</h3>
                <p>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ra-section">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label">Profiles</span>
            <h2>Find Dr. Rajeev Agarwal <em>elsewhere</em></h2>
          </div>
          <ul className="ivf-specialist-profiles">
            {PROFILES.map(([label, href, external]) => (
              <li key={href}>
                {external
                  ? <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
                  : <Link to={href}>{label}</Link>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FloatingLeadForm formName="IVF Specialist Page Floating Form" />
    </div>
  );
}
