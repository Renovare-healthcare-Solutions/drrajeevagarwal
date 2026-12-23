import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Baby,
  BookOpen,
  CalendarCheck,
  CheckCircle,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  ChevronDown,
  Cigarette,
  ClipboardList,
  Clock,
  Dna,
  Download,
  Dumbbell,
  FlaskConical,
  Mail,
  MapPin,
  Microscope,
  Moon,
  Phone,
  Pill,
  Play,
  Route,
  Scale,
  Star,
  UserCheck,
  Users,
  Video,
  Wine,
  X,
} from 'lucide-react';

import { blogsData as initialBlogs } from '../data/blogs_data';
import { liveBlogUpdates } from '../data/live_blog_updates';
import { buildBlogPresentation, getBlogImage, getBlogCategory } from '../utils/blogPresentation';
import { articlePath } from '../utils/blogRoutes';
import { showBabyPlan2027 } from '../config/babyPlan2027';
// Served from public/ at the address the old hashed build asset had, so
// existing links keep working (client checklist, 14 Dec 2026, item C).
const preconceptionGuidePdf = '/assets/Zero_Trimester_Couples_Guide-BYoTTlXB.pdf';

const ASSET_PATH = '/assets/preconception-workshop/';

const agenda = [
  {
    title: 'Fertility Baseline',
    text: 'Understand where you are starting from before you begin trying.',
    icon: ShieldCheck,
    points: ['Cycles and ovulation window', 'Age, AMH, thyroid, Vitamin D', 'When a baseline check is useful'],
  },
  {
    title: 'Smart Testing Plan',
    text: 'Know which investigations matter now and which can wait.',
    icon: BookOpen,
    points: ['Female fertility tests', 'Semen analysis basics', 'Avoiding unnecessary panic tests'],
  },
  {
    title: 'Body Preparation',
    text: 'Build a healthier pre-pregnancy routine with realistic changes.',
    icon: HeartPulse,
    points: ['Nutrition and supplements', 'Weight, sleep, and stress', 'Hormonal balance habits'],
  },
  {
    title: 'Partner Health',
    text: 'Make fertility planning a shared couple process.',
    icon: Baby,
    points: ['Male fertility factors', 'Lifestyle risks for sperm health', 'How partners can support the plan'],
  },
  {
    title: 'When To Act',
    text: 'Learn when patience is fine and when medical review is sensible.',
    icon: CalendarCheck,
    points: ['Trying timelines by age', 'Warning signs to not ignore', 'Past loss or failed cycles'],
  },
  {
    title: 'Next-Step Roadmap',
    text: 'Leave with a clear action plan instead of scattered advice.',
    icon: CheckCircle,
    points: ['Natural conception plan', 'IVF readiness if needed', 'Questions to ask your doctor'],
  },
];

const prepareSteps = [
  { letter: 'P', title: 'Planning & Preconception Goals', text: 'Age, timelines, ovarian reserve, supplements' },
  { letter: 'R', title: 'Review of Medical History', text: 'Medical, surgical, obstetric, genetic, both partners' },
  { letter: 'E', title: 'Evaluate with Tests', text: 'Fertility hormones, semen analysis, genetic screening' },
  { letter: 'P', title: 'Prevent & Protect', text: 'Vaccination: rubella, varicella, hepatitis B' },
  { letter: 'A', title: 'Assess Chronic Conditions', text: 'PCOS, thyroid, diabetes, endometriosis' },
  { letter: 'R', title: 'Reinforce: Education & Support', text: 'Ovulation, fertility myths, emotional wellbeing' },
  { letter: 'E', title: 'Enhance: Lifestyle Optimisation', text: 'Diet, exercise, sleep, weight, stress, EDC exposure' },
];

const whyItMatters = [
  {
    title: "Genetic risks you don't know you carry",
    text: 'Thalassaemia, SMA, and other inherited conditions can pass silently from carrier parents to children. Carrier screening before conception allows couples to make informed decisions, not emergency ones.',
    icon: Dna,
  },
  {
    title: 'Undiagnosed conditions that worsen with time',
    text: 'PCOS, endometriosis, thyroid disease, and subclinical diabetes are frequently present at marriage but undetected. Each year of delay allows these conditions to progress and reduce fertility further.',
    statLabel: 'Endometriosis:',
    statText: "progressive and recurrent, symptoms don't always match severity",
    icon: Microscope,
  },
  {
    title: 'Medications that can’t continue into pregnancy',
    text: 'Valproate, isotretinoin, methotrexate, and several other common medications are contraindicated in pregnancy. A preconception visit ensures safe substitution well before conception, not in a panic at a positive test.',
    icon: Pill,
  },
];

const whoShouldBook = [
  {
    title: 'Recently married or engaged',
    text: 'Planning a family in the next 1–2 years? The Zero Trimester begins now, not when you decide to start trying.',
    tag: 'Planning ahead',
    icon: Users,
  },
  {
    title: 'Actively trying to conceive',
    text: "If you've been trying for 3–6 months without success, a structured preconception evaluation will identify what's been missed.",
    tag: 'TTC support',
    icon: CalendarCheck,
  },
  {
    title: 'Known medical conditions',
    text: 'PCOS, thyroid disease, endometriosis, diabetes, or hypertension, these require preconception optimisation before pregnancy is safe.',
    tag: 'Condition management',
    icon: Stethoscope,
  },
  {
    title: 'Family history of genetic conditions',
    text: 'Thalassaemia, hearing loss, SMA, or other inherited conditions in your family warrant carrier screening before conception.',
    tag: 'Genetic risk',
    icon: Dna,
  },
  {
    title: 'Planning to delay parenthood',
    text: 'Want children in 3–5 years but concerned about fertility? Ovarian reserve assessment and fertility preservation counselling is available now.',
    tag: 'Fertility preservation',
    icon: Clock,
  },
  {
    title: 'Planning a second pregnancy',
    text: 'Secondary infertility is more common than most couples expect. A structured review after your first pregnancy identifies new and changed risk factors.',
    tag: 'Second pregnancy',
    icon: Baby,
  },
];

const lifestyleFactors = [
  {
    title: 'Weight & BMI',
    text: 'Obesity is associated with a lower monthly chance of conception in women. In men, it is associated with lower sperm concentration and higher sperm DNA fragmentation.',
    fact: 'Weight is a factor both partners can work on before trying.',
    icon: Scale,
  },
  {
    title: 'Smoking & Tobacco',
    text: 'Smoking accelerates egg depletion, increases miscarriage risk, and reduces sperm count, motility, and morphology. Hookah and sheesha carry greater risk than cigarettes.',
    fact: 'Smoking women are significantly more likely to be infertile.',
    icon: Cigarette,
  },
  {
    title: 'Alcohol',
    text: 'Consumption above 2 drinks/day is associated with infertility in both partners. For the zero trimester specifically, abstinence is the evidence-based recommendation.',
    fact: 'The safest amount during the zero trimester is zero.',
    icon: Wine,
  },
  {
    title: 'Sleep',
    text: '7–9 hours is the target. Women sleeping past midnight show increased infertility risk. Sleep disruption alters LH rhythms, melatonin levels, and insulin sensitivity, all critical for ovulation.',
    fact: 'Late sleep disrupts ovulation at a hormonal level.',
    icon: Moon,
  },
  {
    title: 'Exercise',
    text: 'Regular mild to moderate exercise supports fertility. For women with PCOS, aerobic and resistance training are both useful. Consistency matters more than intensity.',
    fact: 'Sedentary lifestyle and extreme training are both harmful.',
    icon: Dumbbell,
  },
  {
    title: 'Endocrine Disruptors',
    text: 'Plastics, synthetic fragrances, pesticides, and cosmetics containing BPA and phthalates disrupt hormonal signalling. EDC exposure is linked to PCOS, endometriosis, and early menopause.',
    fact: 'What you put on your skin enters your bloodstream.',
    icon: FlaskConical,
  },
];

const videoLibrary = [
  {
    id: 'BT6Y6iJu5_0',
    topic: 'Weight & Fertility',
    title: 'Weight and Fertility: How It Affects Both Men and Women',
    text: "Why weight matters for both partners before you start trying, what a realistic change looks like, and why it is not only the woman's concern.",
    schemaDescription: 'Why weight matters for both partners before trying to conceive, and what a realistic change looks like.',
    thumbnail: 'https://i.ytimg.com/vi/BT6Y6iJu5_0/sddefault.jpg',
    uploadDate: '2026-12-07T01:26:17-08:00',
    duration: 'PT19M31S',
  },
  {
    id: '8FGOYJNYXOE',
    topic: 'Environment & Fertility',
    title: 'Endocrine Disruptors and Your Fertility, What They Are, Where They Hide, and What to Do',
    text: 'A clinical deep-dive into the everyday chemicals, in your plastics, cosmetics, air fresheners, and food, that interfere with reproductive hormones in both partners.',
    uploadDate: '2026-04-21',
  },
  {
    id: 'nlrEKSAaG7M',
    topic: 'Natural Conception',
    title: '25 Fertility Questions & Myths Around Trying Naturally, Answered by a Fertility Specialist',
    text: 'Everything couples are embarrassed to ask: timing of intercourse, frequency, positions, LH kits, ovulation apps, lubricants, and the evidence behind each. Clinically accurate, myth-free.',
    uploadDate: '2026-03-05',
  },
];

const upcomingVideoTopics = [
  'Folic acid vs L-methylfolate',
  'Thalassaemia carrier screening',
  'PCOS & preconception',
  'Thyroid before pregnancy',
  'Alcohol & sperm DNA',
  'Paternal age & fertility',
  'Ovarian reserve & egg freezing',
  'Sleep & fertility hormones',
  'Vaccination before pregnancy',
  'Male preconception health',
  'Vitamin D & fertility',
];

const additionalArticles = [
  ['PCOS Diet: Food To Eat & Avoid With PCOS', 'PCOS', 'What to eat and what to cut down on with PCOS, and how food choices affect insulin, cycles and fertility.', 'https://drrajeevagarwal.co.in/assets/2026/04/pcos-diet-foods-to-eat-and-avoid.webp', 'pcos-diet-foods-to-eat-and-avoid'],
  ['Understanding Ovulation Pain: Is It a Normal or an Issue?', 'Natural Conception', 'Why some women feel pain mid-cycle, what it tells you about ovulation, and when it is worth getting checked.', 'https://drrajeevagarwal.co.in/assets/2025/12/Ovulation-Pain-Normal.jpg', 'ovulation-pain-normal-or-problem'],
  ['Tracking Your Cycle: Simple Ways to Pinpoint Your Most Fertile Days', 'Natural Conception', 'How to find your fertile window: cycle length, cervical mucus, ovulation kits and scans, and what each can and cannot tell you.', 'https://drrajeevagarwal.co.in/assets/2025/12/Track-your-cycle.jpg', 'tracking-your-cycle-fertile-days'],
  ['How Long Should Couples Try Before Seeing a Fertility Specialist?', 'Before You Try', 'What the one-year rule really means, and why some couples should see a specialist much sooner.', 'https://drrajeevagarwal.co.in/assets/2026/04/when-to-see-fertility-specialist-trying-to-conceive.webp', 'when-to-see-fertility-specialist-trying-to-conceive'],
  ['Is There a Test for Egg Quality? What AMH, FSH and Age Can and Cannot Tell You', 'Fertility Tests', 'What AMH, FSH and antral follicle count actually show, why age matters most for egg quality, and what a low AMH does and does not mean.', 'https://etwprdlmxirnuejxxuif.supabase.co/storage/v1/object/public/blog-images/is-there-a-test-for-egg-quality-what-amh-fsh-and-age-can-and-cannot-tell-you-1794820484018.webp', 'is-there-a-test-for-egg-quality-what-amh-fsh-and-age-can-and-cannot-tell-you'],
  ['HSG Test: What It Shows, Whether It Hurts, and What It Can Miss', 'Fertility Tests', 'How an HSG checks the fallopian tubes and uterus, what to expect on the day, and what a normal report cannot rule out.', 'https://etwprdlmxirnuejxxuif.supabase.co/storage/v1/object/public/blog-images/hsg-test-procedure-benefits-1793603348175.webp', 'hsg-test-procedure-benefits'],
  ["How to Read a Semen Analysis Report: What the Numbers Mean, and What They Don't", 'Male Fertility', 'Count, motility, morphology and volume against the WHO 2021 reference values, and why one abnormal report is not a diagnosis.', 'https://etwprdlmxirnuejxxuif.supabase.co/storage/v1/object/public/blog-images/how-to-read-a-semen-analysis-report-what-the-numbers-mean-and-what-they-dont-1794819967186.webp', 'how-to-read-a-semen-analysis-report-what-the-numbers-mean-and-what-they-dont'],
  ["How to Increase Sperm Count: What Works, What Doesn't, and in What Order", 'Male Fertility', 'Tobacco, alcohol, weight, testosterone products and supplements: what changes sperm, and why it takes about three months to show.', 'https://etwprdlmxirnuejxxuif.supabase.co/storage/v1/object/public/blog-images/low-sperm-count-simple-diet-lifestyle-changes-1791872080540.webp', 'low-sperm-count-simple-diet-lifestyle-changes'],
  ['The Hidden Role of Sleep in Female Hormone Health', "Women's Health", 'How sleep affects the hormones behind your cycle, and simple changes that help.', 'https://drrajeevagarwal.co.in/assets/2025/03/Fertility-Support-1-515x400.webp', 'sleep-and-hormonal-balance-in-women'],
];


const consultationJourney = [
  {
    title: 'Before you arrive',
    text: 'You and your partner complete a detailed preconception health profile, 12 domains covering your full medical, genetic, and lifestyle history. Bring any previous test results.',
    icon: ClipboardList,
  },
  {
    title: 'The consultation',
    text: 'Dr. Agarwal conducts a structured clinical assessment across all 7 PREPARE domains, both partners. Every relevant risk factor is identified and documented.',
    icon: UserCheck,
  },
  {
    title: 'Investigations ordered',
    text: 'A targeted investigation panel is ordered based on your history, not a generic screen. Results are interpreted in the context of your specific situation.',
    icon: FlaskConical,
  },
  {
    title: 'Your 90-day roadmap',
    text: 'You leave with a written personalised plan: your supplement programme, investigations, vaccinations, lifestyle changes, and follow-up schedule. Not generic advice, yours specifically.',
    icon: Route,
  },
];

const consultBadges = [
  'In-person at Renew Healthcare, Kolkata',
  'Virtual consultations available India-wide',
  'Both partners always included',
  'Personalised 90-day action plan',
];

const patientStories = [
  {
    name: 'Patient, Kolkata',
    detail: 'Preconception consultation, shared with consent',
    initial: 'P',
    text: "We had been trying for several months before our consultation with Dr. Agarwal. Within the first visit, he identified issues with my husband's sperm health and a thyroid condition of mine, neither of which had been picked up before. A few months later we were pregnant.",
  },
  {
    name: 'Patient, Kolkata',
    detail: 'Preconception screening, shared with consent',
    initial: 'A',
    text: 'We came before we even started trying, just to make sure everything was in order. The genetic screening identified something important in our family history that changed our entire approach to planning. That one consultation was invaluable. We are deeply grateful.',
  },
  {
    name: 'Patient, Kolkata',
    detail: 'PCOS preconception, shared with consent',
    initial: 'R',
    text: 'I have PCOS and was told by multiple doctors to "just try for a year first." Dr. Agarwal\'s approach was completely different, structured, evidence-based, and respectful. He optimised my condition before we started, and I conceived naturally within months.',
  },
];

const reviews = [
  {
    name: 'Mr & Mrs Gupta',
    text: 'No unnecessary tests, no pressure, just clear guidance for our situation. The session helped us understand what to do next.',
  },
  {
    name: 'Mr & Mrs Tanuja',
    text: 'We did not know small things like Vitamin D, stress, and sleep could affect fertility. The advice was easy to understand and follow.',
  },
  {
    name: 'Mr & Mrs Soni',
    text: 'We had doubts about when to start, what to eat, and what tests to do. The counselling made us feel prepared instead of anxious.',
  },
];

const storyImages = [
  ['happiness-01.jpg', 'Family smiling after fertility care'],
  ['happiness-02.jpg', 'Couple sharing a parenthood success moment'],
  ['happiness-03.jpg', 'Happy parents with their baby'],
  ['happiness-04.jpg', 'Fertility success story family photo'],
];

const awardImages = [
  ['award-01.jpg', 'Award recognition for Dr. Rajeev Agarwal'],
  ['award-02.png', 'Healthcare award received by Dr. Rajeev Agarwal'],
  ['award-03.jpg', 'Dr. Rajeev Agarwal award ceremony photograph'],
  ['award-04.png', 'Fertility care award certificate'],
  ['award-05.jpg', 'Dr. Rajeev Agarwal recognition event'],
  ['award-06.png', 'Medical excellence award'],
  ['award-07.png', 'Healthcare recognition plaque'],
  ['award-08.png', 'Fertility specialist award'],
];

// Zero Trimester article series, in reading order. A card renders only when
// its article is published (bundled, or in the build's Supabase snapshot), so
// an article that is scheduled but not yet live never shows as a dead link.
// Add a slug here when a new preconception article goes live.
const PRECONCEPTION_ARTICLE_SLUGS = [
  'husband-preconception-health-male-fertility-india',
  'tests-before-pregnancy-preconception-investigations-india',
  'thyroid-tsh-before-pregnancy-preconception-india',
  'thalassaemia-sma-carrier-screening-before-pregnancy-india',
  'expanded-carrier-screening-whole-exome-sequencing-before-pregnancy-india',
  'amh-ovarian-reserve-what-your-number-means',
  'pcos-and-pregnancy-preconception-india',
  'folic-acid-before-pregnancy-which-form-when-to-start',
  'weight-bmi-and-fertility-evidence-for-both-partners',
  'alcohol-before-pregnancy-evidence-for-both-partners',
  'smoking-shisha-hookah-and-fertility-before-pregnancy',
  'vaccination-before-pregnancy-rubella-varicella-india',
];

const BUNDLED_BLOGS = [...liveBlogUpdates, ...initialBlogs];

const preconceptionArticles = PRECONCEPTION_ARTICLE_SLUGS
  .map((slug) => {
    const index = BUNDLED_BLOGS.findIndex((post) => post && post.slug === slug);
    return index === -1 ? null : buildBlogPresentation(BUNDLED_BLOGS[index], index);
  })
  .filter(Boolean);

const socialLinks = [
  { label: 'YouTube: Dr. Rajeev Agarwal', href: 'https://www.youtube.com/@DrRajeevAgarwal' },
  { label: 'Instagram: @docrajeevagarwal', href: 'https://www.instagram.com/docrajeevagarwal/' },
  { label: 'Instagram reel: planning or already trying?', href: 'https://www.instagram.com/p/DJ1ARf4PrYr/' },
];

const faqs = [
  {
    title: "What is preconception counselling and why is it important?",
    text: "Preconception counselling is a structured medical consultation for both partners before attempting to conceive. It identifies and addresses health risks, including undiagnosed PCOS, thyroid disease, genetic carrier status, low ovarian reserve, poor sperm health, and medication hazards, before pregnancy begins. Research shows that addressing these issues before conception leads to better pregnancy outcomes, reduced miscarriage risk, and healthier babies. The period before conception is sometimes called the Zero Trimester because what happens in these 3 months shapes the entire pregnancy."
  },
  {
    title: "Who should consider preconception counselling?",
    text: "Preconception counselling is recommended for all couples planning a pregnancy, not just those facing fertility problems. It is especially important for couples who have been trying to conceive for 3–6 months without success, couples with a family history of genetic conditions such as thalassaemia or hearing loss, women with PCOS, thyroid disease, endometriosis, diabetes, or hypertension, couples over 30 where either partner is concerned about fertility, and women on medications that are contraindicated in pregnancy, such as valproate, isotretinoin, or methotrexate."
  },
  {
    title: "When should we start preconception planning?",
    text: "Ideally, you should start planning at least 3 months (the 'Zero Trimester') before you begin actively trying to conceive. This gives you enough time to check and correct nutritional gaps, complete vaccinations, adjust medications, and optimize health conditions."
  },
  {
    title: "What happens during a preconception consultation?",
    text: "During the consultation, Dr. Rajeev Agarwal reviews your medical history, menstrual cycle patterns, and lifestyle habits. He advises on essential pre-pregnancy blood tests, checks immunity status, conducts a pelvic scan to evaluate your uterine lining and ovarian reserve, and outlines a personalized care roadmap."
  },
  {
    title: "What are the essential tests recommended before pregnancy?",
    text: "Essential tests include Haemoglobin & Ferritin (iron storage), Vitamin D & B12, Thyroid (TSH), Glucose metabolism (75g Oral Glucose Load & HOMA-IR), Rubella & Varicella immunity, and basic genetic carrier screening like HPLC for Thalassemia."
  },
  {
    title: "Why is the husband's health evaluated during planning?",
    text: "Male fertility accounts for nearly half of all conception delays. A simple semen analysis assesses sperm count, motility, and shape. Evaluating partner habits (sleep, stress, smoking) is also key to ensuring a healthy environment for the developing embryo."
  },
  {
    title: "If I feel completely healthy, do I still need counselling?",
    text: "Yes. Many conditions that affect pregnancy, such as mild thyroid dysfunction, low ferritin, or genetic carrier status, have absolutely no symptoms. Preconception checks ensure your body is fully optimized, reducing risks of early loss or complications."
  },
  {
    title: "Does weight affect fertility?",
    text: "Yes. In women, overweight and obesity are associated with a lower chance of conceiving each cycle. In men, obesity is associated with lower sperm concentration and higher sperm DNA fragmentation. Weight is something both partners can work on before trying, and Dr. Agarwal will discuss a realistic target with you at the consultation."
  },
  {
    title: "Is alcohol safe when trying to conceive?",
    text: "No safe level of alcohol has been established during the preconception period. Alcohol above 2 standard drinks per day reduces fertility in both partners. In men it reduces testosterone and sperm quality. In women it disrupts ovulation and hormonal signalling. Complete abstinence for both partners during the Zero Trimester is the evidence-based recommendation."
  },
  {
    title: "Does smoking affect fertility and the baby?",
    text: "Yes, significantly. Smoking accelerates egg depletion, increases the risk of miscarriage, reduces sperm count, motility, and morphology, and raises the risk of ectopic pregnancy and preterm birth. Shisha and hookah carry a greater risk per session than cigarettes, despite the common belief that they are safer. Smoking cessation at least 3 months before conception is recommended for both partners."
  },
  {
    title: "Does shisha or hookah affect fertility?",
    text: "Yes, and significantly more than most people realise. It carries the same reproductive risks as cigarette smoking: reduced sperm quality, disrupted ovulation, increased miscarriage risk, and higher carbon monoxide exposure. The belief that shisha is \"safer\" is not supported by the evidence."
  },
  {
    title: "How does sleep affect fertility?",
    text: "Sleep has a direct hormonal impact on fertility. Women who consistently sleep past midnight show increased rates of menstrual irregularity and ovulation problems. Sleep disruption alters LH pulsatility, melatonin levels, and insulin sensitivity, all of which are critical for regular ovulation. The recommended sleep duration before conception is 7–9 hours per night, with a consistent sleep schedule. Sleep apnoea, which is underdiagnosed in women, is also associated with PCOS and poor reproductive outcomes and should be screened for before pregnancy."
  },
  {
    title: "What vaccinations should I have before getting pregnant?",
    text: "Rubella and varicella vaccines cannot be given during pregnancy, immunity must be confirmed before conception. Other recommended vaccines include hepatitis B (3 doses), influenza, and Tdap. If you are not immune to rubella or varicella, you must be vaccinated and wait at least one month before trying. Immunity is confirmed with a simple IgG blood test as part of preconception screening."
  },
  {
    title: "What is thalassaemia screening and should I do it?",
    text: "Thalassaemia is an inherited blood disorder that is common in India, and more common in some communities. A simple HPLC blood test identifies carriers. If both partners carry the gene, each pregnancy has a 25% chance of thalassaemia major. Screening before conception is essential, it allows informed decision-making and access to prenatal testing."
  },
  {
    title: "What are endocrine disruptors and how do they affect fertility?",
    text: "Endocrine-disrupting chemicals (EDCs) are found in plastics, synthetic fragrances, pesticides, and cosmetics. BPA and phthalates are among the most studied. Exposure is linked to PCOS, endometriosis, reduced sperm quality, and poor IVF outcomes. Both partners should reduce EDC exposure during the Zero Trimester, especially through food storage, cookware, and personal care product choices."
  },
  {
    title: "Is folic acid enough preconception supplementation?",
    text: "For most women, folic acid is the foundation, but it is not sufficient on its own. Vitamin D, B12, and iodine are frequently deficient in Indian women and should be assessed and supplemented. Women with the MTHFR variant, absorption issues, or on valproate require L-methylfolate or higher-dose folic acid. Male partners benefit from a targeted antioxidant programme including CoQ10, zinc, selenium, and omega-3. A preconception consultation determines what each individual needs."
  },
  {
    title: "Where can I get preconception counselling in Kolkata?",
    text: "Dr. Rajeev Agarwal offers structured preconception counselling at Renew Healthcare in Kolkata. Consultations are available in-person and virtually for couples based elsewhere in India. The consultation covers all aspects of preconception health for both partners using an evidence-based 7-domain PREPARE clinical framework, and concludes with a personalised written 90-day action plan. Appointments can be booked at drrajeevagarwal.co.in."
  }
];

const instagramReel = {
  permalink: 'https://www.instagram.com/p/DJ1ARf4PrYr/',
  // Thumbnail exported from the reel itself (instagram.com/p/DJ1ARf4PrYr).
  cover: `${ASSET_PATH}instagram-reel-cover.jpg`,
  alt: 'Dr. Rajeev Agarwal on Instagram: are you planning a pregnancy, or already trying?',
};

// Accordion helper removed to use standard ra-faq structure

const SEO_KEYWORDS =
  'preconception counselling Kolkata, how to prepare for pregnancy, fertility specialist Kolkata, before pregnancy checkup, preconception care, thalassemia screening before pregnancy, PCOS and pregnancy, thyroid before pregnancy, natural conception tips, fertility doctor Kolkata, weight and fertility, smoking and fertility, alcohol and fertility, shisha and fertility, endocrine disruptors fertility, sperm DNA fragmentation, ovarian reserve testing, AMH test Kolkata, preconception vitamins, folic acid pregnancy, carrier screening India, fertility tests before pregnancy, trying to conceive naturally, zero trimester';

function buildPreconceptionSchema(origin) {
  const pageUrl = `${origin}/preconception`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Physician',
        '@id': `${origin}/#physician`,
        name: 'Dr. Rajeev Agarwal',
        url: origin,
        image: `${origin}${ASSET_PATH}expert-dr-rajeev-agarwal.jpg`,
        description:
          'Gynaecologist and fertility specialist at Renew Healthcare, Kolkata. Specialist in preconception counselling, IVF, PCOS, endometriosis, and reproductive medicine.',
        medicalSpecialty: ['Obstetrics and Gynecology', 'Reproductive Medicine'],
        telephone: '+916292312076',
        email: 'fertilitywithoutborders@gmail.com',
        address: {
          '@type': 'PostalAddress',
          name: 'Renew Healthcare',
          addressLocality: 'Kolkata',
          addressRegion: 'West Bengal',
          addressCountry: 'IN',
        },
        sameAs: [
          'https://www.youtube.com/@DrRajeevAgarwal',
          'https://www.youtube.com/@RenewHealthCare',
          'https://www.instagram.com/docrajeevagarwal/',
        ],
      },
      {
        '@type': 'MedicalWebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: 'Preconception Counselling in Kolkata | The Zero Trimester',
        description:
          'Evidence-based preconception counselling by Dr. Rajeev Agarwal. Structured 7-domain PREPARE assessment covering fertility investigations, genetic screening, vaccinations, chronic disease management, and lifestyle optimisation for both partners.',
        inLanguage: 'en',
        isPartOf: { '@id': `${origin}/#website` },
        about: { '@id': `${origin}/#physician` },
        keywords: SEO_KEYWORDS,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${origin}/all-services` },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'The Zero Trimester, Preconception Counselling',
            item: pageUrl,
          },
        ],
      },
      ...videoLibrary.map((video) => ({
        '@type': 'VideoObject',
        name: video.title,
        description: video.schemaDescription || video.text,
        embedUrl: `https://www.youtube.com/embed/${video.id}`,
        contentUrl: video.duration ? `https://www.youtube.com/watch?v=${video.id}` : `https://youtu.be/${video.id}`,
        thumbnailUrl: video.thumbnail || `https://img.youtube.com/vi/${video.id}/maxresdefault.jpg`,
        uploadDate: video.uploadDate,
        ...(video.duration ? { duration: video.duration } : {}),
      })),
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.title,
          acceptedAnswer: { '@type': 'Answer', text: item.text },
        })),
      },
    ],
  };
}

function usePreconceptionSeo() {
  useEffect(() => {
    const title = 'Preconception Counselling in Kolkata | The Zero Trimester | Dr. Rajeev Agarwal';
    const description =
      'Dr. Rajeev Agarwal offers evidence-based preconception counselling in Kolkata. Prepare for pregnancy with a structured 7-domain PREPARE assessment — fertility tests, genetic screening, PCOS, thyroid, vaccination, and lifestyle optimisation for both partners.';
    const previousTitle = document.title;

    const ensureMeta = (selector, attrs) => {
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        document.head.appendChild(element);
      }
      Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, value));
    };

    document.title = title;
    ensureMeta('meta[name="description"]', { name: 'description', content: description });
    ensureMeta('meta[name="keywords"]', { name: 'keywords', content: SEO_KEYWORDS });
    ensureMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    ensureMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    ensureMeta('meta[property="og:image"]', {
      property: 'og:image',
      content: `${window.location.origin}${ASSET_PATH}hero-video-cover.jpg`,
    });

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}/preconception`;

    const schemaScript = document.createElement('script');
    schemaScript.type = 'application/ld+json';
    schemaScript.dataset.preconceptionSchema = 'true';
    schemaScript.textContent = JSON.stringify(buildPreconceptionSchema(window.location.origin));
    document.head.appendChild(schemaScript);

    return () => {
      document.title = previousTitle;
      schemaScript.remove();
    };
  }, []);
}

function InstagramReelCard({ permalink, cover, alt }) {
  const [reelModal, setReelModal] = useState(null);
  // Same pattern as the home page Instagram Feed: a cover card with the site's
  // play control that opens the reel in the shared video lightbox.
  const embedUrl = permalink.replace(/\/?$/, '/embed');

  return (
    <div className="preconception-reel-media">
      <button
        className="ra-instagram-card preconception-reel-card"
        type="button"
        onClick={() => setReelModal(embedUrl)}
        aria-label="Play the Instagram reel"
      >
        <img src={cover} alt={alt} loading="lazy" />
        <span className="ra-video-carousel-control" aria-hidden="true">
          <Play size={35} fill="currentColor" strokeWidth={1.8} />
        </span>
      </button>
      <a className="preconception-reel-link" href={permalink} target="_blank" rel="noopener noreferrer">
        <Video size={16} /> Watch on Instagram
      </a>
      {reelModal && (
        <div className="ra-video-lightbox" onClick={() => setReelModal(null)}>
          <span className="ra-video-lightbox-close"><X size={28} /></span>
          <iframe
            src={reelModal}
            allow="fullscreen"
            allowFullScreen
            title="Instagram reel"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

function PreconceptionArticles() {
  if (preconceptionArticles.length === 0) return null;

  return (
    <section className="ra-blog-section preconception-articles-section" id="articles" style={{ background: '#fcfdff', borderTop: '1px solid #eef2f7', padding: '70px 0' }}>
      <div className="ra-container">
        <div className="ra-section-head">
          <span className="ra-label"><BookOpen size={16} /> The Zero Trimester Series</span>
          <h2>Read Before You <em>Start Trying</em></h2>
          <p>Dr. Rajeev Agarwal's preconception articles, one topic at a time.</p>
        </div>
        <div className="ra-blog-grid">
          {preconceptionArticles.map((post, index) => (
            <article className="ra-blog-card" key={post.slug}>
              <div className="ra-blog-img-wrap">
                <img src={post.image || getBlogImage(post, index)} alt={post.title} loading="lazy" />
              </div>
              <div className="ra-blog-body">
                <span className="ra-blog-badge">{getBlogCategory(post)}</span>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <Link to={articlePath(post.slug)} className="ra-blog-link">Read Article</Link>
              </div>
            </article>
          ))}
        </div>
        <div className="ra-section-head preconception-most-read-head" style={{ marginTop: 48 }}>
          <h2>Most read: <em>natural conception and fertility tests</em></h2>
          <p>Dr. Rajeev Agarwal's articles that couples read most, on trying naturally and the first fertility tests.</p>
        </div>
        <div className="ra-blog-grid">
          {additionalArticles.map(([title, category, excerpt, image, slug]) => (
            <article className="ra-blog-card" key={slug}>
              <div className="ra-blog-img-wrap"><img src={image} alt={title} loading="lazy" /></div>
              <div className="ra-blog-body">
                <span className="ra-blog-badge">{category}</span>
                <h3>{title}</h3>
                <p>{excerpt}</p>
                <a className="ra-blog-link" href={`https://drrajeevagarwal.co.in/${slug}/`}>Read Article</a>
              </div>
            </article>
          ))}
        </div>
        <p style={{ textAlign: 'center', marginTop: 28 }}><a className="ra-btn ra-btn-soft" href="https://drrajeevagarwal.co.in/blog">View all articles</a></p>
      </div>
    </section>
  );
}

export default function Preconception() {
  usePreconceptionSeo();
  const [openFaq, setOpenFaq] = useState(null);
  const [playingVideoId, setPlayingVideoId] = useState(null);

  useEffect(() => {
    document.body.classList.add('pcw-route');
    return () => document.body.classList.remove('pcw-route');
  }, []);

  return (
    <div className="pcw-page preconception-page">
      <section className="preconception-hero">
        <div className="ra-container preconception-hero-grid">
          <div className="preconception-hero-copy">
            <span className="ra-label"><Baby size={16} /> Zero Trimester Planning</span>
            <h1>The <em>Zero Trimester</em> starts here.</h1>
            <strong className="preconception-hero-kicker">Prepare For Pregnancy With Clarity</strong>
            <p className="preconception-hero-tagline">"Don't just conceive, preconceive."</p>
            <p>
              The three months before pregnancy are as important as the nine months during it.
              Dr. Rajeev Agarwal's preconception programme prepares both partners biologically,
              medically, and genetically before conception begins.
            </p>
            <div className="preconception-hero-actions">
              <Link className="ra-btn ra-btn-primary preconception-hero-cta" to="/book-an-appointment">
                <CalendarCheck size={18} />
                Book a Consultation <span aria-hidden="true">→</span>
              </Link>
              <a className="ra-btn ra-btn-soft preconception-hero-cta" href="#videos">
                <Video size={18} />
                Watch Free Videos
              </a>
            </div>
          </div>

          <aside className="preconception-plan-panel" id="preconception-planning" aria-label="What we cover in your consultation">
            <div className="preconception-plan-card">
              <div className="preconception-plan-title">
                <h2>What we cover in your consultation</h2>
                <span>7 clinical domains</span>
              </div>
              <p className="preconception-plan-method">
                <strong>The PREPARE Method:</strong> Dr. Agarwal's structured preconception framework,
                Planning, Review, Evaluate, Prevent &amp; Protect, Assess, Reinforce, Enhance.
              </p>
              <ol className="preconception-prepare-list preconception-hero-prepare-list">
                {prepareSteps.map(({ letter, title, text }, index) => (
                  <li className="preconception-prepare-item" key={`${letter}-${index}`}>
                    <span className="preconception-prepare-letter" aria-hidden="true">{letter}</span>
                    <div>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>

      {showBabyPlan2027 && (
        <section className="preconception-section" id="baby-plan-2027">
          <div className="ra-container">
            <div className="ra-section-head">
              <span className="ra-label">New</span>
              <h2>Your 2027 Baby Plan: <em>start your Zero Trimester now</em></h2>
              <p>Planning a baby in 2027? A free step-by-step plan by Dr. Rajeev Agarwal, built on his PREPARE method: what to check, what to change, and why, for both of you.</p>
            </div>
            <p><a className="ra-btn" href="https://drrajeevagarwal.co.in/preconception/checklist">Open Your 2027 Baby Plan</a></p>
          </div>
        </section>
      )}

      <section className="preconception-section preconception-reel-section" aria-labelledby="preconception-reel-title">
        <div className="ra-container preconception-reel-layout">
          <div className="preconception-reel-copy">
            <span className="ra-label"><Video size={16} /> Before You Read Further</span>
            <h2 id="preconception-reel-title">
              Are you here because you're <em>planning</em> a pregnancy, or because one hasn't
              happened yet?
            </h2>
            <p>
              Most couples who book a preconception consultation describe themselves as "planning
              ahead." But when I ask about contraception, a different picture often emerges.
            </p>
            <p>
              <strong>
                If you are using the pullout method, the safe period, or no contraception at all, you
                are not planning a pregnancy. You are already trying.
              </strong>{' '}
              Unprotected intercourse is unprotected intercourse. Not thinking about pregnancy does
              not prevent it from being attempted biologically.
            </p>
            <p>
              This distinction matters clinically. A couple who has been using the safe period method
              for eight months without conceiving is not a preconception case. They are a couple with
              eight months of unexplained infertility. The consultation they need is different. The
              investigations are different. The urgency is different.
            </p>
            <p>Watch the reel. Then ask yourself honestly: which consultation is this?</p>
          </div>
          <InstagramReelCard {...instagramReel} />
        </div>
      </section>

      <section className="preconception-section preconception-why-section">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label"><ShieldCheck size={16} /> Why The Zero Trimester Matters</span>
            <h2><span className="preconception-why-title">Most Fertility Problems Are Identifiable</span><br /><em>Before You Start Trying</em></h2>
          </div>
          <div className="preconception-why-grid">
            {whyItMatters.map(({ title, text, statLabel, statText, icon: Icon }, index) => (
              <article className="preconception-why-card" key={title}>
                <div className="preconception-why-top">
                  <span><Icon size={22} /></span>
                  <strong>{String(index + 1).padStart(2, '0')}</strong>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
                {statLabel && (
                  <p className="preconception-why-stat">
                    <strong>{statLabel}</strong> <em>{statText}</em>
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="preconception-section preconception-proof-section">
        <div className="ra-container preconception-proof-layout">
          <div className="preconception-proof-copy">
            <span className="ra-label"><Baby size={16} /> Real Stories</span>
            <h2>Couples Leave With More <em>Confidence</em></h2>
            <p>
              The counselling approach is designed to reduce guesswork before pregnancy planning. These
              stories and photographs reflect the kind of clarity and reassurance couples look for.
            </p>
            <div className="preconception-story-grid">
              {storyImages.map(([image, alt]) => (
                <img alt={alt} key={image} loading="lazy" src={`${ASSET_PATH}${image}`} />
              ))}
            </div>
          </div>
          <div className="preconception-review-viewport">
            <div className="preconception-review-grid">
              {reviews.map((review) => (
                <article className="preconception-review-card" key={review.name}>
                  <img alt={`${review.name} review avatar`} loading="lazy" src={`${ASSET_PATH}user-icon.jpg`} />
                  <p>"{review.text}"</p>
                  <strong>{review.name}</strong>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="preconception-section preconception-agenda-section">
        <div className="ra-container">
          <div className="preconception-agenda-card">
            <div className="preconception-agenda-head">
              <div>
                <span className="ra-label"><BookOpen size={16} /> Care Outline</span>
                <h2>What The Counselling <em>Covers</em></h2>
                <p>Six practical areas, designed to help you make calmer decisions before pregnancy.</p>
              </div>
              <a className="ra-btn ra-btn-soft" href="/book-an-appointment">Discuss Care Plan</a>
            </div>
            <div className="preconception-agenda-viewport">
              <div className="preconception-agenda-grid">
                {agenda.map(({ title, text, icon: Icon, points }, index) => (
                  <article className="preconception-agenda-module" key={title}>
                    <div className="preconception-module-top">
                      <span><Icon size={22} /></span>
                      <strong>{String(index + 1).padStart(2, '0')}</strong>
                    </div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                    <ul>
                      {points.map((point) => (
                        <li key={point}><CheckCircle size={15} /> {point}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="preconception-section preconception-domains-section">
        <div className="ra-container preconception-domains-layout preconception-domains-layout--single">
          <div className="preconception-domains-copy">
            <span className="ra-label"><Stethoscope size={16} /> A Comprehensive Consultation</span>
            <h2>This Is Not A Routine <em>Gynaecology Visit</em></h2>
            <p>
              Most preconception appointments end with a folic acid prescription. Dr. Agarwal's
              consultation is structured across seven clinical domains, both partners, both
              biologies, with evidence-based investigation and a personalised 90-day action plan.
            </p>
            <div className="preconception-domains-highlight">
              <strong>The question most specialists don't ask:</strong>
              <p>
                Are you doing more than prescribing folic acid? The literature is clear, folic acid
                alone, without assessing immunity, genetics, chronic disease, and male health, leaves
                most of the risk unaddressed.
              </p>
            </div>
            <a className="ra-btn ra-btn-primary" href="/book-an-appointment">Book Your Consultation</a>
          </div>
        </div>
      </section>

      <section className="preconception-section preconception-audience-section">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label"><Users size={16} /> Is This Consultation For You?</span>
            <h2>You Don't Need To Be Struggling To <em>Benefit</em></h2>
            <p>
              The ideal time for preconception counselling is before you start trying, not after
              six months of disappointment.
            </p>
          </div>
          <div className="preconception-audience-viewport">
            <div className="preconception-audience-grid">
              {whoShouldBook.map(({ title, text, tag, icon: Icon }) => (
                <article className="preconception-audience-card" key={title}>
                  <span className="preconception-audience-icon"><Icon size={22} /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <span className="preconception-audience-tag">{tag}</span>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="preconception-section preconception-lifestyle-section">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label"><HeartPulse size={16} /> What You Do Before Conception Matters</span>
            <h2>Six Lifestyle Factors That Directly Affect Your Fertility And Your <em>Child's Health</em></h2>
            <p>
              The research is unambiguous. What both partners eat, weigh, sleep, drink, and inhale in
              the three months before conception shapes not just whether pregnancy occurs, but the
              health trajectory of the child born.
            </p>
          </div>
          <div className="preconception-lifestyle-viewport">
            <div className="preconception-lifestyle-grid">
              {lifestyleFactors.map(({ title, text, fact, icon: Icon }) => (
                <article className="preconception-lifestyle-card" key={title}>
                  <span className="preconception-lifestyle-icon"><Icon size={22} /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <p className="preconception-lifestyle-fact">{fact}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="preconception-section preconception-video-section" id="videos">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label"><Video size={16} /> Free Educational Resources</span>
            <h2>Watch Before Your <em>Consultation</em></h2>
          </div>
          <div className="preconception-video-grid">
            {videoLibrary.map(({ id, topic, title, text, thumbnail }) => (
              <article className="preconception-video-card" key={id}>
                <div className="preconception-video-embed">
                  {playingVideoId === id ? (
                    <iframe
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&controls=0&playsinline=1`}
                      title={title}
                    />
                  ) : (
                    <button
                      className="preconception-video-cover"
                      type="button"
                      onClick={() => setPlayingVideoId(id)}
                      aria-label={`Play ${title}`}
                    >
                      <img
                        alt=""
                        loading="lazy"
                        src={thumbnail || `https://img.youtube.com/vi/${id}/maxresdefault.jpg`}
                      />
                      <span className="preconception-video-control" aria-hidden="true">
                        <Play size={35} fill="currentColor" strokeWidth={1.8} />
                      </span>
                    </button>
                  )}
                </div>
                <div className="preconception-video-body">
                  <span className="preconception-video-topic">{topic}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <a className="preconception-reel-link" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">
                    <Video size={16} /> Watch on YouTube
                  </a>
                </div>
              </article>
            ))}
          </div>
          <ul className="preconception-social-links" aria-label="Videos and reels">
            {socialLinks.map(({ label, href }) => (
              <li key={href}>
                <a className="ra-btn ra-btn-soft" href={href} target="_blank" rel="noopener noreferrer">
                  <Video size={16} /> {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="preconception-video-upcoming">
            <h3>Coming soon, new videos releasing monthly</h3>
            <ul>
              {upcomingVideoTopics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="preconception-section preconception-journey-section">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label"><Route size={16} /> What To Expect</span>
            <h2>Your Consultation, <em>Step By Step</em></h2>
          </div>
          <ol className="preconception-journey-list">
            {consultationJourney.map(({ title, text, icon: Icon }, index) => (
              <li className="preconception-journey-item" key={title}>
                <span className="preconception-journey-marker" aria-hidden="true">
                  <Icon size={20} />
                  <strong>{index + 1}</strong>
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="preconception-section preconception-guide-section">
        <div className="ra-container">
          <div className="preconception-guide-panel">
            <div>
              <h2>Download your Preconception Health Guide</h2>
              <p>
                A free, evidence-based guide for couples planning a pregnancy &mdash; covering what to
                do, what to check, and what not to miss in the three months before conception.
              </p>
              <div className="preconception-guide-actions">
                <a
                  className="ra-btn ra-btn-primary"
                  href={preconceptionGuidePdf}
                  download="Zero_Trimester_Couples_Guide.pdf"
                >
                  <Download size={18} /> Download Free Guide (PDF)
                </a>
                <a className="ra-btn ra-btn-soft" href="/book-an-appointment">Book a Consultation</a>
              </div>
            </div>
            <span className="preconception-guide-mark" aria-hidden="true">
              <ClipboardList size={58} />
            </span>
          </div>
        </div>
      </section>

      <section className="preconception-section preconception-stories-section">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label"><Star size={16} /> Patient Stories</span>
            <h2>What Couples Say After Their Zero Trimester <em>Consultation</em></h2>
            <p>
              Composite patient stories shared with consent. To leave a verified review, visit our
              Google Business page.
            </p>
          </div>
          <div className="preconception-stories-grid">
            {patientStories.map(({ name, detail, initial, text }) => (
              <figure className="preconception-story-card" key={initial}>
                <div className="preconception-story-rating" aria-label="Rated 5 out of 5">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} size={15} fill="currentColor" aria-hidden="true" />
                  ))}
                </div>
                <blockquote>{text}</blockquote>
                <figcaption>
                  <span className="preconception-story-avatar" aria-hidden="true">{initial}</span>
                  <span>
                    <strong>{name}</strong>
                    <em>{detail}</em>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
          <a
            className="ra-btn ra-btn-soft preconception-stories-cta"
            href="https://www.google.com/maps/search/Renew+Healthcare+Kolkata"
            target="_blank"
            rel="noopener noreferrer"
          >
            Read more reviews on Google
          </a>
        </div>
      </section>

      <section className="preconception-section preconception-expert-section">
        <div className="ra-container">
          <div className="preconception-expert-card">
            <img
              alt="Dr. Rajeev Agarwal, Senior IVF Specialist"
              src={`${ASSET_PATH}expert-dr-rajeev-agarwal.jpg`}
              loading="lazy"
            />
            <div>
              <span className="ra-label"><Stethoscope size={16} /> Expert Led</span>
              <h2>Dr. Rajeev Agarwal</h2>
              <p>Gynaecologist and fertility specialist at Renew Healthcare, Kolkata.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="preconception-section preconception-awards-section">
        <div className="ra-container">
          <div className="ra-section-head">
            <span className="ra-label"><Sparkles size={16} /> Recognition</span>
            <h2>Awards & <em>Recognition</em></h2>
          </div>
          <div className="preconception-awards-viewport" aria-label="Awards and recognitions">
            <div className="preconception-awards-grid">
              {[false, true].map((duplicate) => (
                <div className="preconception-awards-group" aria-hidden={duplicate ? 'true' : undefined} key={duplicate ? 'duplicate' : 'primary'}>
                  {awardImages.map(([image, alt]) => (
              <figure key={image}>
                <img alt={alt} loading="lazy" src={`${ASSET_PATH}${image}`} />
              </figure>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="ra-section ra-section-blue">
        <div className="ra-container ra-faq">
          <div className="ra-section-head">
            <span className="ra-label">FAQ</span>
            <h2>Frequently Asked <em>Questions</em></h2>
          </div>
          <div className="ra-faq-accordion">
            {faqs.map((item, i) => {
              const open = openFaq === i;
              return (
                <div key={i} className={`ra-faq-item ${open ? 'ra-faq-item--open' : ''}`}>
                  <button className="ra-faq-q" onClick={() => setOpenFaq(open ? null : i)}>
                    <span>{item.title}</span>
                    <span className={`ra-faq-icon ${open ? 'ra-faq-icon--open' : ''}`}>
                      <ChevronDown size={18} />
                    </span>
                  </button>
                  <div className={`ra-faq-a-wrap ${open ? 'ra-faq-a-wrap--open' : ''}`}>
                    <div className="ra-faq-a">{item.text}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PreconceptionArticles />

      <section className="preconception-final-cta">
        <div className="ra-container preconception-final-panel">
          <div>
            <span className="ra-label"><Sparkles size={16} /> Start your zero trimester</span>
            <h2>Ready to prepare properly<br />for your pregnancy?</h2>
            <p>
              Dr. Rajeev Agarwal's preconception consultations are available in-person at Renew
              Healthcare, Kolkata, and virtually for couples based elsewhere in India.
            </p>
            <ul className="preconception-consult-badges">
              {consultBadges.map((badge) => (
                <li key={badge}><CheckCircle size={16} /> {badge}</li>
              ))}
            </ul>
          </div>
          <div className="preconception-final-actions">
            {/* Both buttons reach the same booking form; point the second one at a
                dedicated virtual consult page if one is added. */}
            <a className="ra-btn ra-btn-primary" href="/book-an-appointment">Book In-Person &rarr;</a>
            <a className="ra-btn ra-btn-soft" href="/book-an-appointment">Book Virtual Consult</a>
          </div>
        </div>
        <div className="ra-container preconception-contact-strip">
          <a href="tel:+916292312076"><Phone size={16} /> +91 62923 12076</a>
          <a href="mailto:fertilitywithoutborders@gmail.com"><Mail size={16} /> fertilitywithoutborders@gmail.com</a>
          <span><MapPin size={16} /> Renew Healthcare, Kolkata</span>
          <span><Clock size={16} /> Monday-Friday, 9:30 AM - 6:00 PM</span>
        </div>
      </section>
    </div>
  );
}
