// The last field marks a resource that explicitly brings in a different perspective.
export const library = {
  finance: {
    name: 'Economics & finance',
    art: 0,
    match:
      /\b(?:macro|micro)?econom\w*|\b(?:financ\w*|banking|invest\w*|inflation|stocks?|markets?|gdp|bonds?)\b/i,
    videos: [
      ['How the Economic Machine Works', 'Ray Dalio', 'PHe0bXAIuk0'],
      ['How Money Supply Drives Inflation', 'Marginal Revolution University', 'gi7jx5IJtik'],
      ['Keynes vs. Hayek · Fight of the Century', 'EconStories', 'GTQnarzmTOc', true],
      ['Cost-push inflation', 'Khan Academy', '3A-nAw2tY_4'],
      ['Valuation and cash flow consistency', 'Aswath Damodaran', 'Hf4niCYe1R8'],
      ['Understanding Inflation and CPI', 'Marginal Revolution University', 'CZgTBZcCzOc'],
    ],
    accounts: ['federalreserve', 'IMFNews', 'WorldBank'],
    quiz: [
      [
        'Which measure tracks the price of a basket of consumer goods?',
        ['GDP', 'CPI', 'Unemployment rate'],
        1,
        'The Consumer Price Index tracks changes in prices paid by consumers.',
      ],
    ],
  },
  ai: {
    name: 'Artificial intelligence',
    art: 1,
    match:
      /\b(ai|artificial intelligence|machine learning|deep learning|neural networks?|llms?|transformers?|generative models?)\b/i,
    videos: [
      ['But what is a neural network?', '3Blue1Brown', 'aircAruvnKk'],
      ['Attention in transformers, step by step', '3Blue1Brown', 'eMlx5fFNoYc'],
      ['How Large Language Models Work', 'IBM Technology', '5sLYAQS9sWQ'],
      ['Opportunities in AI', 'Stanford Online', '5p248yoa3oE'],
      ['Boltzmann machines · Nobel lecture', 'Geoffrey Hinton', 'XDE9DjpcSdI'],
    ],
    accounts: ['karpathy', 'DeepLearningAI', 'StanfordHAI'],
    quiz: [
      [
        'What is a common training task for a generative language model?',
        ['Predict the next token', 'Verify every fact', 'Build a search index'],
        0,
        'A model can learn to predict the next token without verifying a claim.',
      ],
    ],
  },
  startup: {
    name: 'Entrepreneurship',
    art: 2,
    match: /\b(entrepreneur\w*|founders?|start-?ups?|business\w*)\b/i,
    videos: [
      ['How to Get and Evaluate Startup Ideas', 'Y Combinator', 'Th8JoIan4dg'],
      ['How to Talk to Users', 'Y Combinator', 'z1iF1c8w5Lg'],
      ['How to Get and Test Startup Ideas', 'Michael Seibel · YC', 'vDXkpJw16os'],
    ],
    accounts: ['ycombinator', 'paulg', 'StartupSchool'],
    quiz: [
      [
        'Which interview question gives evidence of past demand?',
        ['Would you buy this?', 'Does this look great?', 'How did you solve this last week?'],
        2,
        'Concrete behavior gives more evidence than a hypothetical promise.',
      ],
    ],
  },
  news: {
    name: 'Current affairs',
    art: 3,
    match: /\b(news|current affairs|politics|geopolitics|world events)\b/i,
    videos: [
      ['What’s the role of the United Nations?', 'BBC Learning English', 'uvgZUCJrJNU'],
      ['How the UN chooses a leader', 'BBC News', 'yOq-ZOGdt0k'],
    ],
    accounts: ['Reuters', 'AP', 'BBCWorld'],
  },
  sports: {
    name: 'Sports',
    art: 4,
    match: /\b(tennis|sports?|formula ?1|f1|soccer|football|basketball)\b/i,
    videos: [
      ['Aerodynamics in Formula 1', 'FORMULA 1', 'JuEvK-zCqio'],
      ['Federer vs. Nadal at Wimbledon 2019', 'Wimbledon', 'wZnCcqm_g-E'],
    ],
    accounts: ['F1', 'Wimbledon', 'atptour'],
  },
  fun: {
    name: 'Entertainment',
    art: 5,
    match: /\b(entertainment|cinema|movies?|music|film\w*|comedy|gaming)\b/i,
    videos: [['Satoshi Kon · Editing Space & Time', 'Every Frame a Painting', 'oz49vQwSoTE']],
    accounts: ['BFI', 'TheAcademy', 'Criterion'],
  },
  stats: {
    name: 'AP Statistics',
    art: 6,
    match:
      /\b((ap )?stat(s|istics)?|probability|confidence intervals?|sampling distributions?|hypothesis testing)\b/i,
    videos: [
      ['Probability, part one', 'Khan Academy', '3ER8OkqBdpE'],
      ['Introduction to sampling distributions', 'Khan Academy', 'z0Ry_3_qhDw'],
      ['Confidence intervals, clearly explained', 'StatQuest', 'TqOeMYtOc1w'],
      ['Confidence intervals and margin of error', 'Khan Academy', 'hlM7zdf7zwU'],
      ['Normal conditions for sample proportions', 'Khan Academy', 'L7AX2RcbqCg'],
    ],
    accounts: ['StatQuest', 'khanacademy', 'APforStudents'],
    quiz: [
      [
        'Two independent events each have probability 0.5. What is the probability of both?',
        ['0.25', '0.5', '1'],
        0,
        'Multiply independent probabilities. 0.5 × 0.5 = 0.25.',
      ],
      [
        'For independent observations, what happens to the standard error of the mean when sample size quadruples?',
        ['It doubles', 'It stays the same', 'It halves'],
        2,
        'Standard error is σ divided by the square root of n.',
      ],
      [
        'What does 95% confidence mean in repeated sampling under valid assumptions?',
        [
          '95% of observations fall inside',
          'About 95% of intervals cover the true parameter',
          'The sample mean is correct 95% of the time',
        ],
        1,
        'Coverage describes the interval procedure over repeated samples.',
      ],
      [
        'For a fair die, what is the chance of rolling a multiple of three?',
        ['1/6', '1/3', '1/2'],
        1,
        'Two of the six equally likely outcomes are multiples of three.',
      ],
      [
        'Holding sample size and variability fixed, a higher confidence level makes an interval…',
        ['Wider', 'Narrower', 'Unchanged'],
        0,
        'A higher confidence level requires a larger critical value.',
      ],
    ],
  },
  code: {
    name: 'Programming',
    art: 8,
    match: /\b(coding|python|software|javascript|programming|computer science)\b/i,
    videos: [
      ['Python for Beginners', 'freeCodeCamp', 'rfscVS0vtbw'],
      ['Learn Python · Full Course', 'freeCodeCamp', 'eWRfhZUzrAc'],
    ],
    accounts: ['freeCodeCamp', 'ThePSF', 'github'],
  },
}
export const kindFor = (name) =>
  Object.keys(library).find((k) => library[k].match.test(name)) || 'custom'
export const artFor = (topic) => library[topic.kind]?.art ?? 7
// Model output can reorder local IDs, never introduce arbitrary destinations.
export const catalog = Object.values(library).flatMap((entry) => entry.videos)
const searches = {
  stats: [
    'AP Statistics probability practice',
    'sampling distributions worked examples',
    'AP Stats confidence intervals FRQ',
    'AP Statistics inference conditions',
  ],
  finance: [
    'macroeconomics interest rates',
    'investment banking valuation case study',
    'inflation data analysis',
    'monetary policy debate',
  ],
  ai: [
    'neural network visual explanation',
    'transformer models research',
    'AI evaluation benchmarks',
    'machine learning tutorial',
  ],
  startup: [
    'founder interviews',
    'product market fit',
    'startup pricing case study',
    'early stage customer discovery',
  ],
  news: [
    'world news today',
    'international affairs analysis',
    'global economy weekly',
    'geopolitics briefing',
  ],
  sports: [
    'tennis highlights',
    'Formula 1 race analysis',
    'Grand Slam tennis',
    'Formula 1 qualifying highlights',
  ],
  fun: ['short films', 'film editing techniques', 'comedy sketch', 'director interview'],
  code: [
    'Python for beginners',
    'programming tutorial',
    'web development projects',
    'coding interview practice',
  ],
}
export function resource(topic, index, platform = 'youtube', diversity = false) {
  const { kind, name, query } = topic
  const entry = library[kind]
  const search =
    platform === 'x' ? 'https://x.com/search?q=' : 'https://www.youtube.com/results?search_query='
  const item = (title, source, url, type) => ({ title, source, url, type, topic })
  const base = query || name
  const suggestions =
    !query && entry
      ? searches[kind]
      : [base, base + ' explained', base + ' case study', base + ' practice problems']
  const options = topic.discovery ? [topic.discovery, ...suggestions] : suggestions
  let turn = index
  if (platform === 'x' && entry && !query) {
    if (index % 2 === 0) {
      const handle = entry.accounts[Math.floor(index / 2) % entry.accounts.length]
      return item('@' + handle, 'Explore posts on X', 'https://x.com/' + handle, 'Profile')
    }
    turn = Math.floor(index / 2)
  }
  if (platform === 'youtube' && entry && !query) {
    const ranked = (topic.rank || [])
      .map((id) => entry.videos.find((v) => v[2] === id))
      .filter(Boolean)
    const videos = [...new Set([...ranked, ...entry.videos])]
    const debate = videos.find((v) => v[3])
    if (diversity && debate) videos.unshift(...videos.splice(videos.indexOf(debate), 1))
    const slot = index % (videos.length + 2)
    if (slot < videos.length) {
      const [title, source, id, other] = videos[slot]
      return item(
        title,
        source,
        'https://www.youtube.com/watch?v=' + id,
        other ? 'Debate' : 'Video',
      )
    }
    turn = Math.floor(index / (videos.length + 2)) * 2 + slot - videos.length
  }
  const phrase =
    diversity && turn % 4 === 1 ? base + ' competing perspectives' : options[turn % options.length]
  return item(
    phrase,
    platform === 'x' ? 'Search posts on X' : 'Search on YouTube',
    search + encodeURIComponent(phrase),
    'Search',
  )
}
