/**
 * Every word on the site lives here.
 */
export const person = {
  name: 'Essam Alarbashli',
  email: 'essamalarbashli@gmail.com',
  linkedin: 'https://www.linkedin.com/in/essam-alarbashli-902b47243/',
  github: 'https://github.com/essamalarbashli',
  behance: 'https://www.behance.net/essamhesham2',
};

/** Laid in small tiles on the floor of the pool. */
export const hello = {
  title: 'Hi, I’m Essam.',
  lines: ['I design and build websites', 'your team can run.'],
};

/** Everything that floats in the pool, in the order it lines up beside an open page. */
export const floating = [
  { id: 'about', label: 'About me' },
  { id: 'triangle-events', label: 'Triangle Events' },
  { id: 'hiking-seekers', label: 'Hiking Seekers' },
  { id: 'club-websites', label: 'Club websites' },
  { id: 'brand-design', label: 'Brand design' },
  { id: 'horror-game', label: 'Horror game' },
  { id: 'contact', label: 'Say hi' },
] as const;

/** `about` is the text Google shows under the page's title. */
export const projects = [
  { slug: 'triangle-events', title: 'Triangle Events', line: 'A website and staff portal for a Saudi events company.', about: 'Case study by Essam Alarbashli: an Arabic and English website for a Saudi events company, with a private portal where staff edit, preview and publish.' },
  { slug: 'hiking-seekers', title: 'Hiking Seekers', line: 'A trip booking site for guided day hikes from Algiers.', about: 'Case study by Essam Alarbashli: a trip booking site for guided day hikes from Algiers, in English, French and Arabic, with requests confirmed by the team.' },
  { slug: 'club-websites', title: 'Club websites', line: 'Four event sites, built with my club team.', about: 'Arena 26, Jammy Jam, Elevate 2026 and Ignite: four student event websites from the NIT Computer Society in Algiers, and what Essam Alarbashli did on each.' },
  { slug: 'brand-design', title: 'Brand design', line: 'A car workshop, a wellness clinic and a design competition.', about: 'Brand design by Essam Alarbashli: the logo and guideline for Zino Services Auto, a guideline for ADALYN Wellness Clinic, and the Elevate 2026 branding.' },
  { slug: 'horror-game', title: 'Horror game', line: 'A first-person game in Unity, still in development.', about: 'A first-person horror game in Unity, set in a university at night. Essam Alarbashli leads development in a team of four. Still in development.' },
];

export const ui = { back: 'Back to the pool', next: 'Swim to', close: 'Close', day: 'Day', night: 'Night' };

/** The card that comes out of the pool when you pick the bottle. */
export const card = {
  role: 'Full-stack developer and UI/UX designer',
  place: 'Algiers',
  back: 'Open to remote internships and freelance projects, in Arabic or English.',
  turn: 'Turn it over',
  write: 'Email me',
};

export const about = {
  title: 'I’m Essam.',
  lead: 'I draw the screens, write the code behind them, and leave the people who own the site with a panel they can run themselves.',
  body: 'I’m a full-stack developer and UI/UX designer in Algiers, working in English and Arabic. I study Computer Science and AI at Numidia Institute of Technology, and finish in 2028.',
  image: '/img/arc26_03.webp',
  alt: 'Essam filming with a handheld camera from the audience seats at ARC’26',
};

export const skills = {
  title: 'What I work with',
  // Most important first: each group is set smaller than the one before it.
  groups: [
    { name: 'Websites', items: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'] },
    { name: 'Design', items: ['Figma', 'UI/UX design', 'Arabic and English layouts'] },
    { name: 'Data and servers', items: ['Node.js', 'PostgreSQL', 'Supabase'] },
    { name: 'I’ve also used', items: ['React Native', 'Unity', 'Python', 'Machine learning models', 'C', 'Assembly'] },
  ],
  note: 'I use AI tools to support my work. In progress: ClothTech, an AI wardrobe app in React Native.',
};

export const triangle = {
  label: 'My work: website',
  title: 'Triangle Events',
  summary: 'I designed and built this website for a Saudi events company. It’s in Arabic and English, with a private portal for the staff.',
  url: 'https://triangle.sa',
  urlLabel: 'Visit triangle.sa',
  // Where each part of the home page starts, in pixels down the long screenshot.
  page: {
    src: '/img/tri-long.webp', alt: 'The whole Triangle Events home page, from the opening photo to the events', width: 1279, height: 3948,
    stops: [{ label: 'Home', at: 0 }, { label: 'About', at: 800 }, { label: 'Process', at: 1700 }, { label: 'Services', at: 2570 }, { label: 'Events', at: 3200 }],
  },
  site: { title: 'One page, start to finish', body: 'It says who they are, how they work and what they offer, and ends with a way to ask for a consultation.' },
  arabic: { title: 'The same page, from the right', body: 'The Arabic site is a full version of the design with its own typeface. The logo, the menu, the icons and the arrows all change sides.', image: '/img/tri-long-ar.webp', alt: 'The Triangle Events home page in Arabic' },
  phone: {
    title: 'Made for the phone too', body: 'Both languages are laid out again for a small screen.',
    images: [
      { image: '/img/tri-phone-ar-about.webp', alt: 'The About section in Arabic on a phone' },
      { image: '/img/tri-phone-en-home.webp', alt: 'The home page in English on a phone' },
      { image: '/img/tri-phone-ar-services.webp', alt: 'The services in Arabic on a phone' },
    ],
  },
  staff: { title: 'Staff run it themselves', body: 'Edits stay in private drafts until someone publishes. If two people change the same thing, the second gets a warning and nothing is lost.' },
  note: 'Admin screen from the design file, with sample data.',
  stack: 'Next.js, TypeScript, Tailwind CSS, Supabase, Playwright',
};

export const hiking = {
  title: 'Hiking Seekers',
  summary: 'I built this trip booking site for guided day hikes from Algiers. It’s in English, French and Arabic.',
  url: 'https://hiking-seekers-web.vercel.app',
  urlLabel: 'Visit Hiking Seekers',
  stack: 'Next.js, TypeScript, Payload CMS, PostgreSQL, Playwright',
  site: { title: 'Find a hike', body: 'You can search by place, difficulty and date, or go straight to the upcoming hikes. The site is live and I’m still adding to it.', image: '/img/hs-long.webp', alt: 'The Hiking Seekers home page, then the list of upcoming hikes' },
  pick: {
    title: 'Pick the right one', body: 'A hike that’s too hard spoils the day, so distance, climb, time and price come first.',
    images: [
      { image: '/img/hs-phone-trips.webp', alt: 'The list of hikes on a phone' },
      { image: '/img/hs-phone-trip.webp', alt: 'One hike on a phone, with distance, climb, time and price' },
      { image: '/img/hs-phone-ar.webp', alt: 'The home page in Arabic on a phone' },
    ],
  },
  request: { title: 'Send a request', body: 'Name, number, how many people. There is no account to make and nothing to pay online.', note: 'From the design file.', image: '/img/hs-book.webp', alt: 'The request form, with the chosen hike beside it' },
  confirm: { title: 'The team confirms', body: 'They see who still has to reply, with a WhatsApp message ready in the guest’s own language. When a trip is full, a waiting list opens.', note: 'From the design file, with sample data.', image: '/img/hs-admin.webp', alt: 'The admin list for tomorrow’s hike, with sample guests' },
  pay: { title: 'Pay in cash on the day', body: 'That’s how the customers pay, so I built the booking around it.', note: 'An earlier version of the site was designed with', credit: 'Nihad Benane' },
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
  zino: {
    name: 'Zino Services Auto',
    body: 'I designed the logo and the full brand for a car workshop that looks after Renault and Fiat. One line draws the car, and the Z stretches out under it like a road. The 24-page guideline covers color, type and icons, and how it all works on a van, a uniform, an invoice and a post.',
    cover: { image: '/img/zino-cover.webp', alt: 'Cover of the Zino Services Auto brand guidelines: a slanted yellow panel beside the logo on black' },
    pages: [
      { label: 'Logo', image: '/img/zino-logo.webp', alt: 'Guideline page: how much empty space to keep around the logo' },
      { label: 'Color', image: '/img/zino-colour.webp', alt: 'Guideline page: how much yellow, black, white and red to use, with their codes' },
      { label: 'Type', image: '/img/zino-type.webp', alt: 'Guideline page: the two typefaces, Zalando Sans Expanded and Zalando Sans' },
      { label: 'Shapes', image: '/img/zino-shapes.webp', alt: 'Guideline page: the slant, the car line and the red spot' },
    ],
  },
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
    { label: 'Logo', image: '/img/guide-8.webp', alt: 'Guideline page: which backgrounds the logo can sit on, and which it can’t' },
    { label: 'Type', image: '/img/guide-12.webp', alt: 'Guideline page: the two typefaces, Cormorant Garamond and Readex Pro' },
    { label: 'Languages', image: '/img/guide-13.webp', alt: 'Guideline page: the same message set in English, French and Arabic' },
    { label: 'Flowers', image: '/img/guide-14.webp', alt: 'Guideline page: how to use the watercolor flowers' },
    { label: 'Voice', image: '/img/guide-17.webp', alt: 'Guideline page: explain, don’t sell' },
  ],
  event: {
    name: 'Elevate 2026',
    body: 'Branding for our club’s design competition. The canvas grid, the toolbars and the blue run through the announcements and the website.',
    post: { image: '/img/elevate-post.webp', alt: 'Elevate announcement: “Registration are now open, 12-13 Feb” on a design canvas grid, with floating toolbars' },
    site: { image: '/img/site-elevate.webp', alt: 'The Elevate website, using the same grid and blue' },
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
  photos: [
    { title: 'ARC’26', body: 'Media Manager for a two-day symposium on AI, robotics and cybersecurity. I interviewed the speakers.', image: '/img/arc26_01.webp', alt: 'Essam interviewing a speaker at ARC’26', ratio: 1.5 },
    { title: 'NCS HACK 3.0', body: 'Event Manager for our three-day hackathon in June 2026.', image: '/img/ncshack.webp', alt: 'Essam with a teammate at NCS HACK', ratio: 1.299 },
    { title: 'Elevate 2026', body: 'I hosted this two-day design competition on stage.', image: '/img/elevate.webp', alt: 'Essam on stage presenting “What is Elevate?”', ratio: 0.75 },
    { title: 'Jammy Jam', body: 'A seven-day game jam. I led the team behind its website.', image: '/img/jammy.webp', alt: 'Essam in front of the Jammy Jam banner', ratio: 0.666 },
    { title: 'Arena', body: 'A coding competition. I led the team behind its website.', image: '/img/arena.webp', alt: 'Essam helping a participant at a laptop during Arena', ratio: 0.75 },
    { title: 'Ignite', body: 'Event Manager and presenter for the December 2025 ideathon.', image: '/img/ignite.webp', alt: 'Essam speaking at a microphone at the Ignite ideathon', ratio: 1 },
  ],
  talks: { title: 'On the main stage at ARC’26', body: 'A few seconds from the talks. I ran the coverage.', video: '/img/arc26.mp4', poster: '/img/arc26-poster.webp', alt: 'Short clip of talks at ARC’26' },
};

export const background = {
  title: 'Before code, I worked live events in Saudi Arabia.',
  body: 'It’s why I build for the people who have to run things on the day.',
  roles: [
    { when: '2024 – 2025', what: 'Workforce Coordinator, ARGA', where: 'Diriyah Season in Riyadh, Red Sea Film Festival in Jeddah' },
    { when: '2024', what: 'Accreditation Supervisor, Epic Saudi', where: 'Formula SAL GT, Jeddah' },
    { when: '2022', what: 'Accreditation Agent, Sela', where: 'Jeddah Season' },
  ],
};

export const contact = {
  title: 'Have something to build?',
  body: 'I’m open to remote internships and freelance projects, in Arabic or English.',
};
