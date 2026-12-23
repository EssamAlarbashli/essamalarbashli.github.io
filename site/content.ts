/**
 * Every word on the site lives here.
 *
 * To take a project off the site, remove its card from `work.projects`.
 */
export const person = {
  name: 'Essam Alarbashli',
  email: 'essamalarbashli@gmail.com',
  linkedin: 'https://www.linkedin.com/in/essam-alarbashli-902b47243/',
  github: 'https://github.com/NightRaven20x',
};

export const hero = {
  headline: 'I design and build websites your team can run.',
  sub: 'Full-stack developer and UI/UX designer in Algiers. I work in English and Arabic.',
  cta: 'See the work',
  nav: [
    { id: 'about', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'club', label: 'Club' },
    { id: 'contact', label: 'Contact' },
  ],
  steps: [
    { title: 'First, the design.', body: 'Every screen starts in Figma, with spacing, type and states worked out before any code.' },
    { title: 'Then, the build.', body: 'The design becomes components in React, Next.js and TypeScript, with a database behind them.' },
    { title: 'Then it’s yours.', body: 'Your team writes a draft in the admin panel and publishes it. The page changes.' },
  ],
  draft: 'Your team can change this line.',
};

export const intro = {
  text: 'I’m Essam. I draw the screens, write the code behind them, and leave the people who own the site with a panel they can run themselves.',
  image: '/img/arc26_03.webp',
  alt: 'Essam filming with a handheld camera from the audience seats at ARC’26',
};

export const skills = {
  title: 'What I work with',
  groups: [
    { title: 'Interface', items: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'React Native'] },
    { title: 'Server and data', items: ['Node.js', 'PostgreSQL', 'SQL', 'Zod', 'Supabase', 'Payload CMS'] },
    { title: 'AI', items: ['Python', 'Machine learning models'] },
    { title: 'Games and low level', items: ['Unity', 'C', 'Assembly'] },
    { title: 'Design and testing', items: ['Figma', 'UI/UX design', 'Arabic and English layouts', 'Playwright'] },
  ],
};

/** The cards on the home page, in order. Each one opens its own page at /work/<slug>/. */
export const work = {
  title: 'My work',
  body: 'Five projects. Pick one to see how it came together.',
  open: 'View project',
  next: 'Next project',
  all: 'All projects',
  projects: [
    { slug: 'triangle-events', title: 'Triangle Events', line: 'A website and staff portal for a Saudi events company.', image: '/img/tri-home.webp', width: 1630, height: 814, alt: 'Triangle Events home page' },
    { slug: 'hiking-seekers', title: 'Hiking Seekers', line: 'A trip booking site for guided day hikes from Algiers.', image: '/img/hs-home.webp', width: 1630, height: 813, alt: 'Hiking Seekers home page' },
    { slug: 'club-websites', title: 'Club websites', line: 'Four event sites, built with my club team.', image: '/img/site-jammy.webp', width: 1280, height: 2700, alt: 'Jammy Jam website in a retro pixel game style' },
    { slug: 'brand-design', title: 'Brand design', line: 'A wellness clinic and a design competition.', image: '/img/adalyn-card.webp', width: 1003, height: 648, alt: 'ADALYN business card with blue watercolor flowers' },
    { slug: 'horror-game', title: 'Horror game', line: 'A first-person game in Unity, still in development.', image: '/img/game-lane.webp', width: 1536, height: 864, alt: 'A hand holds a lighter in a dark hall' },
  ],
};
export type Project = (typeof work.projects)[number];

export const triangle = {
  label: 'My work: website',
  title: 'Triangle Events',
  summary: 'I designed and built this website for a Saudi events company. It’s in Arabic and English, with a private portal for the staff.',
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
  label: 'My work: website',
  title: 'Hiking Seekers',
  url: 'https://hiking-seekers-web.vercel.app',
  urlLabel: 'Visit Hiking Seekers',
  hike: 'Akouker summit',
  climb: 900,
  steps: [
    { title: 'Hiking Seekers', body: 'I built this trip booking site for guided day hikes from Algiers. It’s in English, French and Arabic.' },
    { title: 'Pick a hike', body: 'A hike that’s too hard spoils the day, so distance, climb, time and price come first.' },
    { title: 'Send a request', body: 'Name, number, how many people. There is no account to make and nothing to pay online.', note: 'From the design file.' },
    { title: 'The team confirms', body: 'They see who still has to reply, with a WhatsApp message ready in the guest’s own language. When a trip is full, a waiting list opens.', note: 'From the design file, with sample data.' },
    { title: 'Pay in cash on the day', body: 'That’s how the customers pay, so I built the booking around it. The site is live and I’m still adding to it.', note: 'An earlier version of the site was designed with', credit: 'Nihad Benane' },
  ],
  stack: 'Next.js, TypeScript, Payload CMS, PostgreSQL, Playwright',
};

export const sites = {
  label: 'My work: club websites',
  title: 'More websites, built with my club team.',
  body: 'Our student club runs its own events, and each one gets its own website. I led the development team, and these are four from the past year.',
  items: [
    { title: 'Arena 26', body: 'A coding competition site with team registration, answer submissions and an admin dashboard.', part: 'I led the team. Fadi wrote most of the code.', stack: 'JavaScript, Node.js, Redis', image: '/img/site-arena.webp', height: 2500, alt: 'Arena 26 website: a dark opening with “Think fast, gain more”, then the challenge and the schedule', url: 'https://arena-26.vercel.app', urlLabel: 'Visit Arena 26' },
    { title: 'Jammy Jam', body: 'A game jam site with registration, game submissions and a jury room for scoring.', part: 'I led the team and worked on the home page. Manar wrote most of the code, with Fadi, Fadel and other members.', stack: 'Next.js, TypeScript, Tailwind CSS, Supabase', image: '/img/site-jammy.webp', height: 2700, alt: 'Jammy Jam website in a retro pixel game style, with a blue sky and floating islands', url: 'https://github.com/NCSclub/Jammy-Jam', urlLabel: 'See the code' },
    { title: 'Elevate 2026', body: 'The site for our two-day design competition, with a countdown to the start.', part: 'Fadel and I built it. I also designed the branding in Figma.', stack: 'Next.js, TypeScript, Tailwind CSS', image: '/img/site-elevate.webp', height: 1450, alt: 'Elevate website: “Where design elevates brands” on a light grid, like a design canvas' },
    { title: 'Ignite', body: 'A three-day ideathon site with registration, project submissions and a dashboard for the organizers.', part: 'I oversaw the project. Manar, Fadi, Wassim and Salma built it.', stack: 'Next.js, TypeScript, Tailwind CSS, Supabase', image: '/img/site-ignite.webp', height: 1900, alt: 'Ignite website: “Where ideas ignite innovation” on black with orange sparks', url: 'https://github.com/NCSclub/ignite', urlLabel: 'See the code' },
  ] as { title: string; body: string; part: string; stack: string; image: string; height: number; alt: string; url?: string; urlLabel?: string }[],
};

export const brand = {
  label: 'My work: brand design',
  title: 'Brand design, down to the rules.',
  name: 'ADALYN Wellness Clinic',
  body: 'A brand guideline and business card for a doctor-led clinic in Algiers. The clinic supplied its logo, and I built the rest around it. It covers color, type, layout and tone of voice, in English, French and Arabic.',
  card: { image: '/img/adalyn-card.webp', alt: 'ADALYN business card: the logo on warm linen, with blue watercolor flowers and a thin gold line in the corner' },
  coloursNote: 'Mostly linen, then blue, with a touch of gold.',
  // Shares come from the guideline's own proportion chart.
  colours: [
    { name: 'Linen', hex: '#f7f0e8', share: 60 },
    { name: 'Pale mist', hex: '#e3e9f3', share: 15 },
    { name: 'Navy', hex: '#2e3f55', share: 13 },
    { name: 'Dusty blue', hex: '#5d7e9c', share: 9 },
    { name: 'Gold', hex: '#b58e4c', share: 3 },
  ],
  pages: [
    { image: '/img/adalyn-logo.webp', alt: 'Guideline page: which backgrounds the logo can sit on, and which it can’t' },
    { image: '/img/adalyn-type.webp', alt: 'Guideline page: the two typefaces, Cormorant Garamond and Readex Pro, in Latin and Arabic' },
    { image: '/img/adalyn-voice.webp', alt: 'Guideline page: the same message set in English, French and Arabic' },
  ],
  event: {
    name: 'Elevate 2026',
    body: 'Branding for our club’s design competition. The canvas grid, the toolbars and the blue run through the announcements and the website.',
    images: [
      { image: '/img/elevate-post.webp', width: 550, height: 688, alt: 'Elevate announcement: “Registration are now open, 12-13 Feb” on a design canvas grid, with floating toolbars' },
      { image: '/img/site-elevate.webp', width: 1280, height: 1450, alt: 'The Elevate website, using the same grid and blue' },
    ],
  },
};

export const game = {
  label: 'My work: game',
  title: 'I’m making a horror game.',
  body: 'A short first-person game in Unity, set in a university at night. Sound attracts the monster, and light gives you away. It’s still in development.',
  rule: 'When the clock runs out, it finds you.',
  team: 'I lead development in a team of four. Dhia works on code, levels and sound, Nihad on art direction, and Karim on 3D and lighting.',
  stack: 'Unity 6, C#, Blender, Figma, with asset packs and AI tools',
  dark: { image: '/img/game-lane.webp', alt: 'In the game: a hand holds a lighter in a dark hall with event banners' },
  red: { image: '/img/game-red.webp', alt: 'In the game: the corridor turns red with nine seconds left on the clock' },
};

export const club = {
  title: 'I also run the events.',
  body: 'I’m Vice President of the NIT Computer Society in Algiers, about 200 members. Before that I led its development team.',
  cards: [
    { title: 'ARC’26', theme: 'arc', body: 'Media Manager for a two-day symposium on AI, robotics and cybersecurity. I ran the coverage and interviewed speakers.', image: '/img/arc26_01.webp', ratio: '1400 / 933', alt: 'Essam interviewing a speaker at ARC’26' },
    { title: 'The talks', theme: 'arc', body: 'A few seconds from the main stage at ARC’26.', image: '/img/arc26-poster.webp', ratio: '720 / 640', alt: 'Short clip of talks at ARC’26', video: '/img/arc26.mp4' },
    { title: 'Arena', theme: 'arena', logo: '/img/logo-arena.webp', body: 'Code, logic and reverse coding against the clock. I led the team behind the website.', image: '/img/arena.webp', ratio: '960 / 1280', alt: 'Essam helping a participant at a laptop during Arena' },
    { title: 'NCS HACK 3.0', theme: 'hack', body: 'Event Manager for our three-day hackathon in June 2026: planning, budget, and fixing problems while teams built through the night.', image: '/img/ncshack.webp', ratio: '998 / 768', alt: 'Essam with a teammate at NCS HACK' },
    { title: 'Elevate 2026', theme: 'elevate', logo: '/img/logo-elevate.webp', body: 'I hosted this two-day design competition on stage, after helping build its website.', image: '/img/elevate.webp', ratio: '960 / 1280', alt: 'Essam on stage presenting “What is Elevate?”' },
    { title: 'Jammy Jam', theme: 'jammy', logo: '/img/logo-jammy.webp', body: 'A seven-day game jam. I led the team behind its website.', image: '/img/jammy.webp', ratio: '853 / 1280', alt: 'Essam in front of the Jammy Jam banner' },
    { title: 'Ignite', theme: 'ignite', logo: '/img/logo-ignite.webp', body: 'Event Manager for the December 2025 ideathon, and one of its presenters.', image: '/img/ignite.webp', ratio: '1', alt: 'Essam speaking at a microphone at the Ignite ideathon' },
  ] as { title: string; body: string; image: string; alt: string; ratio: string; theme: string; logo?: string; video?: string }[],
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
    { title: 'Working on', body: 'ClothTech, an AI wardrobe app in React Native, and a first-person horror game in Unity with a student team.' },
    { title: 'Using AI', body: 'I use AI tools to support my work.' },
  ],
};

export const contact = {
  title: 'Have something to build?',
  body: 'I’m open to remote internships and freelance projects, in Arabic or English.',
};
