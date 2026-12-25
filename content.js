export const contact = {
  phone: '+251 932 263 940',
  email: 'contact@krinfud.com'
}

export const keywords = [
  'Africa First', 'Cultural Intelligence', 'Strategic Creativity', 'Brand Storytelling',
  'Digital Innovation', 'Authentic Influence', 'Campaign Impact', 'Creative Leadership',
  'Market Expansion', 'Marketing Insights', 'Design with Purpose', 'Community Engagement',
  'Bold Ideas', 'Modern African Brands', 'Creative Excellence'
]

export const serviceGroups = [
  {
    name: '360° Marketing',
    summary: 'Reach a broad audience through mass media and bring the campaign into stores and live events.',
    services: [
      {
        id: 'btl', name: 'BTL Marketing',
        description: 'For BTL campaigns, we bring your products directly to customers through retail promotions and live events. We design the experience, produce the materials and coordinate what happens on the ground.',
        items: ['Retail promotions', 'Product sampling', 'Brand activations', 'Event displays', 'Promotional merchandise'],
        icon: '<path d="M6 20v22h36V20M3 18l5-12h32l5 12a7 7 0 0 1-14 0 7 7 0 0 1-14 0 7 7 0 0 1-14 0ZM17 18l2-12m12 12L29 6M18 42V30h12v12"/>'
      },
      {
        id: 'atl', name: 'ATL Marketing',
        description: 'For mass media campaigns, we match your message to a mix of media. We write scripts and copy, produce the ads and book placements around your audience’s viewing and listening habits.',
        items: ['TV commercials', 'Radio spots', 'Print advertising', 'Billboards', 'Media buying'],
        icon: '<rect x="4" y="10" width="40" height="26" rx="3"/><path d="m20 17 10 6-10 6zM24 36v6m-10 0h20"/>'
      },
      {
        id: 'ttl', name: 'TTL Marketing',
        description: 'We connect mass media and direct promotions in a single campaign. A radio spot might invite listeners to a product tasting, with social posts guiding them to nearby stores.',
        items: ['Integrated campaign planning', 'Broadcast and digital ads', 'Retail activations', 'Campaign measurement'],
        icon: '<circle cx="24" cy="9" r="6"/><circle cx="9" cy="36" r="6"/><circle cx="39" cy="36" r="6"/><path d="M9 30Q8 15 18 9M30 9q10 6 9 21M15 37q9 7 18 0"/>'
      },
    ]
  },
  {
    name: 'Digital Marketing',
    summary: 'Build a recognizable brand online, from your visual identity and website to the conversations you have with customers.',
    services: [
      {
        id: 'branding', name: 'Branding & Design',
        description: 'Launching a new business or rethinking an established brand? We use strategy, storytelling and local cultural insight to build a visual identity that works everywhere from a storefront to a phone screen.',
        items: ['Brand positioning', 'Naming and messaging', 'Logo design', 'Visual identity systems', 'Brand guidelines', 'Rebranding'],
        icon: '<circle cx="16" cy="16" r="12"/><circle cx="32" cy="32" r="12"/><path d="M16 4h28v28M4 16v28h28"/>'
      },
      {
        id: 'strategy', name: 'Strategy Deck',
        description: 'We start with what you want to achieve and who you need to reach. Our team studies your market and maps out the message, channels, creative direction and measures of success for each stage of your campaign.',
        items: ['Market analysis', 'Audience research', 'Campaign objectives', 'Channel planning', 'Performance metrics'],
        icon: '<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="3"/><path d="M24 24 44 4M36 4h8v8"/>'
      },
      {
        id: 'campaigns', name: 'Creative Campaigns',
        description: 'We start with a question your audience cares about and develop a campaign idea around it. Our writers and designers carry that idea from the first headline through to launch.',
        items: ['Campaign concepts', 'Art direction', 'Copywriting', 'Key visuals', 'Launch planning'],
        icon: '<path d="M6 18h11L39 6v32L17 27H6zM17 18v9M9 27l4 15h8l-4-15M43 17q4 5 0 10"/>'
      },
      {
        id: 'collaboration', name: 'Influencer Campaigns',
        description: 'We pair brands with creators whose work already resonates with the audience. Together we develop the concept, plan production and create space for each collaborator’s voice.',
        items: ['Creator sourcing', 'Influencer partnerships', 'Creative briefs', 'Content production', 'Campaign reporting'],
        icon: '<circle cx="17" cy="24" r="14"/><circle cx="31" cy="24" r="14"/><path d="M24 3v42"/>'
      },
      {
        id: 'community', name: 'AWO Community Management',
        description: 'We keep your channels active between campaigns with regular posts and daily conversations. We answer questions, flag issues for your team and use what we hear to shape the next round of posts.',
        items: ['Content calendars', 'Publishing', 'Comment and message management', 'Social listening', 'Audience insights'],
        icon: '<path d="M6 6h30v23H19L9 37v-8H6zM36 15h7v22h-4v6l-9-6h-8M13 15h16m-16 6h10"/>'
      },
      {
        id: 'creative', name: 'Creative Ads',
        description: 'We turn a campaign idea into finished ads, from short vertical videos to large outdoor displays. We adapt each layout and edit to the placement so the message stays clear.',
        items: ['Graphic design', 'Ad copy', 'Photography and video', 'Motion graphics', 'Print and digital formats'],
        icon: '<path d="M5 5l27 7 7 16-11 11-16-7zM5 5l14 14M27 40l13-13 5 5-13 13Z"/><circle cx="22" cy="22" r="4"/>'
      },
      {
        id: 'web', name: 'Web Design & Development',
        description: 'We map how visitors discover your brand, explore your offer and get in touch. Then we design and build the pages around those journeys, testing layouts and interactions on phones and desktops.',
        items: ['UX and UI design', 'Website design', 'Website development', 'Landing pages', 'Brand websites'],
        icon: '<rect x="3" y="7" width="42" height="34" rx="3"/><path d="M3 16h42M9 11.5h1m4 0h1M17 23l-5 5 5 5m14-10 5 5-5 5m-5-12-4 14"/>'
      },
    ]
  }
]

export const services = serviceGroups.flatMap(group => group.services)

export const companies = {
  digitals: {name:'Krinfud Digitals', logo:'krinfud-digitals.svg'},
  events: {name:'Krinfud Events', logo:'krinfud-events.svg', url:'https://events.kirunfud.com/'},
  sabi: {name:'Sabi Media Production', logo:'sabi-media-production.png', url:'https://sabi.kirunfud.com/'}
}

export const work = [
  {
    name: 'Holland Dairy', image: 'holland', type: 'BTL marketing', company: 'digitals',
    imageAlts: [
      'Holland Dairy poster with a smiling man pointing at the viewer',
      'Holland Dairy superhero illustration in green and yellow',
      'Delivery truck wrapped in Holland Dairy graphics'
    ],
    description: 'We took Holland Dairy’s green and white identity from illustrated posters to shop signs, fridges and delivery trucks.'
  },
  {
    name: 'TikTok Creative Awards', image: 'awards', type: 'Live events', company: 'events',
    imageAlts: [
      'TikTok Creative Awards guests on the red carpet',
      'TikTok Creative Awards winner holding up a trophy',
      'Awards presenter in the spotlight on stage'
    ],
    description: 'For the 2025 awards in Ethiopia, we coordinated creators, audience voting and live production, from the red carpet to the trophy presentations.'
  },
  {
    name: 'beU Delivery', image: 'beu', type: '360° marketing & TV', company: 'sabi',
    imageAlts: [
      'Friends playing video games in a beU Delivery Starter Pack post',
      'Customer choosing a meal in the beU Delivery app',
      'Food being served in a beU Delivery Starter Pack post'
    ],
    description: 'We paired the “Delivery Made Easy” TV commercial with a series of Starter Pack posts showing what people order for everyday occasions.'
  },
  {
    name: 'Awash Bank', image: 'awash', company: 'digitals', type: 'Digital campaign',
    imageAlts: [
      'Awash Bank illustration of a child celebrating Buhe',
      'Three children in an illustrated Buhe greeting from Awash Bank',
      'Awash Bank holiday greeting with a group in traditional clothing'
    ],
    description: 'We managed Awash Bank’s social channels and created campaigns for Buhe, World Saving Day and the bank’s digital ATMs.',
    metrics: [['2M+', 'Impressions'], ['45%', 'Engagement increase']]
  },
  {
    name: 'Hahu.jobs × Awaqi', image: 'hahu', company: 'digitals', type: 'Launch campaign',
    imageAlts: [
      'Awaqi Center launch poster with a robot and an upward arrow',
      'Hahu.jobs and Awaqi Center launch artwork with a robot and a young man',
      'Green gears in the Awaqi Center career campaign'
    ],
    description: 'We introduced the Hahu.jobs and Awaqi collaboration to young professionals through a launch series of social stories and short videos.',
    metrics: [['1.5M', 'People reached'], ['12K', 'New engagements']]
  },
  {
    name: 'Sewasew', image: 'sewasew', company: 'sabi', type: 'TV & digital campaign',
    imageAlts: [
      'Cyclist listening to Sewasew music on a phone',
      'Sewasew music player beside an athlete training with ropes',
      'Listener relaxing at home with the Sewasew music player'
    ],
    description: 'We produced a TV commercial and a digital campaign for Sewasew’s Universal Music partnership, showing how music fits into everyday life.',
    metrics: [['3M+', 'Video views']]
  },
  {
    name: 'Kadisco Asian Paints', image: 'kadisco', company: 'digitals', type: 'Brand activation',
    imageAlts: [
      'Kadisco Asian Paints palette inspired by coffee cherries',
      'Peacock with a fan of Kadisco Asian Paints color swatches',
      'Kadisco paint colors matched to a traditional Ethiopian meal'
    ],
    description: 'From the colors of a traditional meal to the feathers of a peacock, our social posts found paint palettes in familiar places. We also produced print materials and 3D visuals for brand activations.'
  },
  {
    name: 'Hijra Bank', image: 'hijra', company: 'digitals', type: 'Brand design & web',
    imageAlts: [
      'White notebook with Hijra Bank branding',
      'Blue notebook with the Hijra Bank logo',
      'Hijra Bank homepage design'
    ],
    description: 'We brought Hijra Bank’s identity to its website, stationery and campaign materials, carrying the same blue and white design from a customer’s screen to the branch.'
  },
  {
    name: 'Adey Music Fest', image: 'adey', company: 'events', type: 'Live events',
    imageAlts: [
      'Adey Music Fest stage with red and green lights',
      'Adey Music Fest name on illuminated stage screens',
      'Audience watching a live performance at Adey Music Fest'
    ],
    description: 'Our events team brought the festival identity onto the stage with giant screens, changing light and the Adey name framing the performers.'
  },
  {
    name: 'iCog × Curious Learning', image: 'icog', type: 'Digital marketing', company: 'digitals',
    imageAlts: [
      'Curious Learning reading apps displayed above a phone',
      'Curious Learning story about a bird shown on a phone',
      'Children reading together on a phone in a Curious Learning ad'
    ],
    description: 'We introduced families to Curious Learning’s reading apps with multilingual posts showing children, characters and activities from the apps.'
  },
  {
    name: 'ZTE nubia', image: 'zte', type: 'Product launch', company: 'events',
    imageAlts: [
      'ZTE nubia phone on a product display stand',
      'Presenters on the ZTE nubia launch stage',
      'Guest posing in the illuminated nubia photo booth'
    ],
    description: 'For the nubia launch, we set up a live stage, product displays and a photo booth where guests could try the phones.'
  },
  {
    name: 'Travel Ethiopia', image: 'travel', type: 'Web design & development', company: 'digitals',
    imageAlts: [
      'Travel Ethiopia tour listings with landscape photography',
      'Travel Ethiopia homepage with a canyon photograph',
      'Travel Ethiopia destination guide with a photograph of a rock church'
    ],
    description: 'We designed a travel site where visitors can explore popular tours, learn about Ethiopia’s history and plan a trip around the places they want to see.'
  }
]

export const clients = {
  awash: 'Awash Bank', holland: 'Holland Dairy', chapa: 'Chapa', hahu: 'HaHuJobs',
  beu: 'beU Delivery', hijra: 'Hijra Bank', nib: 'Nib Chocolate', addis: 'Addis Mercato',
  arki: 'Arki Natural Mineral Water', minab: 'Minab IT Solutions',
  kadisco: 'Kadisco Asian Paints', berhan: 'Berhan Bank', savor: 'Savor', zoma: 'Zoma Hair',
  linkup: 'LinkUp', tripia: 'Tripia', nebret: 'Nebret Property Management', gella: 'Gella',
  molto: 'Molto Terfo', zte: 'ZTE'
}

export const artwork = [
  {
    image:'addis', alt:'A woman in sunglasses above Addis Ababa’s Commercial Bank of Ethiopia headquarters',
    seal:'KRINFUD DIGITALS • ADDIS ABABA •', target:'about', action:'About Krinfud Digitals'
  },
  {
    image:'friendship', alt:'The 2026 G-Power Creative Awards Ethiopia trophy above Friendship Park’s fountains',
    seal:'G-POWER CREATIVE AWARDS • 2026 •', target:'tca', action:'Explore the Creative Awards'
  },
  {
    image:'sound', alt:'A listener in silver headphones above the Ethiopia Museum of Art and Science',
    seal:'SOUND & CULTURE • KRINFUD •', target:'work', action:'Explore projects'
  },
  {
    image:'bole', alt:'A filmmaker’s camera above the busy streets of Bole, Addis Ababa',
    seal:'SABI MEDIA PRODUCTION • BOLE •', logo:companies.sabi.logo, target:'creators', action:'Meet the Sabi Media Production creator network'
  }
]
