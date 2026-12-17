import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, Clock, ArrowRight } from 'lucide-react';

export default function About() {
  const { timeline, values, settings } = useSelector((state) => state.content);

  const aboutEyebrow = settings?.aboutEyebrow || 'About Margey Labs';
  const aboutTitle = settings?.aboutTitle || 'A software engineering partner built for reliable delivery.';
  const aboutLead = settings?.aboutLead || "Founded in 2023, Margey Labs Pvt Limited is a full-service software development company helping startups and enterprises design, build, and scale modern digital products.";

  const companyName = settings?.companyName || 'Margey Labs Pvt Limited';
  const address = settings?.address || '4th Floor, GR Arcade, 92/9, PR Layout, Outer Ring Road, Marathahalli, Bengaluru, Karnataka 560037';
  const email = settings?.email || 'admin@margeylabs.in';
  const operationsEmail = settings?.operationsEmail || settings?.partnersEmail || 'operations@margeylabs.in';
  const phone = settings?.phone || '+91 40 4567 8900';
  const hours = settings?.hours || 'Monday – Friday, 9:30am – 6:30pm IST';
  const mapLocationName = settings?.mapLocationName || 'Marathahalli, Bengaluru';
  const mapCoordinates = settings?.mapCoordinates || '12.9569° N, 77.7011° E • Outer Ring Road';

  const defaultValues = [
    { title: "Ship with clarity", text: "Working software and transparent milestones beat endless slide decks. We deliver testable increments every sprint." },
    { title: "Own the outcome", text: "We stay with your product from architecture and build through cloud launch, monitoring, and iteration." },
    { title: "Dedicated engineering squads", text: "Focused senior developers, designers, and DevOps engineers aligned directly with your business goals." },
    { title: "Quality without compromise", text: "Clean, maintainable codebases, automated testing, and security-first practices built in from day one." }
  ];

  const displayValues = values?.length ? values : defaultValues;

  return (
    <main id="about" className="screen active">
      <section className="page-hero">
        <div className="wrap">
          <div className="eyebrow">{aboutEyebrow}</div>
          <h1>{aboutTitle}</h1>
          <p className="lead">{aboutLead}</p>
        </div>
      </section>

      {/* Timeline */}
      <section className="section-content">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow">How we got here</div>
            <h2>Our Journey &amp; Milestones</h2>
          </div>
          <div className="timeline">
            {timeline?.map((item, index) => (
              <div key={index} className="t-item">
                <div className="yr">{item.year}</div>
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-content">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow">What we believe</div>
            <h2>Values that shape how we build</h2>
          </div>
          <div className="values-grid">
            {displayValues.map((val, idx) => (
              <div key={val.id || idx} className="value">
                <h4>{val.title}</h4>
                <p>{val.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visit Our Office */}
      <section className="section-content">
        <div className="wrap">
          <div className="section-head">
            <div className="eyebrow">Where we are</div>
            <h2>Visit our Bengaluru office</h2>
          </div>
          <div className="loc-card">
            <div className="loc-info">
              <h3>{companyName}</h3>
              <div className="loc-row">
                <div className="ic"><Building2 size={17} strokeWidth={1.8} aria-hidden="true" /></div>
                <div><b>Head office</b><p>{address}</p></div>
              </div>
              <div className="loc-row">
                <div className="ic"><Mail size={17} strokeWidth={1.8} aria-hidden="true" /></div>
                <div>
                  <b>Email</b>
                  <p>
                    <a href={`mailto:${email}`}>{email}</a>
                    {operationsEmail && operationsEmail !== email && (
                      <>
                        {' · '}
                        <a href={`mailto:${operationsEmail}`}>{operationsEmail}</a>
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="loc-row">
                <div className="ic"><Phone size={17} strokeWidth={1.8} aria-hidden="true" /></div>
                <div><b>Phone</b><p><a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a></p></div>
              </div>
              <div className="loc-row">
                <div className="ic"><Clock size={17} strokeWidth={1.8} aria-hidden="true" /></div>
                <div><b>Hours</b><p>{hours}</p></div>
              </div>
              <Link to="/contact" className="btn btn-dark" style={{ marginTop: '8px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <span>Get directions &amp; contact</span>
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
            <div className="map-panel">
              <div className="pin">
                <div className="dot"></div>
                <b style={{ display: 'block', marginBottom: '4px', fontSize: '16px' }}>{mapLocationName}</b>
                <span>{mapCoordinates}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
