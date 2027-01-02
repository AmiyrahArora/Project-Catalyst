// Content for Project Catalyst. Text comes from the team's Google Doc.
// Photos are loaded from the public Google Drive folder in `src/drive.ts`.

/** Build a URL for a local fallback file in `public/`, keeping spaces and case in the filename. */
export const assetUrl = (file: string) => `${import.meta.env.BASE_URL}${file.split('/').map(encodeURIComponent).join('/')}`

export type TeamMember = {
  /** Stable key used by showcase slides and group photo hotspots. */
  id: string
  name: string
  role: string
  /** File name used to find the photo in the Drive folder, or the local fallback in `public/`; null when there is no photo yet. */
  photo: string | null
  founder?: boolean
  introduction: string
}

/**
 * A showcase slide shows either a team member portrait or a session photograph.
 * The caption is read from the slide itself: only portrait slides have a member.
 * Session slides never show a member name.
 */
export type ShowcaseSlide =
  | { id: string; kind: 'portrait'; art: number; memberId: string }
  | { id: string; kind: 'showcase'; art: number; image?: string }

export type GroupHotspot = {
  memberId: string
  /** Outline of this member in the group photo, as [x, y] pixel points in the image. */
  polygon: [number, number][]
}

export type StatItem = {
  /** Icon key shown above the figure: eye, trees, school, book, heart or people. */
  icon: string
  /** Figure as text, for example `18.72%` or `0/2`. Each number counts up on screen. */
  figure: string
  label: string
  description: string
}

type WorkItem = {
  title: string
  description: string
  goal?: string
  detailsTitle?: string
  details?: string[]
  note?: string
  /** Invitation line shown above the link button. */
  cta?: string
  /** Label of a link to the contact section, shown under the link button. */
  questions?: string
  link?: { label: string; url: string }
}

export const content = {
  tagline: 'Small ideas. Meaningful action. Lasting change.',
  about: [
    "Project Catalyst aims to empower the younger generation by building awareness and understanding of their fundamental human rights. As the world's most populous country, India is home to millions of children, many of whom continue to face challenges in accessing and exercising their basic rights.",
    'Through interactive and engaging sessions conducted in collaboration with NGOs, we strive to make children more aware of their rights, including the right to education, equality, freedom of expression and protection.',
    'By encouraging open discussions, creative activities and meaningful participation, we hope to create an environment where children feel informed, confident and empowered to stand up for themselves and others.',
    "At Project Catalyst, we believe that understanding one's rights is the first step towards building a more informed, equitable and responsible generation.",
  ],
  // Keep the eight-member structure. Roles come from the team document.
  // Photos use the original uploaded filenames.
  team: [
    { id: 'tania', name: 'Tania Gupta', role: 'Founder', founder: true, photo: 'team/tania.jpeg', introduction: "I'm Tania, the one who takes nothing but food seriously." },
    { id: 'advika', name: 'Advika Jain', role: 'Logistics Head', photo: 'team/advika.jpeg', introduction: "I'm Advika, the one who has a backup plan for the backup plan." },
    { id: 'kaashvi', name: 'Kaashvi Agarwal', role: 'Logistics Head', photo: 'team/kaashvi.jpeg', introduction: "I'm Kaashvi, the one who became the Logistics Head because organising chaos is her favourite extracurricular activity." },
    { id: 'mihira', name: 'Mihira Kasliwal', role: 'Media Head', photo: 'team/mihira.jpeg', introduction: "I'm Mihira, a walking collection of unfinished Google Docs." },
    { id: 'amiyrah', name: 'Amiyrah Arora', role: 'Media & Tech Head', photo: 'team/amiyrah.jpeg', introduction: "I'm Amiyrah, the one who has 47 ideas before breakfast, and probably has 37 tabs open at any given time." },
    { id: 'simran', name: 'Simran Mohan', role: 'Outreach Head', photo: 'team/simran.JPG', introduction: "I'm Simran, the one who thinks that browsing tyrant tutorials for research purposes while eating frozen-themed cereal is \"completely normal\" which is a big mistake because lamb is life." },
    { id: 'paarkhee', name: 'Paarkhee Kothari', role: 'Photography Head', photo: 'team/paarkhee.JPG', introduction: "I'm Paarkhee, the one who says 'one more picture' and takes twenty." },
    { id: 'dianaa', name: 'Dianaa Mathur', role: 'Photography Head', photo: 'team/dianaa.jpeg', introduction: "I'm Dianaa, the one who believes the perfect picture exists. Unfortunately, it takes 500 attempts to find it." },
  ] as TeamMember[],
  // Portrait slides show that member's own photograph and name.
  // Showcase slides have no member. A future session photo can be added as `image` (for example 'showcase/session-01.jpeg').
  showcase: {
    slides: [
      { id: 'portrait-tania', kind: 'portrait', art: 0, memberId: 'tania' },
      { id: 'showcase-01', kind: 'showcase', art: 1 },
      { id: 'portrait-advika', kind: 'portrait', art: 2, memberId: 'advika' },
      { id: 'showcase-02', kind: 'showcase', art: 3 },
      { id: 'portrait-kaashvi', kind: 'portrait', art: 4, memberId: 'kaashvi' },
      { id: 'showcase-03', kind: 'showcase', art: 5 },
      { id: 'portrait-mihira', kind: 'portrait', art: 0, memberId: 'mihira' },
      { id: 'showcase-04', kind: 'showcase', art: 2 },
      { id: 'portrait-amiyrah', kind: 'portrait', art: 4, memberId: 'amiyrah' },
      { id: 'showcase-05', kind: 'showcase', art: 1 },
      { id: 'portrait-simran', kind: 'portrait', art: 3, memberId: 'simran' },
      { id: 'showcase-06', kind: 'showcase', art: 5 },
      { id: 'portrait-paarkhee', kind: 'portrait', art: 0, memberId: 'paarkhee' },
      { id: 'showcase-07', kind: 'showcase', art: 2 },
      { id: 'portrait-dianaa', kind: 'portrait', art: 1, memberId: 'dianaa' },
      { id: 'showcase-08', kind: 'showcase', art: 4 },
    ] as ShowcaseSlide[],
  },
  teamPage: {
    introduction: 'Meet the people behind Project Catalyst — a team of young changemakers bringing big ideas and fresh perspectives together to turn small ideas into meaningful action and lasting change.',
    founderIntroduction: "Hi! I'm Tania, the founder of Project Catalyst. Honestly, this project is like a dream come true. Ever since 2nd grade when I learnt the term 'human rights' I've always wondered if other people outside my world actually knew what this was. Then recently I researched upon it and realised that most kids my age didn't even know something like this existed. That is how the idea of Project Catalyst came to me. It's a blend of awareness, interaction, and fun! We aim to make children more aware of their rights so that justice can be served to them. Because if one doesn't know their rights, how can they ask for them?",
  },
  stats: {
    label: '[ 02 ] / The need',
    title: 'The need is real.',
    subtitle: 'Millions of children and communities still lack access to basic support.',
    // Fallback figures. When the Google Sheet is connected (see `src/stats.ts`), its rows replace these.
    items: [
      { icon: 'eye', figure: '0/2', label: 'Children Need Vision Support', description: 'Vision problems can reduce focus, reading ability, classroom participation and long-term academic growth.' },
      { icon: 'trees', figure: '18.72%', label: 'Tree Cover in India', description: 'Limited tree cover means hotter surroundings, poorer air quality, weaker soil, and fewer natural habitats.' },
      { icon: 'school', figure: '5.2%', label: 'Schools Have Activity Rooms', description: 'Limited creative spaces reduce imagination, teamwork, social skills, and overall growth beyond academics.' },
    ] as StatItem[],
  },
  teamPhoto: {
    image: 'team/group photo.jpeg',
    width: 1600,
    height: 1066,
    alt: 'Group photograph of the Project Catalyst team at a community session.',
    // Outline of each member in the group photo, as [x, y] pixel points in the
    // 1600 × 1066 image, in order from left to right. Follow the team's annotated
    // copy of the photo. Dianaa is not in this photo, so she has no outline.
    hotspots: [
      { memberId: 'paarkhee', polygon: [[186,348],[232,352],[250,392],[256,455],[268,498],[282,545],[278,700],[272,790],[268,860],[262,1066],[92,1066],[78,920],[55,905],[26,888],[20,700],[22,560],[45,512],[110,492],[132,440],[140,388]] },
      { memberId: 'simran', polygon: [[350,362],[398,372],[412,420],[410,480],[432,500],[448,545],[444,700],[434,775],[438,1066],[255,1066],[252,800],[254,700],[252,550],[270,505],[295,490],[292,430],[305,385]] },
      { memberId: 'advika', polygon: [[462,400],[512,410],[535,455],[535,515],[568,555],[570,640],[558,790],[552,900],[548,1066],[398,1066],[400,880],[388,790],[378,640],[385,560],[408,535],[400,470],[415,420]] },
      { memberId: 'kaashvi', polygon: [[612,382],[660,392],[678,440],[678,505],[702,545],[712,620],[700,800],[682,950],[670,1066],[535,1066],[530,900],[540,780],[545,600],[555,520],[565,430],[582,395]] },
      { memberId: 'tania', polygon: [[1215,374],[1262,382],[1276,430],[1272,486],[1305,500],[1310,600],[1298,672],[1250,700],[1190,690],[1168,640],[1165,540],[1172,488],[1180,450],[1180,400]] },
      { memberId: 'mihira', polygon: [[1310,402],[1338,382],[1370,384],[1396,406],[1408,444],[1425,470],[1438,500],[1465,535],[1485,580],[1492,630],[1482,690],[1458,742],[1318,742],[1284,715],[1272,650],[1278,580],[1288,530],[1290,480],[1298,435]] },
      { memberId: 'amiyrah', polygon: [[1400,336],[1435,342],[1455,375],[1462,425],[1490,448],[1520,420],[1535,350],[1530,295],[1550,262],[1585,275],[1595,360],[1592,440],[1560,472],[1520,486],[1516,530],[1524,575],[1514,610],[1540,650],[1562,710],[1578,800],[1588,900],[1590,1000],[1585,1045],[1520,1050],[1495,1040],[1482,980],[1472,880],[1462,790],[1468,720],[1472,660],[1470,620],[1448,580],[1432,545],[1405,525],[1378,510],[1362,480],[1370,440],[1378,400],[1382,360]] },
    ] as GroupHotspot[],
  },
  volunteer: {
    introduction: 'Volunteer with Project Catalyst and help create meaningful learning experiences for children. Join us in spreading awareness about social issues, promoting creativity and making a difference in our communities. No prior experience is required!',
    applicationUrl: 'https://forms.gle/cWBXjSiCHCFjrhQc9',
    opportunities: [
      { title: 'Media & Marketing', description: 'Help manage our social media presence by creating engaging posts, reels and awareness content.' },
      { title: 'Logistics & Finance', description: 'Help organise educational sessions, prepare activities, coordinate resources and ensure everything runs smoothly.' },
      { title: 'Field Volunteering & Photography', description: 'Participate in sessions, interact with children and capture moments that document our journey and impact.' },
    ],
  },
  donations: {
    introduction: 'Your contribution helps Project Catalyst provide learning kits to underprivileged children in Jaipur and conduct interactive educational sessions on human rights and social issues. With each kit costing just ₹120, even a small donation can make a difference.',
    // Cropped QR image shown in the Donate section. Local copy: public/work/donation-qr.png.
    qrImage: 'work/donation-qr.png',
    // Original upload in the Drive folder. Keep it out of the showcase.
    sourceImage: 'work/qrcode.jpeg',
  },
  workPhoto: {
    // Logo shown in the "Our work" section. It sits straight on the cream background
    // with no frame. The Drive folder has `ourwork.png`, or save a local copy at
    // `public/work/ourwork.png`.
    image: 'work/ourwork.png',
    alt: 'Project Catalyst logo.',
  },
  aboutPhoto: {
    // Photo shown in the "About us" section. The Drive folder has `aboutus.jpeg`,
    // or save a local copy at `public/work/aboutus.jpeg`.
    image: 'work/aboutus.jpeg',
    alt: 'The Project Catalyst team with children at an awareness session.',
  },
  work: [
    {
      title: 'Awareness sessions',
      description: 'We conduct awareness sessions to introduce children to the 30 Articles of the Universal Declaration of Human Rights (UDHR), exploring one human right at a time. Each session explains a right in simple, easy-to-understand language and connects it to real-life situations that children can relate to. Through discussions, examples and interactive activities, we encourage children to recognise their rights, understand why they matter and become more aware of the rights of others.',
      goal: 'To make every child aware of their rights and empower them with the knowledge to stand up for themselves and others.',
    },
    {
      title: 'Learning kits',
      description: 'At every awareness session, we provide children with their own learning kits containing stationery and creative materials. Each kit includes a colouring and activity book, crayons, pencils and other goodies that children can use during and after the session. Designed to make learning more enjoyable, these kits encourage children to explore human rights through colouring, drawing and interactive activities. They also give children something tangible to take home, allowing them to continue learning and expressing their creativity beyond the session.',
      goal: 'To make learning about human rights creative, engaging and memorable for every child.',
    },
    {
      title: 'The Human Rights Book Project',
      description: 'What if stories could help children understand their rights? Through the Human Rights Book Project, Project Catalyst invites writers of all ages to use their creativity to spread awareness about human rights. We are creating an upcoming book featuring original short stories inspired by the 30 Articles of the Universal Declaration of Human Rights. Each story will introduce Catalina, our superhero, who guides children through situations where their human rights are being neglected and helps them overcome these challenges.',
      detailsTitle: 'How to participate',
      details: [
        'Write an original story based on any one of the 30 human rights.',
        'Include Catalina, our superhero, as a character in your story.',
        'Keep your story between 100–120 words.',
        'Use simple, accessible language suitable for all age groups.',
        'Submit as many stories as you like!',
      ],
      note: 'Only one story will be selected for each human right. Every selected author will receive recognition for their contribution. The book will also have a Hindi version to make the stories more accessible to the children at the NGOs we work with.',
      cta: 'Ready to become a published author? Be a part of the Human Rights Book Project!',
      questions: 'For queries, contact us',
      link: { label: 'Submit your story here', url: 'https://forms.gle/JHzSKAhJDuoB9N1c8' },
    },
  ] as WorkItem[],
  email: 'projectcatalyst08@gmail.com',
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/project_.catalyst/' },
  ],
}
