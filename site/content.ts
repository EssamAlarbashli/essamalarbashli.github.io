/**
 * Every word on the site lives here.
 *
 * To take a project off the site, set its `show` to false.
 */
export const person = {
  name: 'Essam Alarbashli',
  email: 'essamalarbashli@gmail.com',
  linkedin: 'https://www.linkedin.com/in/essam-alarbashli-902b47243/',
  github: 'https://github.com/NightRaven20x',
};

export const hero = {
  headline: { en: 'I design and build websites that read both ways.', ar: 'أصمّم وأبني مواقع تُقرأ من الاتجاهين.' },
  sub: {
    en: 'Full-stack developer and UI/UX designer in Algiers. Arabic and English sites, with admin panels your team can run.',
    ar: 'مطوّر ويب ومصمّم واجهات في الجزائر العاصمة. مواقع بالعربية والإنجليزية، مع لوحة تحكّم يديرها فريقك.',
  },
  cta: { en: 'See the work', ar: 'شاهد الأعمال' },
  nav: [
    { id: 'work', en: 'Work', ar: 'الأعمال' },
    { id: 'club', en: 'Club', ar: 'النادي' },
    { id: 'contact', en: 'Contact', ar: 'تواصل' },
  ],
  steps: [
    { title: 'First, the design.', body: 'Every screen starts in Figma, with spacing, type and states worked out before any code.' },
    { title: 'Then, the build.', body: 'The design becomes components in React, Next.js and TypeScript, with a database behind them.' },
    { title: 'In both directions.', body: 'Arabic reads from the right, so the whole layout changes sides. The type, the buttons and the arrows go with it.' },
    { title: 'Then it’s yours.', body: 'Your team writes a draft in the admin panel and publishes it. The page changes.' },
  ],
  draft: 'Your team can change this line.',
};

export const intro =
  'I’m Essam. I draw the screens, write the code behind them, and leave the people who own the site with a panel they can run themselves.';

export const triangle = {
  show: true,
  title: 'Triangle Events',
  summary: 'The Arabic and English website of a Saudi events company, with a private portal for its staff. I designed it in Figma and built it through to launch.',
  url: 'https://triangle.sa',
  urlLabel: 'Visit triangle.sa',
  steps: [
    { title: 'One page that tells the story', body: 'Who they are, how they work, what they offer, and a way to ask for a consultation.' },
    { title: 'The same page, from the right', body: 'The Arabic site is a full version of the design with its own typeface. The logo, the menu, the icons and the arrows all change sides.' },
    { title: 'Staff run it themselves', body: 'Edits stay in private drafts until someone publishes. If two people change the same thing, the second gets a warning and nothing is lost.' },
  ],
  note: 'Admin screen from the design file, with sample data.',
  stack: 'Next.js, TypeScript, Tailwind CSS, Supabase, Playwright',
};

export const hiking = {
  show: true,
  title: 'Hiking Seekers',
  url: 'https://hiking-seekers-web.vercel.app',
  urlLabel: 'Visit Hiking Seekers',
  hike: 'Akouker summit',
  climb: 900,
  steps: [
    { title: 'Hiking Seekers', body: 'A trip booking site in English, French and Arabic for guided day hikes from Algiers.' },
    { title: 'Pick a hike', body: 'A hike that’s too hard spoils the day, so distance, climb, time and price come first.' },
    { title: 'Send a request', body: 'Name, number, how many people. There is no account to make and nothing to pay online.', note: 'From the design file.' },
    { title: 'The team confirms', body: 'They see who still has to reply, with a WhatsApp message ready in the guest’s own language. When a trip is full, a waiting list opens.', note: 'From the design file, with sample data.' },
    { title: 'Pay in cash on the day', body: 'That’s how the customers pay, so I built the booking around it. The site is live and I’m still adding to it.', note: 'An earlier version of the site was designed with Nihad Beniman.' },
  ],
  stack: 'Next.js, TypeScript, Payload CMS, PostgreSQL, Playwright',
};

export const club = {
  title: 'I also help run a student club.',
  body: 'I’m Vice President of the NIT Computer Society in Algiers, about 200 members. Before that I led its development team.',
  cards: [
    { title: 'ARC’26', body: 'Media Manager for a two-day symposium on AI, robotics and cybersecurity. I ran the coverage and interviewed speakers.', image: '/img/arc26_03.webp', alt: 'Essam filming with a handheld camera from the audience seats at ARC’26' },
    { title: 'Arena 26', body: 'I led the team behind the website for this coding event. Fadi wrote most of the code.', tone: 'ink' },
    { title: 'Jammy Jam', body: 'I led the team behind this game jam’s website, with registration, submissions and a jury room. Manar wrote most of the code, with Fadi, Fadel and other members.', tone: 'cobalt' },
    { title: 'Elevate 2026', body: 'A design competition I hosted. I also designed its branding in Figma.', tone: 'marigold' },
  ],
};

export const background = {
  title: 'Before code, I worked live events in Saudi Arabia.',
  body: 'It’s why I build for the people who have to run things on the day.',
  roles: [
    { when: '2024 – 2025', what: 'Workforce Coordinator, ARGA', where: 'Diriyah Season in Riyadh, Red Sea Film Festival in Jeddah' },
    { when: '2024', what: 'Accreditation Supervisor, Epic Saudi', where: 'Formula SAL GT, Jeddah' },
    { when: '2022', what: 'Accreditation Agent, Sela', where: 'Jeddah Season' },
  ],
  facts: [
    { title: 'Studying', body: 'Computer Science and AI at Numidia Institute of Technology, finishing in 2028.' },
    { title: 'Building with', body: 'TypeScript, React, Next.js, PostgreSQL, Supabase, Payload CMS, Python, C and Figma. I train machine learning models in Python too.' },
    { title: 'Working on', body: 'ClothTech, an AI wardrobe app in React Native, and a first-person horror game in Unity with a student team.' },
    { title: 'Using AI', body: 'AI tools are part of how I work, and I can explain everything I build.' },
  ],
};

export const contact = {
  title: 'Have something to build?',
  body: 'I’m open to remote internships and freelance projects, in Arabic or English.',
};
