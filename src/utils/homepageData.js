export { SKILL_CATEGORIES } from './skillMasterList';

export const FEATURED_PROVIDERS = [
  {
    id: 'meera-sharma',
    name: 'Meera Sharma',
    role: 'Retired School Teacher',
    category: 'education',
    skillOffered: 'Mathematics & Science Tutoring',
    description:
      'Helping middle and high school students build strong fundamentals with patient, neighbourhood-based lessons.',
    location: 'Greenwood Neighbourhood',
    sessionType: 'Free',
    initials: 'MS',
    wantsToLearn: 'Smartphone & Digital Banking Basics',
    bio: 'Sample profile: Retired high school mathematics teacher with 25 years of classroom experience, offering free evening study support to local students.',
  },
  {
    id: 'arjun-patel',
    name: 'Arjun Patel',
    role: 'College Computer Science Student',
    category: 'computer',
    skillOffered: 'Basic Computer & Office Skills',
    description:
      'Patient, step-by-step guidance on laptops, email, spreadsheets, and safe internet use for beginners and seniors.',
    location: 'Oakridge Community',
    sessionType: 'Skill Exchange',
    initials: 'AP',
    wantsToLearn: 'Tailoring & Garment Alterations',
    bio: 'Sample profile: Final-year college student who enjoys helping homemakers, small shop owners, and seniors become confident with computers.',
  },
  {
    id: 'fatima-khan',
    name: 'Fatima Khan',
    role: 'Home-Based Tailor & Designer',
    category: 'tailoring',
    skillOffered: 'Tailoring & Embroidery',
    description:
      'Hands-on sewing machine training, everyday alterations, blouse stitching, and traditional hand embroidery.',
    location: 'Maple Street East',
    sessionType: 'Affordable',
    initials: 'FK',
    wantsToLearn: 'Spoken English Practice',
    bio: 'Sample profile: Skilled homemaker and local tailor teaching practical stitching skills so neighbours can save money or start home tailoring.',
  },
  {
    id: 'ravi-verma',
    name: 'Ravi Verma',
    role: 'Local Artisan & Woodworker',
    category: 'handicraft',
    skillOffered: 'Woodcraft & Traditional Handicrafts',
    description:
      'Preserving heritage hand-carving, bamboo craft, and small wooden home decor techniques through weekend workshops.',
    location: 'Artisan Colony',
    sessionType: 'Affordable',
    initials: 'RV',
    wantsToLearn: 'Social Media for Local Crafts',
    bio: 'Sample profile: Second-generation artisan dedicated to passing traditional handicraft skills to local youth.',
  },
  {
    id: 'anita-dsouza',
    name: 'Anita D’Souza',
    role: 'Home Baker & Culinary Coach',
    category: 'cooking',
    skillOffered: 'Home Baking & Healthy Cooking',
    description:
      'Learn simple oven-free and oven baking, everyday tiffin ideas, and hygienic home-kitchen preparation.',
    location: 'Lakeside Avenue',
    sessionType: 'Skill Exchange',
    initials: 'AD',
    wantsToLearn: 'Home Terrace Gardening',
    bio: 'Sample profile: Passionate home baker sharing practical kitchen skills with college students and young families in the neighbourhood.',
  },
  {
    id: 'david-thomas',
    name: 'David Thomas',
    role: 'Communication & Language Coach',
    category: 'language',
    skillOffered: 'Spoken English & Interview Prep',
    description:
      'Friendly local conversation circles and job-interview practice for students and first-time job seekers.',
    location: 'Central Market Area',
    sessionType: 'Free',
    initials: 'DT',
    wantsToLearn: 'Regional Cooking',
    bio: 'Sample profile: Community volunteer helping local youth and homemakers speak confidently in interviews and daily life.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Discover',
    description: 'Find people nearby who offer practical skills you want to learn.',
    iconName: 'Search',
  },
  {
    step: '02',
    title: 'Connect',
    description: 'Contact local providers and request a learning session or skill swap.',
    iconName: 'MessageSquareHeart',
  },
  {
    step: '03',
    title: 'Learn & Share',
    description: 'Attend sessions, exchange knowledge, and grow together with your community.',
    iconName: 'Users',
  },
];

export const COMMUNITY_BENEFITS = [
  {
    id: 'accessible',
    title: 'Making Learning Accessible',
    description:
      'Connecting neighbours with free and affordable practical instruction right where they live.',
    iconName: 'BookOpenCheck',
  },
  {
    id: 'local-talent',
    title: 'Supporting Local Talent',
    description:
      'Helping skilled workers, retired teachers, and local experts earn recognition and livelihood opportunities.',
    iconName: 'Award',
  },
  {
    id: 'empowerment',
    title: 'Women & Youth Empowerment',
    description:
      'Creating safe, flexible spaces for homemakers, students, and young adults to build employable skills.',
    iconName: 'Sparkles',
  },
  {
    id: 'traditional',
    title: 'Preserving Traditional Skills',
    description:
      'Passing down handicrafts, tailoring, regional cooking, and artisan trades to the next generation.',
    iconName: 'Hammer',
  },
  {
    id: 'neighbourhood',
    title: 'Strengthening Neighbourhood Connections',
    description:
      'Turning everyday skill sharing into lasting trust, mutual support, and stronger local communities.',
    iconName: 'HeartHandshake',
  },
];

export const SKILL_EXCHANGES = [
  {
    id: 'swap-1',
    member: 'Arjun & Fatima (Sample)',
    initials: 'AF',
    location: 'Oakridge & Maple Street',
    offering: 'Basic Computer Skills',
    seeking: 'Tailoring Lessons',
    availability: 'Weekend Afternoons',
    duration: '1 hour / week',
  },
  {
    id: 'swap-2',
    member: 'Meera & Priya (Sample)',
    initials: 'MP',
    location: 'Greenwood Neighbourhood',
    offering: 'School Math Tutoring',
    seeking: 'Terrace Gardening',
    availability: 'Tue & Thu Evenings',
    duration: '45 min / week',
  },
  {
    id: 'swap-3',
    member: 'Ravi & Anita (Sample)',
    initials: 'RA',
    location: 'Artisan Colony',
    offering: 'Handicraft & Woodwork',
    seeking: 'Home Baking Basics',
    availability: 'Saturday Mornings',
    duration: '1 hour / week',
  },
];

export const TESTIMONIALS = [
  {
    id: 't1',
    quote:
      'I taught basic spreadsheet skills to a neighbour and learned garment alterations in return. It saved us both money and built a real friendship.',
    author: 'Sample Learner Story — Kavita R.',
    role: 'Homemaker • Sample Testimonial',
    initials: 'KR',
  },
  {
    id: 't2',
    quote:
      'As a retired teacher, sharing math lessons with students on my street gives me purpose and keeps me connected to the community.',
    author: 'Sample Provider Story — Mr. Nair',
    role: 'Retired Teacher • Sample Testimonial',
    initials: 'MN',
  },
  {
    id: 't3',
    quote:
      'Learning spoken English from a local volunteer helped me prepare for my first retail job interview with confidence.',
    author: 'Sample Learner Story — Rohan S.',
    role: 'College Student • Sample Testimonial',
    initials: 'RS',
  },
];
