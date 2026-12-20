export const SKILL_MASTER_LIST = [
  {
    id: 'computer',
    name: 'Computer & Technology',
    description:
      'Basic computer literacy, office productivity, coding, web development, and everyday digital safety.',
    iconName: 'Laptop',
    isActive: true,
    order: 1,
    subcategories: [
      {
        id: 'comp_digital_literacy',
        name: 'Digital Literacy & Office Tools',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_comp_internet',
            name: 'Basic Computer & Internet Skills',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['computer basics', 'laptop', 'email', 'web browsing', 'mouse keyboard'],
          },
          {
            id: 'sk_comp_smartphone',
            name: 'Smartphone & Digital Banking Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['upi', 'mobile phone', 'online payments', 'gpay', 'phonepe', 'whatsapp'],
          },
          {
            id: 'sk_comp_word',
            name: 'MS Word & Document Formatting',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['microsoft word', 'docs', 'google docs', 'typing', 'resume formatting'],
          },
          {
            id: 'sk_comp_excel',
            name: 'MS Excel & Spreadsheets',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['excel', 'google sheets', 'formulas', 'pivot table', 'spreadsheet'],
          },
          {
            id: 'sk_comp_ppt',
            name: 'PowerPoint & Presentations',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['slides', 'ppt', 'google slides', 'presentation design'],
          },
          {
            id: 'sk_comp_security',
            name: 'Cybersecurity & Online Safety',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['scam prevention', 'password safety', 'privacy', 'phishing'],
          },
        ],
      },
      {
        id: 'comp_programming_web',
        name: 'Programming & Web Development',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_comp_html_css',
            name: 'HTML & CSS Web Design',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['website design', 'frontend', 'html5', 'css3', 'responsive web'],
          },
          {
            id: 'sk_comp_js',
            name: 'JavaScript Programming',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['js', 'web coding', 'dom', 'es6'],
          },
          {
            id: 'sk_comp_python',
            name: 'Python Programming',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['python', 'coding', 'scripting', 'automation'],
          },
          {
            id: 'sk_comp_react',
            name: 'React Web Development',
            level: 'Advanced',
            isActive: true,
            synonyms: ['reactjs', 'frontend framework', 'spa', 'jsx'],
          },
          {
            id: 'sk_comp_sql',
            name: 'Data Analytics & SQL Basics',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['database', 'sql', 'data analysis', 'queries'],
          },
        ],
      },
      {
        id: 'comp_design',
        name: 'Digital Design & Tools',
        isActive: true,
        order: 3,
        skills: [
          {
            id: 'sk_comp_canva',
            name: 'Graphic Design with Canva',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['posters', 'flyers', 'social media graphics', 'canva'],
          },
        ],
      },
    ],
  },
  {
    id: 'education',
    name: 'Education & Tutoring',
    description:
      'School subjects, math, science, exam preparation, study skills, and homework support from local tutors.',
    iconName: 'GraduationCap',
    isActive: true,
    order: 2,
    subcategories: [
      {
        id: 'edu_school_math',
        name: 'School Support & Mathematics',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_edu_homework',
            name: 'Primary School Homework Support',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['elementary', 'kids tuition', 'homework help', 'primary grades'],
          },
          {
            id: 'sk_edu_math_basic',
            name: 'Mathematics Tutoring (Grades 1–8)',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['maths', 'arithmetic', 'middle school math', 'fractions'],
          },
          {
            id: 'sk_edu_algebra',
            name: 'High School Algebra & Geometry',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['trigonometry', 'equations', '9th 10th math', 'board exam math'],
          },
          {
            id: 'sk_edu_calculus',
            name: 'Calculus & Competitive Exam Math',
            level: 'Advanced',
            isActive: true,
            synonyms: ['jee math', 'differentiation', 'integration', 'higher math'],
          },
        ],
      },
      {
        id: 'edu_science_commerce',
        name: 'Science & Commerce Subjects',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_edu_science',
            name: 'Science & Environmental Studies',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['evs', 'general science', 'school science'],
          },
          {
            id: 'sk_edu_physics',
            name: 'Physics Tutoring',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['mechanics', 'optics', 'electricity', 'high school physics'],
          },
          {
            id: 'sk_edu_chemistry',
            name: 'Chemistry Tutoring',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['organic chemistry', 'inorganic', 'periodic table'],
          },
          {
            id: 'sk_edu_biology',
            name: 'Biology & Life Sciences',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['botany', 'zoology', 'anatomy', 'neet biology'],
          },
          {
            id: 'sk_edu_accountancy',
            name: 'Accountancy & Economics',
            level: 'Advanced',
            isActive: true,
            synonyms: ['commerce', 'ledger', 'balance sheet', 'microeconomics'],
          },
        ],
      },
      {
        id: 'edu_literacy_study',
        name: 'Reading & Study Skills',
        isActive: true,
        order: 3,
        skills: [
          {
            id: 'sk_edu_reading',
            name: 'Reading Comprehension & Phonics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['phonetics', 'early reading', 'reading fluency'],
          },
          {
            id: 'sk_edu_essay',
            name: 'Essay Writing & Study Skills',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['note taking', 'exam strategy', 'academic writing'],
          },
        ],
      },
    ],
  },
  {
    id: 'language',
    name: 'Languages & Communication',
    description:
      'Spoken English, local languages, public speaking, interview readiness, and everyday communication.',
    iconName: 'Languages',
    isActive: true,
    order: 3,
    subcategories: [
      {
        id: 'lang_spoken_regional',
        name: 'Spoken & Regional Languages',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_lang_spoken_en',
            name: 'Spoken English for Beginners',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['english speaking', 'fluency', 'conversation', 'esl'],
          },
          {
            id: 'sk_lang_grammar_en',
            name: 'English Grammar & Writing',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['vocabulary', 'sentence structure', 'written english'],
          },
          {
            id: 'sk_lang_hindi',
            name: 'Hindi Conversational Practice',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['spoken hindi', 'hindi speaking', 'everyday hindi'],
          },
          {
            id: 'sk_lang_tamil',
            name: 'Tamil Language Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['spoken tamil', 'tamil reading', 'conversational tamil'],
          },
          {
            id: 'sk_lang_malayalam',
            name: 'Malayalam Language Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['spoken malayalam', 'malayalam reading'],
          },
          {
            id: 'sk_lang_spanish',
            name: 'Spanish for Beginners',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['espanol', 'foreign language', 'basic spanish'],
          },
        ],
      },
      {
        id: 'lang_public_career',
        name: 'Public Speaking & Career Communication',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_lang_public_speaking',
            name: 'Public Speaking & Confidence',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['stage fear', 'speech', 'presentation skills'],
          },
          {
            id: 'sk_lang_interview',
            name: 'Job Interview Preparation',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['mock interview', 'hr questions', 'soft skills'],
          },
          {
            id: 'sk_lang_business_comm',
            name: 'Business & Workplace Communication',
            level: 'Advanced',
            isActive: true,
            synonyms: ['email etiquette', 'corporate communication', 'meetings'],
          },
          {
            id: 'sk_lang_storytelling',
            name: 'Creative Storytelling & Debate',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['elocution', 'oratory', 'narrative'],
          },
        ],
      },
    ],
  },
  {
    id: 'arts',
    name: 'Arts, Music & Dance',
    description:
      'Drawing, painting, classical and contemporary music, vocal training, and dance workshops.',
    iconName: 'Palette',
    isActive: true,
    order: 4,
    subcategories: [
      {
        id: 'arts_visual',
        name: 'Drawing, Painting & Visual Arts',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_arts_sketching',
            name: 'Pencil Sketching & Shading',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['drawing', 'charcoal', 'portrait sketch'],
          },
          {
            id: 'sk_arts_painting',
            name: 'Watercolor & Acrylic Painting',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['canvas painting', 'watercolor', 'acrylics'],
          },
          {
            id: 'sk_arts_calligraphy',
            name: 'Calligraphy & Hand Lettering',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['brush pen', 'typography art', 'lettering'],
          },
          {
            id: 'sk_arts_origami',
            name: 'Paper Craft & Origami',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['quilling', 'card making', 'kids craft'],
          },
          {
            id: 'sk_arts_fine',
            name: 'Advanced Fine Arts & Portraiture',
            level: 'Advanced',
            isActive: true,
            synonyms: ['oil painting', 'realism', 'fine art'],
          },
        ],
      },
      {
        id: 'arts_music_dance',
        name: 'Music, Instruments & Dance',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_arts_guitar',
            name: 'Acoustic Guitar Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['guitar chords', 'strumming', 'music'],
          },
          {
            id: 'sk_arts_keyboard',
            name: 'Keyboard & Piano Lessons',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['piano', 'synthesizer', 'music theory'],
          },
          {
            id: 'sk_arts_vocal',
            name: 'Classical & Light Vocal Singing',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['singing', 'carnatic', 'hindustani', 'voice training'],
          },
          {
            id: 'sk_arts_tabla',
            name: 'Tabla & Rhythm Percussion',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['drums', 'percussion', 'taal'],
          },
          {
            id: 'sk_arts_classical_dance',
            name: 'Classical Dance (Bharatanatyam / Kathak)',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['bharatanatyam', 'kathak', 'indian classical dance', 'dancing'],
          },
          {
            id: 'sk_arts_freestyle_dance',
            name: 'Contemporary & Freestyle Dance',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['bollywood dance', 'modern dance', 'choreography', 'dancing'],
          },
        ],
      },
    ],
  },
  {
    id: 'cooking',
    name: 'Cooking & Baking',
    description:
      'Home-style regional cooking, healthy meal prep, bread baking, pastries, and food preservation.',
    iconName: 'ChefHat',
    isActive: true,
    order: 5,
    subcategories: [
      {
        id: 'cook_home_regional',
        name: 'Everyday & Regional Cooking',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_cook_everyday',
            name: 'Everyday Home Cooking Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['basic cooking', 'bachelor cooking', 'dal rice', 'home food'],
          },
          {
            id: 'sk_cook_south_indian',
            name: 'South Indian Traditional Cooking',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['dosa', 'idli', 'sambar', 'chutney', 'kerala', 'tamil food'],
          },
          {
            id: 'sk_cook_north_indian',
            name: 'North Indian Curries & Breads',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['roti', 'paratha', 'paneer', 'punjabi dishes'],
          },
          {
            id: 'sk_cook_continental',
            name: 'Continental & Pasta Dishes',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['italian', 'pasta', 'sauces', 'soups'],
          },
          {
            id: 'sk_cook_nutrition',
            name: 'Healthy Meal Prep & Nutrition',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['diet food', 'salads', 'high protein', 'balanced meals'],
          },
          {
            id: 'sk_cook_tiffin',
            name: 'Quick Tiffin & Kids Lunchbox Ideas',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['snacks', 'lunchbox', 'evening tiffin'],
          },
        ],
      },
      {
        id: 'cook_baking_preserving',
        name: 'Baking, Pastries & Preserves',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_cook_eggless_cake',
            name: 'Eggless Cake & Cupcake Baking',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['baking', 'sponge cake', 'muffins', 'cookies'],
          },
          {
            id: 'sk_cook_sourdough',
            name: 'Artisan Bread & Sourdough Baking',
            level: 'Advanced',
            isActive: true,
            synonyms: ['yeast bread', 'focaccia', 'bakery bread'],
          },
          {
            id: 'sk_cook_decorating',
            name: 'Cake Decorating & Fondant Art',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['frosting', 'buttercream', 'piping', 'birthday cake'],
          },
          {
            id: 'sk_cook_pickles',
            name: 'Homemade Pickles, Jams & Masalas',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['achar', 'spice blends', 'preserves', 'chutney powder'],
          },
        ],
      },
    ],
  },
  {
    id: 'tailoring',
    name: 'Tailoring & Fashion',
    description:
      'Sewing machine basics, garment alterations, pattern drafting, embroidery, and boutique stitching.',
    iconName: 'Scissors',
    isActive: true,
    order: 6,
    subcategories: [
      {
        id: 'tailor_stitching',
        name: 'Sewing & Garment Stitching',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_tailor_machine',
            name: 'Sewing Machine Setup & Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['sewing', 'stitching', 'bobbin', 'thread'],
          },
          {
            id: 'sk_tailor_alterations',
            name: 'Everyday Garment Alterations & Mending',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['hemming', 'zipper repair', 'fitting', 'darning'],
          },
          {
            id: 'sk_tailor_kurti',
            name: 'Kurti & Salwar Stitching',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['suit stitching', 'churidar', 'ethnic wear'],
          },
          {
            id: 'sk_tailor_blouse',
            name: 'Blouse Cutting & Tailoring',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['saree blouse', 'katori blouse', 'princess cut'],
          },
          {
            id: 'sk_tailor_kids',
            name: 'Kids Wear Stitching',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['frocks', 'baby clothes', 'children garments'],
          },
          {
            id: 'sk_tailor_pattern',
            name: 'Pattern Drafting & Grading',
            level: 'Advanced',
            isActive: true,
            synonyms: ['dressmaking', 'measurements', 'garment pattern'],
          },
          {
            id: 'sk_tailor_boutique',
            name: 'Boutique Finishing & Custom Designing',
            level: 'Advanced',
            isActive: true,
            synonyms: ['fashion design', 'custom tailoring', 'boutique'],
          },
        ],
      },
      {
        id: 'tailor_embroidery_yarn',
        name: 'Embroidery, Yarn & Upcycling',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_tailor_embroidery',
            name: 'Hand Embroidery & Aari Work',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['maggam', 'mirror work', 'thread work', 'zardosi'],
          },
          {
            id: 'sk_tailor_crochet',
            name: 'Crochet & Knitting',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['wool', 'amigurumi', 'sweaters', 'scarves'],
          },
          {
            id: 'sk_tailor_upcycle',
            name: 'Upcycling Old Clothes',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['recycle fabric', 'tote bags', 'patchwork'],
          },
        ],
      },
    ],
  },
  {
    id: 'lifestyle',
    name: 'Home & Lifestyle',
    description:
      'Home organization, family routines, event planning, pet care, and everyday practical living.',
    iconName: 'Home',
    isActive: true,
    order: 7,
    subcategories: [
      {
        id: 'life_home_org',
        name: 'Home Organization & Daily Living',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_life_declutter',
            name: 'Home Organization & Decluttering',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['wardrobe organization', 'minimalism', 'storage'],
          },
          {
            id: 'sk_life_interior',
            name: 'Interior Styling on a Budget',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['home decor', 'room makeover', 'decorating'],
          },
          {
            id: 'sk_life_ecofriendly',
            name: 'Zero-Waste & Eco-Friendly Living',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['sustainability', 'plastic free', 'recycling'],
          },
          {
            id: 'sk_life_inventory',
            name: 'Household Inventory & Meal Planning',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['grocery planning', 'pantry management', 'weekly menu'],
          },
          {
            id: 'sk_life_productivity',
            name: 'Time Management & Productivity',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['habits', 'daily routine', 'focus'],
          },
        ],
      },
      {
        id: 'life_events_care',
        name: 'Events, Pet Care & Senior Support',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_life_events',
            name: 'Event & Birthday Party Planning',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['party decor', 'celebrations', 'hosting'],
          },
          {
            id: 'sk_life_pet',
            name: 'Basic Pet Care & Grooming',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['dog care', 'cat care', 'pet training'],
          },
          {
            id: 'sk_life_senior_help',
            name: 'Senior Citizen Daily Tech & Routine Help',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['elderly support', 'senior assistance'],
          },
        ],
      },
    ],
  },
  {
    id: 'health',
    name: 'Health & Fitness',
    description:
      'Yoga, meditation, bodyweight workouts, mobility, posture care, and mindful wellness habits.',
    iconName: 'HeartPulse',
    isActive: true,
    order: 8,
    subcategories: [
      {
        id: 'health_yoga_mindfulness',
        name: 'Yoga, Breathing & Mindfulness',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_health_yoga_basic',
            name: 'Beginner Yoga & Stretching',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['asanas', 'flexibility', 'morning yoga'],
          },
          {
            id: 'sk_health_pranayama',
            name: 'Pranayama & Guided Meditation',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['breathing exercises', 'stress relief', 'mindfulness'],
          },
          {
            id: 'sk_health_ashtanga',
            name: 'Advanced Ashtanga / Power Yoga',
            level: 'Advanced',
            isActive: true,
            synonyms: ['vinyasa', 'power yoga', 'inversions'],
          },
          {
            id: 'sk_health_posture',
            name: 'Desk Posture & Back Care Exercises',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['ergonomics', 'neck pain relief', 'spine mobility'],
          },
        ],
      },
      {
        id: 'health_fitness_wellness',
        name: 'Strength, Cardio & First Aid',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_health_bodyweight',
            name: 'Home Bodyweight Strength Training',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['calisthenics', 'pushups', 'home workout'],
          },
          {
            id: 'sk_health_zumba',
            name: 'Zumba & Cardio Dance Fitness',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['aerobics', 'dance workout', 'cardio'],
          },
          {
            id: 'sk_health_senior_mobility',
            name: 'Senior Mobility & Gentle Exercise',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['chair yoga', 'joint mobility', 'elderly fitness'],
          },
          {
            id: 'sk_health_pilates',
            name: 'Pilates & Core Conditioning',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['abs', 'core strength', 'mat pilates'],
          },
          {
            id: 'sk_health_running',
            name: 'Running & Endurance Coaching',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['jogging', '5k training', 'stamina'],
          },
          {
            id: 'sk_health_first_aid',
            name: 'Basic First Aid & Wellness Habits',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['emergency prep', 'home safety', 'healthy habits'],
          },
        ],
      },
    ],
  },
  {
    id: 'business',
    name: 'Business & Entrepreneurship',
    description:
      'Small business planning, bookkeeping, pricing, customer service, and launching home-based ventures.',
    iconName: 'Briefcase',
    isActive: true,
    order: 9,
    subcategories: [
      {
        id: 'biz_startup_ops',
        name: 'Starting & Running a Small Business',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_biz_home_business',
            name: 'Starting a Home-Based Business',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['micro business', 'side hustle', 'women entrepreneurship'],
          },
          {
            id: 'sk_biz_plan',
            name: 'Writing a Simple Business Plan',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['startup plan', 'business model', 'goals'],
          },
          {
            id: 'sk_biz_retail',
            name: 'Local Retail & Stall Merchandising',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['shop display', 'exhibition stall', 'local sales'],
          },
          {
            id: 'sk_biz_customer',
            name: 'Customer Service & Retention',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['client care', 'handling feedback', 'repeat customers'],
          },
          {
            id: 'sk_biz_freelance',
            name: 'Freelancing & Client Proposals',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['self employed', 'quoting', 'contracts'],
          },
          {
            id: 'sk_biz_inventory',
            name: 'Inventory & Supplier Management',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['stock tracking', 'sourcing', 'vendors'],
          },
        ],
      },
      {
        id: 'biz_pricing_compliance',
        name: 'Pricing, Strategy & Compliance',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_biz_pricing',
            name: 'Product Pricing & Cost Calculation',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['profit margin', 'costing', 'unit economics'],
          },
          {
            id: 'sk_biz_gst',
            name: 'GST & Basic Business Compliance Awareness',
            level: 'Advanced',
            isActive: true,
            synonyms: ['udyam', 'business registration', 'invoicing'],
          },
          {
            id: 'sk_biz_forecasting',
            name: 'Financial Forecasting & Growth Strategy',
            level: 'Advanced',
            isActive: true,
            synonyms: ['scaling', 'cash flow', 'business growth'],
          },
        ],
      },
    ],
  },
  {
    id: 'marketing',
    name: 'Digital Marketing & Social Media',
    description:
      'Growing local businesses online with Instagram, WhatsApp Business, SEO, content creation, and ads.',
    iconName: 'Megaphone',
    isActive: true,
    order: 10,
    subcategories: [
      {
        id: 'mkt_local_social',
        name: 'Social Media & Local Discovery',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_mkt_whatsapp',
            name: 'WhatsApp Business Catalog Setup',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['whatsapp shop', 'broadcast', 'product catalog'],
          },
          {
            id: 'sk_mkt_google_biz',
            name: 'Google Business Profile for Local Shops',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['google maps listing', 'local seo', 'reviews'],
          },
          {
            id: 'sk_mkt_instagram',
            name: 'Instagram Reels & Content Planning',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['insta growth', 'reels', 'social media'],
          },
          {
            id: 'sk_mkt_facebook',
            name: 'Facebook Page & Community Marketing',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['fb marketplace', 'local groups', 'facebook page'],
          },
          {
            id: 'sk_mkt_youtube',
            name: 'YouTube Channel Setup & Thumbnails',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['youtube creator', 'thumbnails', 'video channel'],
          },
        ],
      },
      {
        id: 'mkt_content_ads',
        name: 'Copywriting, SEO & Paid Ads',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_mkt_copywriting',
            name: 'Social Media Copywriting',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['captions', 'ad copy', 'storytelling'],
          },
          {
            id: 'sk_mkt_seo',
            name: 'Search Engine Optimization (SEO) Basics',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['google ranking', 'keywords', 'organic traffic'],
          },
          {
            id: 'sk_mkt_email',
            name: 'Email Newsletters & Lead Capture',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['email marketing', 'mailchimp', 'subscribers'],
          },
          {
            id: 'sk_mkt_ads',
            name: 'Meta & Google Paid Ads Management',
            level: 'Advanced',
            isActive: true,
            synonyms: ['facebook ads', 'instagram ads', 'ppc'],
          },
          {
            id: 'sk_mkt_analytics',
            name: 'Analytics & Campaign Conversion Tracking',
            level: 'Advanced',
            isActive: true,
            synonyms: ['google analytics', 'roi', 'metrics'],
          },
        ],
      },
    ],
  },
  {
    id: 'photography',
    name: 'Photography & Videography',
    description:
      'Smartphone and DSLR photography, product shoots, video editing, and visual storytelling.',
    iconName: 'Camera',
    isActive: true,
    order: 11,
    subcategories: [
      {
        id: 'photo_shooting',
        name: 'Photography & Camera Skills',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_photo_smartphone',
            name: 'Smartphone Photography Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['mobile photography', 'composition', 'framing'],
          },
          {
            id: 'sk_photo_dslr',
            name: 'DSLR & Mirrorless Camera Controls',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['aperture', 'shutter speed', 'iso', 'manual mode'],
          },
          {
            id: 'sk_photo_product',
            name: 'Product Photography for Small Sellers',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['catalog shoot', 'ecommerce photos', 'flatlay'],
          },
          {
            id: 'sk_photo_portrait',
            name: 'Portrait & Natural Light Photography',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['headshots', 'outdoor portraits', 'lighting'],
          },
          {
            id: 'sk_photo_event',
            name: 'Event Photography & Storytelling',
            level: 'Advanced',
            isActive: true,
            synonyms: ['wedding', 'birthday shoot', 'candid photography'],
          },
        ],
      },
      {
        id: 'photo_video_editing',
        name: 'Video Production & Editing',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_photo_lightroom',
            name: 'Photo Editing with Lightroom / Snapseed',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['color grading', 'retouching', 'presets'],
          },
          {
            id: 'sk_photo_reels',
            name: 'Short-Form Video Shooting (Reels/Shorts)',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['vertical video', 'b-roll', 'transitions'],
          },
          {
            id: 'sk_photo_mobile_edit',
            name: 'Mobile Video Editing (CapCut / VN)',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['capcut', 'vn editor', 'video cuts'],
          },
          {
            id: 'sk_photo_desktop_edit',
            name: 'Desktop Video Editing (Premiere / DaVinci)',
            level: 'Advanced',
            isActive: true,
            synonyms: ['premiere pro', 'davinci resolve', 'timeline editing'],
          },
          {
            id: 'sk_photo_audio',
            name: 'Audio Recording & Voiceover Cleanup',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['mic setup', 'podcast audio', 'noise removal'],
          },
        ],
      },
    ],
  },
  {
    id: 'handicraft',
    name: 'Traditional & Handicraft Skills',
    description:
      'Pottery, bamboo craft, woodcarving, weaving, terracotta, and heritage regional art forms.',
    iconName: 'Hammer',
    isActive: true,
    order: 12,
    subcategories: [
      {
        id: 'craft_clay_wood',
        name: 'Pottery, Clay & Woodcraft',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_craft_clay',
            name: 'Clay Modeling & Hand-Built Pottery',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['pinch pots', 'coil pottery', 'clay art'],
          },
          {
            id: 'sk_craft_wheel',
            name: 'Wheel Pottery Fundamentals',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['potters wheel', 'ceramics', 'throwing clay'],
          },
          {
            id: 'sk_craft_wood',
            name: 'Woodcarving & Small Home Decor',
            level: 'Advanced',
            isActive: true,
            synonyms: ['chisel', 'carving', 'wooden art'],
          },
          {
            id: 'sk_craft_bamboo',
            name: 'Bamboo & Cane Basket Weaving',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['wicker', 'cane craft', 'bamboo baskets'],
          },
        ],
      },
      {
        id: 'craft_textile_artisan',
        name: 'Jewelry, Textile & Home Crafts',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_craft_terracotta',
            name: 'Terracotta Jewelry Making',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['clay earrings', 'handmade necklace'],
          },
          {
            id: 'sk_craft_bead_jewelry',
            name: 'Handmade Bead & Thread Jewelry',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['silk thread bangles', 'beading', 'earrings'],
          },
          {
            id: 'sk_craft_macrame',
            name: 'Handloom & Macrame Wall Hangings',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['knotting', 'plant hangers', 'weaving'],
          },
          {
            id: 'sk_craft_blockprint',
            name: 'Natural Dyeing & Block Printing',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['fabric printing', 'eco dye', 'wooden blocks'],
          },
          {
            id: 'sk_craft_candle_soap',
            name: 'Candle & Handmade Soap Crafting',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['soy candles', 'cold process soap', 'essential oils'],
          },
          {
            id: 'sk_craft_rangoli',
            name: 'Traditional Rangoli & Mural Painting',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['kolam', 'alpana', 'folk art'],
          },
        ],
      },
    ],
  },
  {
    id: 'agriculture',
    name: 'Agriculture & Gardening',
    description:
      'Balcony and kitchen gardens, composting, organic pest care, indoor plants, and urban farming.',
    iconName: 'Sprout',
    isActive: true,
    order: 13,
    subcategories: [
      {
        id: 'agri_home_garden',
        name: 'Kitchen, Balcony & Indoor Gardening',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_agri_balcony',
            name: 'Balcony & Kitchen Vegetable Gardening',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['grow bags', 'tomatoes', 'home veggies'],
          },
          {
            id: 'sk_agri_indoor',
            name: 'Indoor Plant Care & Propagation',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['houseplants', 'succulents', 'repotting', 'cuttings'],
          },
          {
            id: 'sk_agri_herbs',
            name: 'Herb & Microgreens Growing',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['tulsi', 'mint', 'coriander', 'microgreens'],
          },
          {
            id: 'sk_agri_terrace',
            name: 'Terrace Garden Layout & Drip Setup',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['rooftop garden', 'drip irrigation', 'watering'],
          },
        ],
      },
      {
        id: 'agri_soil_cultivation',
        name: 'Soil Health & Specialty Cultivation',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_agri_compost',
            name: 'Home Composting & Vermicompost',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['kitchen waste compost', 'organic manure', 'worms'],
          },
          {
            id: 'sk_agri_pest',
            name: 'Organic Pest Control & Soil Health',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['neem oil', 'bio fertilizer', 'natural pesticide'],
          },
          {
            id: 'sk_agri_seeds',
            name: 'Seed Saving & Nursery Basics',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['seedlings', 'germination', 'saplings'],
          },
          {
            id: 'sk_agri_hydroponics',
            name: 'Hydroponics Basics',
            level: 'Advanced',
            isActive: true,
            synonyms: ['soilless farming', 'nutrient solution'],
          },
          {
            id: 'sk_agri_mushroom',
            name: 'Mushroom Cultivation at Home',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['oyster mushroom', 'spawn bags'],
          },
          {
            id: 'sk_agri_pruning',
            name: 'Fruit Tree Pruning & Grafting',
            level: 'Advanced',
            isActive: true,
            synonyms: ['air layering', 'orchard care', 'grafting'],
          },
        ],
      },
    ],
  },
  {
    id: 'beauty',
    name: 'Beauty & Personal Care',
    description:
      'Skincare routines, everyday makeup, hair styling, mehndi art, and natural home grooming.',
    iconName: 'Sparkles',
    isActive: true,
    order: 14,
    subcategories: [
      {
        id: 'beauty_skin_makeup',
        name: 'Skincare & Makeup Artistry',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_beauty_skincare',
            name: 'Everyday Skincare & Routine Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['ctm routine', 'sunscreen', 'skin type'],
          },
          {
            id: 'sk_beauty_natural_makeup',
            name: 'Self-Grooming & Natural Makeup',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['daily makeup', 'foundation matching', 'office look'],
          },
          {
            id: 'sk_beauty_bridal_makeup',
            name: 'Bridal & Festive Makeup Techniques',
            level: 'Advanced',
            isActive: true,
            synonyms: ['hd makeup', 'eye makeup', 'party makeup'],
          },
          {
            id: 'sk_beauty_herbal',
            name: 'Natural Herbal Hair & Skin Packs',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['diy face pack', 'ubtan', 'herbal oil'],
          },
          {
            id: 'sk_beauty_facial',
            name: 'Eyebrow Threading & Facial Care',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['parlour basics', 'cleanup', 'threading'],
          },
        ],
      },
      {
        id: 'beauty_hair_mehndi',
        name: 'Hair Styling, Nails & Mehndi',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_beauty_braiding',
            name: 'Basic Hair Braiding & Styling',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['hairdo', 'buns', 'braids'],
          },
          {
            id: 'sk_beauty_haircuts',
            name: 'Haircuts & Blow-Dry Styling',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['trimming', 'layer cut', 'hair styling'],
          },
          {
            id: 'sk_beauty_mehndi_basic',
            name: 'Mehndi (Henna) Design for Beginners',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['henna cone', 'arabic mehndi', 'festive mehndi'],
          },
          {
            id: 'sk_beauty_mehndi_bridal',
            name: 'Bridal Mehndi Artistry',
            level: 'Advanced',
            isActive: true,
            synonyms: ['dulhan mehndi', 'intricate henna'],
          },
          {
            id: 'sk_beauty_nails',
            name: 'Nail Art & Basic Manicure Care',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['pedicure', 'nail polish', 'nail care'],
          },
        ],
      },
    ],
  },
  {
    id: 'repair',
    name: 'Repair & Maintenance',
    description:
      'Practical DIY home repairs, bicycle tuning, plumbing basics, furniture fixing, and appliance care.',
    iconName: 'Wrench',
    isActive: true,
    order: 15,
    subcategories: [
      {
        id: 'rep_home_diy',
        name: 'Home Plumbing, Electrical & Painting',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_rep_toolkit',
            name: 'Basic Home Tool Kit & Wall Mounting',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['drilling', 'screws', 'wall anchors', 'diy tools'],
          },
          {
            id: 'sk_rep_plumbing',
            name: 'Basic Plumbing (Tap & Leak Fixes)',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['faucet', 'washer', 'sink leak', 'pipe fix'],
          },
          {
            id: 'sk_rep_electrical',
            name: 'Safe Home Electrical Basics (Plugs & Switches)',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['extension cord', 'socket', 'fuse safety'],
          },
          {
            id: 'sk_rep_painting',
            name: 'Home Wall Painting & Touch-Ups',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['putty', 'primer', 'roller painting'],
          },
          {
            id: 'sk_rep_furniture',
            name: 'Furniture Assembly & Hinge Repair',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['cabinet hinges', 'flat pack', 'drawer slide'],
          },
          {
            id: 'sk_rep_carpentry',
            name: 'Advanced Carpentry & Wood Restoration',
            level: 'Advanced',
            isActive: true,
            synonyms: ['wood polish', 'joinery', 'varnish'],
          },
        ],
      },
      {
        id: 'rep_devices_machines',
        name: 'Bicycles, Appliances & Tech Repair',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_rep_bicycle',
            name: 'Bicycle Maintenance & Puncture Repair',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['cycle chain', 'brake tuning', 'tire tube'],
          },
          {
            id: 'sk_rep_laptop',
            name: 'Laptop & Desktop Troubleshooting',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['pc repair', 'ram upgrade', 'slow computer', 'os install'],
          },
          {
            id: 'sk_rep_sewing_machine',
            name: 'Sewing Machine Servicing & Tuning',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['oiling', 'tension adjustment', 'machine repair'],
          },
          {
            id: 'sk_rep_appliances',
            name: 'Small Kitchen Appliance Maintenance',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['mixer grinder', 'iron box', 'kettle care'],
          },
        ],
      },
    ],
  },
  {
    id: 'finance',
    name: 'Personal Finance & Accounting',
    description:
      'Family budgeting, bookkeeping, savings habits, tax basics, and practical money management.',
    iconName: 'Landmark',
    isActive: true,
    order: 16,
    subcategories: [
      {
        id: 'fin_personal_money',
        name: 'Budgeting & Personal Money Skills',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_fin_budgeting',
            name: 'Family Budgeting & Expense Tracking',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['monthly budget', 'saving money', 'household finance'],
          },
          {
            id: 'sk_fin_banking',
            name: 'Banking, Fixed Deposits & Mutual Fund Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['sip', 'savings account', 'financial literacy'],
          },
          {
            id: 'sk_fin_tax',
            name: 'Income Tax Filing Awareness for Individuals',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['itr', 'pan', 'tax deductions'],
          },
        ],
      },
      {
        id: 'fin_bookkeeping',
        name: 'Bookkeeping & Tally',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_fin_bookkeeping',
            name: 'Small Business Bookkeeping',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['cashbook', 'daybook', 'receipts'],
          },
          {
            id: 'sk_fin_tally',
            name: 'Tally & Digital Invoicing Basics',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['tally prime', 'gst billing', 'vouchers'],
          },
        ],
      },
    ],
  },
  {
    id: 'sports',
    name: 'Sports, Games & Recreation',
    description:
      'Board games, chess, badminton, table tennis, and neighbourhood recreational coaching.',
    iconName: 'Trophy',
    isActive: true,
    order: 17,
    subcategories: [
      {
        id: 'sprt_mind_games',
        name: 'Chess & Mind Games',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_sprt_chess',
            name: 'Chess Strategy & Tactics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['chess openings', 'endgame', 'board game'],
          },
          {
            id: 'sk_sprt_rubiks',
            name: 'Rubik’s Cube & Speedcubing',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['puzzle cube', '3x3 cube'],
          },
          {
            id: 'sk_sprt_quiz',
            name: 'Quiz & General Knowledge Coaching',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['trivia', 'current affairs', 'quiz prep'],
          },
        ],
      },
      {
        id: 'sprt_outdoor_indoor',
        name: 'Outdoor & Indoor Sports',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_sprt_badminton',
            name: 'Badminton Footwork & Strokes',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['shuttle', 'racket', 'court game'],
          },
          {
            id: 'sk_sprt_table_tennis',
            name: 'Table Tennis Basics & Spin Control',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['ping pong', 'tt'],
          },
          {
            id: 'sk_sprt_carrom',
            name: 'Carrom & Indoor Recreation',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['carrom board', 'striker'],
          },
        ],
      },
    ],
  },
  {
    id: 'other',
    name: 'Other Skills',
    description:
      'Sign language, Braille, resume building, typing, community volunteering, and unique local talents.',
    iconName: 'Compass',
    isActive: true,
    order: 18,
    subcategories: [
      {
        id: 'oth_accessibility_career',
        name: 'Accessibility & Career Readiness',
        isActive: true,
        order: 1,
        skills: [
          {
            id: 'sk_oth_resume',
            name: 'Resume Writing & Career Guidance',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['cv', 'biodata', 'job search'],
          },
          {
            id: 'sk_oth_isl',
            name: 'Indian Sign Language Basics',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['sign language', 'isl', 'deaf communication'],
          },
          {
            id: 'sk_oth_braille',
            name: 'Braille Reading & Writing Basics',
            level: 'Intermediate',
            isActive: true,
            synonyms: ['accessibility', 'tactile reading'],
          },
          {
            id: 'sk_oth_typing',
            name: 'Typing Speed & Accuracy Training',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['touch typing', 'keyboard speed'],
          },
        ],
      },
      {
        id: 'oth_community',
        name: 'Community & Custom Talents',
        isActive: true,
        order: 2,
        skills: [
          {
            id: 'sk_oth_library',
            name: 'Public Library & Research Skills',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['study research', 'reading club'],
          },
          {
            id: 'sk_oth_volunteer',
            name: 'Community Event Volunteering',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['neighbourhood drives', 'social work'],
          },
          {
            id: 'sk_oth_custom',
            name: 'Custom / Other Community Skill',
            level: 'Beginner-Friendly',
            isActive: true,
            synonyms: ['custom skill', 'other'],
          },
        ],
      },
    ],
  },
];

export const SKILL_CATEGORIES = SKILL_MASTER_LIST.filter((c) => c.isActive !== false).map(
  ({ id, name, description, iconName }) => ({
    id,
    name,
    description,
    iconName,
  })
);

export const SKILL_CATEGORY_MAP = Object.fromEntries(
  SKILL_MASTER_LIST.map((category) => [category.id, category.name])
);

export function flattenMasterSkills(categories = SKILL_MASTER_LIST) {
  return categories
    .filter((category) => category.isActive !== false)
    .flatMap((category) =>
      (category.subcategories || [])
        .filter((sub) => sub.isActive !== false)
        .flatMap((sub) =>
          (sub.skills || [])
            .filter((skill) => skill.isActive !== false)
            .map((skill) => ({
              ...skill,
              categoryId: category.id,
              categoryName: category.name,
              subcategoryId: sub.id,
              subcategoryName: sub.name,
            }))
        )
    );
}

export const ALL_MASTER_SKILLS = flattenMasterSkills(SKILL_MASTER_LIST);

export function getCategoryById(categoryId, categories = SKILL_MASTER_LIST) {
  return categories.find((category) => category.id === categoryId) || null;
}

export function getSubcategoriesByCategory(categoryId, categories = SKILL_MASTER_LIST) {
  const category = getCategoryById(categoryId, categories);
  if (!category) return [];
  return (category.subcategories || []).filter((sub) => sub.isActive !== false);
}

export function getSkillsBySubcategory(categoryId, subcategoryId, categories = SKILL_MASTER_LIST) {
  const subcategories = getSubcategoriesByCategory(categoryId, categories);
  const sub = subcategories.find((item) => item.id === subcategoryId);
  if (!sub) return [];
  return (sub.skills || [])
    .filter((skill) => skill.isActive !== false)
    .map((skill) => ({
      ...skill,
      categoryId,
      categoryName: SKILL_CATEGORY_MAP[categoryId] || categoryId,
      subcategoryId: sub.id,
      subcategoryName: sub.name,
    }));
}

export function getSkillsByCategory(categoryId, categories = SKILL_MASTER_LIST) {
  if (!categoryId || categoryId === 'all') {
    return flattenMasterSkills(categories);
  }
  const category = getCategoryById(categoryId, categories);
  if (!category) return [];
  return (category.subcategories || [])
    .filter((sub) => sub.isActive !== false)
    .flatMap((sub) =>
      (sub.skills || [])
        .filter((skill) => skill.isActive !== false)
        .map((skill) => ({
          ...skill,
          categoryId: category.id,
          categoryName: category.name,
          subcategoryId: sub.id,
          subcategoryName: sub.name,
        }))
    );
}

export function findSkillLocationByTitle(title, categories = SKILL_MASTER_LIST) {
  const normalized = String(title || '').trim().toLowerCase();
  if (!normalized) return null;
  return (
    flattenMasterSkills(categories).find((s) => s.name.toLowerCase() === normalized) || null
  );
}

export function searchMasterSkills(queryText, categories = SKILL_MASTER_LIST) {
  const q = String(queryText || '').trim().toLowerCase();
  const all = flattenMasterSkills(categories);
  if (!q) return all;

  const tokens = q.split(/\s+/).filter(Boolean);

  return all.filter((skill) => {
    const haystack = [
      skill.name,
      skill.subcategoryName,
      skill.categoryName,
      ...(Array.isArray(skill.synonyms) ? skill.synonyms : []),
    ]
      .join(' ')
      .toLowerCase();
    if (haystack.includes(q)) return true;
    return tokens.length > 1 && tokens.every((token) => haystack.includes(token));
  });
}
