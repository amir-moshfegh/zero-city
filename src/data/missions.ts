import type { Mission, MissionCategory } from '../types'

export const MISSION_CATEGORY_LABEL: Record<MissionCategory, string> = {
  main: 'مأموریت اصلی',
  side: 'مأموریت جانبی',
  education: 'مأموریت آموزشی',
  emergency: 'مأموریت اضطراری',
  social: 'مأموریت اجتماعی',
  management: 'مأموریت مدیریتی',
}

export const MISSIONS: Mission[] = [
  {
    id: 'm1',
    image: '/missions/m1.jpg',
    title: 'نجات نیروگاه',
    description:
      'نیروگاه اصلی شهر از کار افتاده است. الکس مورگان، مهندس ارشد شهر، از تو درخواست کمک کرده است. با او گفت‌وگو کن، تصمیم درست را بگیر و برق شهر را بازگردان.',
    category: 'main',
    difficulty: 1,
    timeMin: 5,
    xp: 60,
    moneyReward: 400,
    effects: { energy: 25, trust: 8 },
    objectives: ['گفت‌وگو با الکس مورگان', 'انتخاب پاسخ مناسب', 'بازگرداندن برق به شهر'],
    characterId: 'alex',
    steps: [
      {
        characterId: 'alex',
        message: 'We have a serious problem. The power station is offline. We need your help!',
        translation: 'ما یک مشکل جدی داریم. نیروگاه از کار افتاده است. به کمک شما نیاز داریم!',
        options: [
          {
            text: "Don't worry. I will handle it right away.",
            translation: 'نگران نباش. فوراً به دست من بسپار.',
            quality: 'best',
            feedback:
              'عالی! پاسخی قاطع و مسئولانه دادی. در مکالمات واقعی، با «I will» نشان می‌دهی که مسئولیت را می‌پذیری.',
            effects: { trust: 4 },
          },
          {
            text: 'Can you repeat that, please?',
            translation: 'می‌توانی آن را تکرار کنی؟',
            quality: 'ok',
            feedback:
              'قابل قبول است، اما در شرایط اضطراری بهتر است پاسخ عملی بدهی تا کار جا نیفتد.',
            effects: { trust: 1 },
          },
          {
            text: "I don't like power stations.",
            translation: 'نیروگاه‌ها را دوست ندارم.',
            quality: 'bad',
            feedback:
              'این پاسخ به موقع نیست و الکس را ناامید می‌کند. بهتر است روی راه‌حل تمرکز کنی.',
            effects: { trust: -3 },
          },
        ],
      },
      {
        characterId: 'alex',
        message:
          'The main generator is damaged. We need spare parts and a skilled team. What do you suggest?',
        translation:
          'ژنراتور اصلی خراب شده است. به قطعات یدکی و یک تیم ماهر نیاز داریم. چه پیشنهادی داری؟',
        options: [
          {
            text: 'Send the repair team first, then order the parts.',
            translation: 'اول تیم تعمیر را بفرست، بعد قطعات را سفارش بده.',
            quality: 'best',
            feedback:
              'پاسخ استراتژیک! استفاده از «first ... then» برای چیدمان مراحل بسیار طبیعی است.',
            effects: { energy: 5 },
          },
          {
            text: 'I think we should close the station.',
            translation: 'فکر می‌کنم باید نیروگاه را تعطیل کنیم.',
            quality: 'bad',
            feedback: 'تعطیلی نیروگاه یعنی تاریکی کامل شهر. این تصمیم پیامدهای سنگین دارد.',
            effects: { trust: -5 },
          },
          {
            text: 'Maybe we can fix it later.',
            translation: 'شاید بتوانیم بعداً درستش کنیم.',
            quality: 'ok',
            feedback: 'تفکر دقیقی نیست؛ در شرایط بحرانی باید سریع عمل کرد.',
            effects: { trust: 0 },
          },
        ],
      },
    ],
  },
  {
    id: 'm2',
    image: '/missions/m2.jpg',
    title: 'تأمین غذا برای شهروندان',
    description:
      'ذخایر غذایی شهر رو به اتمام است. اما ویلسون، پزشک شهر، هشدار کمبود مواد مغذی را صادر کرده است. او را ملاقات کن و برنامه توزیع غذا را آماده کن.',
    category: 'main',
    difficulty: 2,
    timeMin: 6,
    xp: 70,
    moneyReward: 350,
    effects: { food: 28, water: -6, trust: 5 },
    objectives: ['گفت‌وگو با اما ویلسون', 'اولویت‌بندی توزیع غذا', 'تأمین مواد مغذی'],
    characterId: 'emma',
    unlockAfter: 'm1',
    steps: [
      {
        characterId: 'emma',
        message:
          'Many families do not have enough food. Children need healthy meals every day.',
        translation: 'خانواده‌های زیادی غذای کافی ندارند. کودکان هر روز به وعده‌های سالم نیاز دارند.',
        options: [
          {
            text: 'Let us distribute food packages to every family.',
            translation: 'بیایید بسته‌های غذایی را بین همه خانواده‌ها توزیع کنیم.',
            quality: 'best',
            feedback: 'بسیار خوب! «Let us» روشی مؤدبانه برای پیشنهاد دادن است.',
            effects: { food: 6 },
          },
          {
            text: 'Food is not my problem.',
            translation: 'غذا مشکل من نیست.',
            quality: 'bad',
            feedback: 'این پاسخ اعتماد شهروندان را از بین می‌برد.',
            effects: { trust: -5 },
          },
          {
            text: 'I will check the storage center first.',
            translation: 'اول مرکز ذخیره‌سازی را بررسی می‌کنم.',
            quality: 'ok',
            feedback: 'بررسی اولیه خوب است، اما باید سریع به مرحله توزیع برسی.',
            effects: { food: 2 },
          },
        ],
      },
      {
        characterId: 'emma',
        message: 'We should also teach people how to grow vegetables at home.',
        translation: 'همچنین باید به مردم یاد دهیم چگونه در خانه سبزیجات بکارند.',
        options: [
          {
            text: 'That is a great idea. I fully support it.',
            translation: 'این ایده عالی است. کاملاً از آن حمایت می‌کنم.',
            quality: 'best',
            feedback: '«I fully support it» عبارتی قوی برای حمایت در مکالمات رسمی است.',
            effects: { trust: 4 },
          },
          {
            text: 'It takes too much time.',
            translation: 'خیلی وقت می‌برد.',
            quality: 'bad',
            feedback: 'اما ناامید کننده است؛ راه‌حل‌های بلندمدت اهمیت زیادی دارند.',
            effects: { trust: -2 },
          },
          {
            text: 'Maybe, but I am not sure.',
            translation: 'شاید، اما مطمئن نیستم.',
            quality: 'ok',
            feedback: 'تردید قابل درک است، اما یک تصمیم قاطع به مردم اعتماد می‌بخشد.',
            effects: {},
          },
        ],
      },
    ],
  },
  {
    id: 'm3',
    image: '/missions/m3.jpg',
    title: 'نجات محیط‌زیست',
    description:
      'آلودگی هوا به سطح خطرناکی رسیده است. دکتر مایا طرح کاهش آلودگی را ارائه کرده است. با او گفت‌وگو کن و شهر را سبز کن.',
    category: 'main',
    difficulty: 3,
    timeMin: 7,
    xp: 90,
    moneyReward: 500,
    effects: { pollution: -20, trust: 6, health: 6 },
    objectives: ['گفت‌وگو با دکتر مایا', 'تصویب طرح کاهش آلودگی', 'احیای فضای سبز'],
    characterId: 'maya',
    unlockAfter: 'm2',
    steps: [
      {
        characterId: 'maya',
        message:
          'Air pollution is above the danger level. We must act now, or people will get sick.',
        translation:
          'آلودگی هوا از سطح خطر فراتر رفته است. باید فوراً عمل کنیم، وگرنه مردم بیمار خواهند شد.',
        options: [
          {
            text: 'I agree. Let us reduce factory emissions immediately.',
            translation: 'موافقم. بیایید فوراً انتشار کارخانه‌ها را کاهش دهیم.',
            quality: 'best',
            feedback: '«Let us» + فعل مناسب = پیشنهاد مؤثر و حرفه‌ای.',
            effects: { pollution: -5 },
          },
          {
            text: 'Pollution is not a big issue.',
            translation: 'آلودگی مشکل بزرگی نیست.',
            quality: 'bad',
            feedback: 'دکتر مایا از این بی‌تفاوتی ناامید می‌شود.',
            effects: { trust: -5 },
          },
          {
            text: 'Can we discuss it next week?',
            translation: 'می‌توانیم هفته آینده در موردش صحبت کنیم؟',
            quality: 'ok',
            feedback: 'تعویق انداختن در بحران محیطی ریسک دارد.',
            effects: { health: -2 },
          },
        ],
      },
      {
        characterId: 'maya',
        message:
          'Planting trees in the city center will improve the air quality. What do you think?',
        translation: 'کاشت درخت در مرکز شهر کیفیت هوا را بهبود می‌بخشد. چه فکر می‌کنی؟',
        options: [
          {
            text: 'Definitely. I will allocate a budget for it.',
            translation: 'قطعاً. بودجه‌ای برایش اختصاص می‌دهم.',
            quality: 'best',
            feedback: '«Definitely» و «allocate a budget» واژگان کلیدی تصمیم‌گیری مدیریتی هستند.',
            effects: { pollution: -6 },
          },
          {
            text: 'Trees are too expensive.',
            translation: 'درخت‌ها خیلی گران‌اند.',
            quality: 'bad',
            feedback: 'هزینه کوتاه‌مدت با سود بلندمدت مقایسه نمی‌شود.',
            effects: { money: -100 },
          },
          {
            text: 'We can try a small park first.',
            translation: 'می‌توانیم اول یک پارک کوچک را امتحان کنیم.',
            quality: 'ok',
            feedback: 'گام‌به‌گام پیش رفتن منطقی است، اما طرح بزرگ‌تر اثر بیشتری دارد.',
            effects: { pollution: -2 },
          },
        ],
      },
    ],
  },
  {
    id: 'm4',
    image: '/missions/m4.jpg',
    title: 'آرامش در بازار',
    description:
      'شایعاتی درباره کمبود غذا در بازار مرکزی پخش شده و شهروندان مضطرب شده‌اند. سارا اندرسون از تو می‌خواهد با مردم گفت‌وگو کنی و اعتماد را بازگردانی.',
    category: 'social',
    difficulty: 2,
    timeMin: 5,
    xp: 50,
    moneyReward: 200,
    effects: { trust: 12, security: 6 },
    objectives: ['گفت‌وگو با سارا', 'بیاندیشیدن به راه‌حل شفاف‌سازی'],
    characterId: 'sara',
    unlockAfter: 'm1',
    steps: [
      {
        characterId: 'sara',
        message:
          'People are worried because they do not know the truth. We need to communicate clearly.',
        translation: 'مردم نگران‌اند چون حقیقت را نمی‌دانند. باید شفاف و واضح با آن‌ها صحبت کنیم.',
        options: [
          {
            text: 'I will hold a public meeting and share the real numbers.',
            translation: 'یک نشست عمومی برگزار می‌کنم و اعداد واقعی را اعلام می‌کنم.',
            quality: 'best',
            feedback: '«share the real numbers» نشان‌دهنده شفافیت در leadership است.',
            effects: { trust: 6 },
          },
          {
            text: 'We should hide the news for now.',
            translation: 'فعلاً باید خبرها را پنهان کنیم.',
            quality: 'bad',
            feedback: 'پنهان‌کاری شایعت‌ها را بیشتر می‌کند.',
            effects: { trust: -6 },
          },
          {
            text: 'I will ask David to increase security.',
            translation: 'از دیوید می‌خواهم امنیت را بیشتر کند.',
            quality: 'ok',
            feedback: 'امنیت کمک می‌کند، اما اعتماد را شفافیت بازمی‌گرداند.',
            effects: { security: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'm5',
    image: '/missions/m5.jpg',
    title: 'گزارش امنیتی شبانه',
    description:
      'دیوید کلارک گزارشی درباره اختلال در منطقه مسکونی ارائه کرده است. او به تصمیم سریع تو نیاز دارد تا وضعیت در شب به ‌هم نبتد.',
    category: 'emergency',
    difficulty: 3,
    timeMin: 4,
    xp: 55,
    moneyReward: 250,
    effects: { security: 14, trust: 3 },
    objectives: ['گفت‌وگو با دیوید کلارک', 'مدیریت بحران امنیتی'],
    characterId: 'david',
    unlockAfter: 'm2',
    steps: [
      {
        characterId: 'david',
        message:
          'There is unrest near the residential district. We need a plan before midnight.',
        translation: 'نزدیکی منطقه مسکونی آشوبی وجود دارد. قبل از نیمه‌شب به برنامه نیاز داریم.',
        options: [
          {
            text: 'Deploy patrols and keep the lights on all night.',
            translation: 'گشت‌ها را استقرار بده و چراغ‌ها را تمام شب روشن نگه دار.',
            quality: 'best',
            feedback: '«Deploy» و «keep ... on» دستورهای عملیاتی کاربردی هستند.',
            effects: { security: 5, energy: -3 },
          },
          {
            text: 'Let us wait and see what happens.',
            translation: 'بیایید صبر کنیم و ببینیم چه می‌شود.',
            quality: 'bad',
            feedback: 'بی‌تفاوتی در بحران امنیتی خطرناک است.',
            effects: { security: -6 },
          },
          {
            text: 'I will send a small team to observe.',
            translation: 'یک تیم کوچک می‌فرستم تا وضعیت را زیر نظر بگیرد.',
            quality: 'ok',
            feedback: 'مشاهده اولیه خوب است اما باید برنامه اصلی هم داشته باشی.',
            effects: { security: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'm6',
    image: '/missions/m6.jpg',
    title: 'کارگاه زبان انگلیسی',
    description:
      'تیم مدیریت بحران شهر باید با تیم‌های بین‌المللی کمک‌رسان ارتباط برقرار کند. یک ارزیابی زبان عملی برای آمادگی تیم برگزار کن.',
    category: 'education',
    difficulty: 1,
    timeMin: 3,
    xp: 45,
    moneyReward: 150,
    effects: { trust: 2 },
    objectives: ['تمرین واژگان بحران', 'پاسخ‌گویی به پیام انگلیسی'],
    characterId: 'sara',
    unlockAfter: 'm2',
    steps: [
      {
        characterId: 'sara',
        message:
          'A rescue team from abroad will arrive tomorrow. Can you welcome them in English?',
        translation: 'یک تیم امداد از خارج به فردا می‌رسد. می‌توانی به انگلیسی از آن‌ها استقبال کنی؟',
        options: [
          {
            text: 'Welcome to ZERO CITY. We are glad to work with you.',
            translation: 'به شهر صفر خوش آمدید. خوشحالیم که با شما کار می‌کنیم.',
            quality: 'best',
            feedback: 'آفرین! استقبال محترمانه و حرفه‌ای.',
            effects: { trust: 3 },
          },
          {
            text: 'Hello. Where are you from?',
            translation: 'سلام. اهل کجا هستید؟',
            quality: 'ok',
            feedback: 'طبیعی است اما در جلسه رسمی کمی ساده‌گویانه است.',
            effects: { trust: 1 },
          },
          {
            text: 'I am not good at English.',
            translation: 'من انگلیسی خوب نیستم.',
            quality: 'bad',
            feedback: 'همیشه می‌توانی جمله‌های ساده و مؤثر تمرین کنی!',
            effects: { trust: -2 },
          },
        ],
      },
    ],
  },
]

export const missionById = (id: string) => MISSIONS.find((m) => m.id === id)
