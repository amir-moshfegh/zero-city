import type { Word, Dialogue, Exercise } from '../types'

// Content aligned with Prospect 1 / 2 / 3 (ایران، انتشارات خیلی سبز) progression
export const WORDS: Word[] = [
  // Prospect 1 — مقدماتی
  { id: 'w1', level: 1, word: 'greeting', pos: 'n.', meaning: 'احوالپرسی، سلام', example: 'A simple greeting can make a friend.', exampleFa: 'یک سلام ساده می‌تواند دوست‌سازید.' },
  { id: 'w2', level: 1, word: 'neighbour', pos: 'n.', meaning: 'همسایه', example: 'My neighbour helps me every day.', exampleFa: 'همسایه‌ام هر روز به من کمک می‌کند.' },
  { id: 'w3', level: 1, word: 'school', pos: 'n.', meaning: 'مدرسه', example: 'We go to school at seven.', exampleFa: 'ما ساعت هفت به مدرسه می‌رویم.' },
  { id: 'w4', level: 1, word: 'teacher', pos: 'n.', meaning: 'معلم', example: 'Our teacher explains the lesson clearly.', exampleFa: 'معلم‌مان درس را واضح توضیح می‌دهد.' },
  { id: 'w5', level: 1, word: 'family', pos: 'n.', meaning: 'خانواده', example: 'My family has four members.', exampleFa: 'خانواده‌ام چهار نفر دارد.' },
  { id: 'w6', level: 1, word: 'water', pos: 'n.', meaning: 'آب', example: 'We need clean water to live.', exampleFa: 'برای زندگی به آب سالم نیاز داریم.' },
  { id: 'w7', level: 1, word: 'food', pos: 'n.', meaning: 'غذا', example: 'Healthy food gives us energy.', exampleFa: 'غذای سالم به ما انرژی می‌دهد.' },
  { id: 'w8', level: 1, word: 'city', pos: 'n.', meaning: 'شهر', example: 'Our city is very old.', exampleFa: 'شهر ما خیلی قدیمی است.' },
  { id: 'w9', level: 1, word: 'help', pos: 'v.', meaning: 'کمک کردن', example: 'Firefighters help people.', exampleFa: 'آتش‌نشان‌ها به مردم کمک می‌کنند.' },
  { id: 'w10', level: 1, word: 'problem', pos: 'n.', meaning: 'مشکل', example: 'We should talk about the problem.', exampleFa: 'باید در مورد مشکل صحبت کنیم.' },
  { id: 'w11', level: 1, word: 'friend', pos: 'n.', meaning: 'دوست', example: 'A good friend listens carefully.', exampleFa: 'دوست خوب با دقت گوش می‌دهد.' },
  { id: 'w12', level: 1, word: 'market', pos: 'n.', meaning: 'بازار', example: 'We buy fruit at the market.', exampleFa: 'ما میوه را از بازار می‌خریم.' },
  // Prospect 2 — متوسط مقدماتی
  { id: 'w13', level: 2, word: 'request', pos: 'n./v.', meaning: 'درخواست', example: 'I have a request for the manager.', exampleFa: 'برای مدیر یک درخواست دارم.' },
  { id: 'w14', level: 2, word: 'explain', pos: 'v.', meaning: 'توضیح دادن', example: 'Can you explain the plan again?', exampleFa: 'می‌توانی برنامه را دوباره توضیح دهی؟' },
  { id: 'w15', level: 2, word: 'suggest', pos: 'v.', meaning: 'پیشنهاد دادن', example: 'I suggest a new water system.', exampleFa: 'پیشنهاد یک سیستم آب جدید را می‌دهم.' },
  { id: 'w16', level: 2, word: 'describe', pos: 'v.', meaning: 'توصیف کردن', example: 'Describe your neighbourhood, please.', exampleFa: 'لطفاً محله‌تان را توصیف کنید.' },
  { id: 'w17', level: 2, word: 'deliver', pos: 'v.', meaning: 'تحویل دادن، ارسال', example: 'They deliver food to our home.', exampleFa: 'آن‌ها غذا را به خانه ما می‌رسانند.' },
  { id: 'w18', level: 2, word: 'polluted', pos: 'adj.', meaning: 'آلوده', example: 'The air in the city is polluted.', exampleFa: 'هوای شهر آلوده است.' },
  { id: 'w19', level: 2, word: 'environment', pos: 'n.', meaning: 'محیط‌زیست', example: 'We must protect the environment.', exampleFa: 'باید از محیط‌زیست محافظت کنیم.' },
  { id: 'w20', level: 2, word: 'medicine', pos: 'n.', meaning: 'دارو', example: 'The hospital needs more medicine.', exampleFa: 'بیمارستان به داروی بیشتری نیاز دارد.' },
  { id: 'w21', level: 2, word: 'safety', pos: 'n.', meaning: 'ایمنی، سلامت', example: 'Safety is our first priority.', exampleFa: 'ایمنی اولویت اول ماست.' },
  { id: 'w22', level: 2, word: 'arrive', pos: 'v.', meaning: 'رسیدن', example: 'The rescue team will arrive soon.', exampleFa: 'تیم امداد به‌زودی می‌رسد.' },
  { id: 'w23', level: 2, word: 'repair', pos: 'v.', meaning: 'تعمیر کردن', example: 'Workers repair the power station.', exampleFa: 'کارگران نیروگاه را تعمیر می‌کنند.' },
  { id: 'w24', level: 2, word: 'volunteer', pos: 'n.', meaning: 'داوطلب، داوطلبانه', example: 'Many volunteers help in the crisis.', exampleFa: 'داوطلبان زیادی در بحران کمک می‌کنند.' },
  // Prospect 3 — بالاتر
  { id: 'w25', level: 3, word: 'negotiate', pos: 'v.', meaning: 'مذاکره کردن', example: 'We negotiate with the suppliers.', exampleFa: 'ما با تأمین‌کنندگان مذاکره می‌کنیم.' },
  { id: 'w26', level: 3, word: 'persuade', pos: 'v.', meaning: 'قاعده کردن، متقاعد کردن', example: 'She persuaded the council to act.', exampleFa: 'او شورا را متقاعد کرد تا عمل کند.' },
  { id: 'w27', level: 3, word: 'solution', pos: 'n.', meaning: 'راه‌حل', example: 'We need a long-term solution.', exampleFa: 'به راه‌حلی بلندمدت نیاز داریم.' },
  { id: 'w28', level: 3, word: 'crisis', pos: 'n.', meaning: 'بحران', example: 'The city faces a serious crisis.', exampleFa: 'شهر با بحرانی جدی روبه‌رو است.' },
  { id: 'w29', level: 3, word: 'resource', pos: 'n.', meaning: 'منبع، منابع', example: 'Water is a valuable resource.', exampleFa: 'آب منبعی باارزش است.' },
  { id: 'w30', level: 3, word: 'sustainable', pos: 'adj.', meaning: 'پایدار', example: 'We want sustainable energy.', exampleFa: 'ما انرژی پایدار می‌خواهیم.' },
  { id: 'w31', level: 3, word: 'emergency', pos: 'n.', meaning: 'وضعیت اضطراری', example: 'Call the emergency number now.', exampleFa: 'همین حالا با شماره اضطراری تماس بگیر.' },
  { id: 'w32', level: 3, word: 'cooperate', pos: 'v.', meaning: 'همکاری کردن', example: 'Teams must cooperate closely.', exampleFa: 'تیم‌ها باید نزدیک همکاری کنند.' },
  { id: 'w33', level: 3, word: 'deadline', pos: 'n.', meaning: 'مهلت نهایی', example: 'The deadline is midnight.', exampleFa: 'مهلت نهایی نیمه‌شب است.' },
  { id: 'w34', level: 3, word: 'trust', pos: 'n./v.', meaning: 'اعتماد', example: 'Trust between people is essential.', exampleFa: 'اعتماد میان مردم ضروری است.' },
  { id: 'w35', level: 3, word: 'allocate', pos: 'v.', meaning: 'اختصاص دادن', example: 'We allocate funds for hospitals.', exampleFa: 'بودجه بیمارستان‌ها را اختصاص می‌دهیم.' },
  { id: 'w36', level: 3, word: 'priority', pos: 'n.', meaning: 'اولویت', example: 'Public health is our priority.', exampleFa: 'بهداشت عمومی اولویت ماست.' },
]

export const DIALOGUES: Dialogue[] = [
  {
    id: 'dlg1',
    image: '/exercises/e1.jpg',
    level: 1,
    title: 'Greeting a New Neighbour',
    titleFa: 'سلام کردن به همسایه جدید',
    lines: [
      { speaker: 'Sara', en: 'Hi! Welcome to the neighbourhood.', fa: 'سلام! به محله خوش آمدی.' },
      { speaker: 'Tom', en: 'Hello! Thank you. I just moved here.', fa: 'سلام! متشکرم. تازه به اینجا آمده‌ام.' },
      { speaker: 'Sara', en: 'Where are you from?', fa: 'اهل کجایی؟' },
      { speaker: 'Tom', en: "I'm from the northern district.", fa: 'من از منطقه شمالی هستم.' },
      { speaker: 'Sara', en: 'Nice to meet you. See you around!', fa: 'خوشبختکنم که شما را می‌شناسم. می‌بینمتان!' },
    ],
  },
  {
    id: 'dlg2',
    image: '/missions/m2.jpg',
    level: 2,
    title: 'Requesting Help at the Clinic',
    titleFa: 'درخواست کمک در کلینیک',
    lines: [
      { speaker: 'Emma', en: 'Good morning. How can I help you?', fa: 'صبح بخیر. چطور می‌توانم کمکتان کنم؟' },
      { speaker: 'Ali', en: 'Good morning. My son has a fever.', fa: 'صبح بخیر. پسرم تب دارد.' },
      { speaker: 'Emma', en: 'How long has he been sick?', fa: 'چه مدت است که مریض است؟' },
      { speaker: 'Ali', en: 'Since last night. He cannot eat.', fa: 'از دیشب. نمی‌تواند غذا بخورد.' },
      { speaker: 'Emma', en: 'Do not worry. Please sit down and wait.', fa: 'نگران نباشید. لطفاً بنشینید و صبر کنید.' },
    ],
  },
  {
    id: 'dlg3',
    image: '/missions/m4.jpg',
    level: 3,
    title: 'Negotiating a Rescue Plan',
    titleFa: 'مذاکره درباره برنامه نجات',
    lines: [
      { speaker: 'David', en: 'We must decide before midnight.', fa: 'باید قبل از نیمه‌شب تصمیم بگیریم.' },
      { speaker: 'Alex', en: 'I suggest we repair the generator first.', fa: 'پیشنهاد می‌کنم اول ژنراتور را تعمیر کنیم.' },
      { speaker: 'David', en: 'That may take too long. We need a faster solution.', fa: 'این کار شاید خیلی طول بکشد. به راه‌حلی سریع‌تر نیاز داریم.' },
      { speaker: 'Alex', en: 'If we cooperate, we can finish by dawn.', fa: 'اگر همکاری کنیم، می‌توانیم قبل از سپیده‌دم تمامش کنیم.' },
      { speaker: 'David', en: 'All right. I trust your team. Let us begin.', fa: 'بسیار خوب. به تیم تو اعتماد دارم. شروع کنیم.' },
    ],
  },
]

export const EXERCISES: Exercise[] = [
  // Level 1
  {
    id: 'e1',
    image: '/exercises/e1.jpg',
    level: 1,
    prompt: 'Choose the correct greeting: "______, how are you?"',
    promptFa: 'تحية مناسب را انتخاب کنید',
    options: ['Goodbye', 'Hello', 'Thanks', 'Sorry'],
    answer: 1,
    explanation: '«Hello» برای احوالپرسی استفاده می‌شود. «Goodbye» یعنی خداحافظی.',
  },
  {
    id: 'e2',
    image: '/exercises/e2.jpg',
    level: 1,
    prompt: '"My ______ lives next to me." — Which word is correct?',
    promptFa: 'کدام واژه مناسب است؟',
    options: ['neighbour', 'teacher', 'market', 'city'],
    answer: 0,
    explanation: '«Neighbour» یعنی همسایه؛ کسی که کنار شما زندگی می‌کند.',
  },
  {
    id: 'e3',
    image: '/exercises/e3.jpg',
    level: 1,
    prompt: '"We need clean ______ to drink." — Which word is correct?',
    promptFa: 'کدام واژه مناسب است؟',
    options: ['food', 'water', 'book', 'school'],
    answer: 1,
    explanation: 'برای نوشیدن به «آب» (water) نیاز داریم.',
  },
  // Level 2
  {
    id: 'e4',
    image: '/exercises/e4.jpg',
    level: 2,
    prompt: '"Can you ______ the plan again?" — Which verb fits?',
    promptFa: 'کدام فعل مناسب است؟',
    options: ['explain', 'arrive', 'deliver', 'trust'],
    answer: 0,
    explanation: '«explain» یعنی توضیح دادن؛ برای درک مجدد برنامه مناسب است.',
  },
  {
    id: 'e5',
    image: '/missions/m6.jpg',
    level: 2,
    prompt: '"The rescue team will ______ soon." — Which verb fits?',
    promptFa: 'کدام فعل مناسب است؟',
    options: ['arrive', 'repair', 'suggest', 'describe'],
    answer: 0,
    explanation: '«arrive» یعنی رسیدن؛ تیم امداد به‌زودی می‌رسد.',
  },
  {
    id: 'e6',
    image: '/missions/m3.jpg',
    level: 2,
    prompt: '"The air is ______ in the industrial area." — Which adjective fits?',
    promptFa: 'کدام صفت مناسب است؟',
    options: ['polluted', 'friendly', 'silent', 'honest'],
    answer: 0,
    explanation: '«polluted» یعنی آلوده؛ هوای منطقه صنعتی آلوده است.',
  },
  // Level 3
  {
    id: 'e7',
    image: '/missions/m4.jpg',
    level: 3,
    prompt: '"We must ______ with the suppliers before Friday." — Which verb fits?',
    promptFa: 'کدام فعل مناسب است؟',
    options: ['negotiate', 'apologize', 'celebrate', 'memorize'],
    answer: 0,
    explanation: '«negotiate» یعنی مذاکره کردن؛ باید قبل از جمعه مذاکره کنیم.',
  },
  {
    id: 'e8',
    image: '/missions/m2.jpg',
    level: 3,
    prompt: '"Clean energy is a ______ solution for the future." — Which word fits?',
    promptFa: 'کدام واژه مناسب است؟',
    options: ['sustainable', 'temporary', 'expensive', 'dangerous'],
    answer: 0,
    explanation: '«sustainable» یعنی پایدار؛ انرژی پاک راه‌حلی پایدار برای آینده است.',
  },
  {
    id: 'e9',
    image: '/missions/m2.jpg',
    level: 3,
    prompt: '"Public health is our first ______." — Which word fits?',
    promptFa: 'کدام واژه مناسب است؟',
    options: ['priority', 'adventure', 'ceremony', 'argument'],
    answer: 0,
    explanation: '«priority» یعنی اولویت؛ بهداشت عمومی اولویت اول ماست.',
  },
]

export interface InboxMessage {
  id: string
  from: string
  fromRole: string
  subject: string
  text: string
  translation: string
  level: 1 | 2 | 3
}

// پیام‌های دریافتی از شخصیت‌های بازی — خواندن در بستر داستان
export const MESSAGES: InboxMessage[] = [
  {
    id: 'msg1',
    from: 'الکس مورگان',
    fromRole: 'مهندس ارشد',
    subject: 'Power station update',
    text: 'Commander, the power station needs spare parts. Please send them as soon as possible.',
    translation: 'فرمانده، نیروگاه به قطعات یدکی نیاز دارد. لطفاً هرچه سریع‌تر آن‌ها را بفرستید.',
    level: 1,
  },
  {
    id: 'msg2',
    from: 'اما ویلسون',
    fromRole: 'پزشک ارشد',
    subject: 'Health report',
    text: 'Many children need healthy food. Can we distribute food packages this week?',
    translation: 'کودکان زیادی به غذای سالم نیاز دارند. می‌توانیم این هفته بسته‌های غذایی توزیع کنیم؟',
    level: 1,
  },
  {
    id: 'msg3',
    from: 'دکتر مایا',
    fromRole: 'دانشمند محیط‌زیست',
    subject: 'Air quality warning',
    text: 'The air quality is dangerous today. We should reduce factory emissions immediately.',
    translation: 'کیفیت هوای امروز خطرناک است. باید فوراً انتشار کارخانه‌ها را کاهش دهیم.',
    level: 2,
  },
  {
    id: 'msg4',
    from: 'دیوید کلارک',
    fromRole: 'مسئول امنیت',
    subject: 'Security request',
    text: 'We need more patrols in the residential district. Please confirm the plan.',
    translation: 'به گشت‌های بیشتری در منطقه مسکونی نیاز داریم. لطفاً برنامه را تأیید کنید.',
    level: 2,
  },
  {
    id: 'msg5',
    from: 'سارا اندرسون',
    fromRole: 'نماینده شهروندان',
    subject: 'Negotiation meeting',
    text: 'The residents want to negotiate about the new rules. When can we meet?',
    translation: 'شهروندان می‌خواهند درباره قوانین جدید مذاکره کنند. کی می‌توانیم ملاقات کنیم؟',
    level: 3,
  },
]

export const LANG_LEVEL_META: Record<number, { book: string; title: string }> = {
  1: { book: 'Prospect 1', title: 'مقدماتی' },
  2: { book: 'Prospect 2', title: 'متوسط مقدماتی' },
  3: { book: 'Prospect 3', title: 'بالاتر' },
}
