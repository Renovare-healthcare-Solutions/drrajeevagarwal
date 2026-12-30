import whyMeDrDesktop from '../assets/why-me-dr-desktop.webp';
import whyMeDrMobile from '../assets/why-me-dr-mobile.webp';
import whyMeSideDesktop from '../assets/why-me-side-desktop.webp';
import whyMeSideMobile from '../assets/why-me-side-mobile.webp';

export default function WhyMeSection() {
  return (
    <section className="ra-section about-why-section">
      <div className="ra-container about-why-layout">
        <div className="about-why-copy">
          <div className="about-why-heading">
            <span className="ra-label">WHY ME?</span>
            <h2>Unique Approach To<br /> Your <em>Health Needs</em></h2>
            <p>
              Care begins with listening carefully, explaining investigations clearly, and building
              an individualised plan based on medical history, age and goals rather than one-size-fits-all protocols.
            </p>
          </div>
        </div>

        <div className="about-why-visual">
          <picture className="about-why-photo about-why-photo-main">
            <source media="(max-width: 767px)" srcSet={whyMeDrMobile} />
            <img src={whyMeDrDesktop} alt="Dr. Rajeev Agarwal in consultation room" />
          </picture>

          <picture className="about-why-photo about-why-photo-side">
            <source media="(max-width: 767px)" srcSet={whyMeSideMobile} />
            <img src={whyMeSideDesktop} alt="Dr. Rajeev Agarwal portrait" />
          </picture>
        </div>
      </div>
    </section>
  );
}
