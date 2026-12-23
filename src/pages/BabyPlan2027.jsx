import { useEffect, useRef } from 'react';
import approved from '../data/babyPlanApproved.js';

const responsiveCss = `
.baby-plan-2027 .wrap { max-width: 1080px; }
.baby-plan-2027 .av img {
  object-position: center top;
  transform: scale(1.9);
  transform-origin: center top;
}
@media print {
  .site-announcement-bar, .ra-header, .ra-footer-wrap { display: none !important; }
  .baby-plan-2027 { width: 100%; }
}
@media (max-width: 560px) {
  .baby-plan-2027 .wrap { padding-left: 12px; padding-right: 12px; }
  .baby-plan-2027 section { padding-top: 36px; padding-bottom: 36px; }
  .baby-plan-2027 .top { padding-top: 26px; }
  .baby-plan-2027 .box { padding: 16px 14px; }
  .baby-plan-2027 .lt > summary { padding: 12px 10px; }
  .baby-plan-2027 .it { padding: 12px; }
  .baby-plan-2027 .row, .baby-plan-2027 .mode { grid-template-columns: minmax(0, 1fr); }
  .baby-plan-2027 .herogrid, .baby-plan-2027 .ih, .baby-plan-2027 .lt > summary { min-width: 0; }
  .baby-plan-2027 h1 { font-size: clamp(32px, 8vw, 42px); }
}
`;

export default function BabyPlan2027() {
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    document.title = approved.title;
    // Execute the approved document's original interaction script after its
    // exact markup is mounted. StrictMode must not attach handlers twice.
    Function(approved.script)();
  }, []);

  return <div className="baby-plan-2027"><style>{approved.css + responsiveCss}</style><div dangerouslySetInnerHTML={{ __html: approved.body }} /></div>;
}
