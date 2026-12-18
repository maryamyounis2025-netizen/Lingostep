export type GrammarTier = 'easy' | 'medium' | 'hard';

export interface GrammarExample {
  en: string;
  ar: string;
}

export interface GrammarQuiz {
  promptAr: string;
  promptEn: string;
  options: string[];
  correct: string;
  noteAr: string;
}

export interface GrammarRule {
  id: string;
  tier: GrammarTier;
  order: number;
  titleAr: string;
  subtitleAr: string;
  formula: string;
  explanationAr: string;
  keyTipAr: string;
  examples: GrammarExample[];
  quiz: GrammarQuiz;
}

export const GRAMMAR_TIERS: {
  id: GrammarTier;
  titleAr: string;
  badgeAr: string;
  descriptionAr: string;
}[] = [
  {
    id: 'easy',
    titleAr: 'سهل',
    badgeAr: 'الأساسيات',
    descriptionAr: 'القواعد الأساسية لبناء جمل يومية سليمة وواضحة.',
  },
  {
    id: 'medium',
    titleAr: 'متوسط',
    badgeAr: 'القواعد اليومية',
    descriptionAr: 'الأزمنة الشائعة وحروف الجر وأفعال الاستطاعة والنصيحة.',
  },
  {
    id: 'hard',
    titleAr: 'صعب',
    badgeAr: 'الاحتراف',
    descriptionAr: 'التراكيب المتقدمة والشرط والمبني للمجهول والتوكيد.',
  },
];

export const GRAMMAR_RULES: GrammarRule[] = [
  // ===================== EASY (الأساسيات) =====================
  {
    id: 'g-to-be',
    tier: 'easy',
    order: 1,
    titleAr: 'فعل الكينونة: am / is / are',
    subtitleAr: 'كيف تقول «أنا أكون / هو يكون / هم يكونون»',
    formula: 'I am  |  He / She / It is  |  You / We / They are',
    explanationAr:
      'نستخدم am مع I، وis مع المفرد الغائب (he, she, it)، وare مع الجمع والمخاطب (you, we, they). لعمل سؤال نقلب الفاعل مع الفعل فقط.',
    keyTipAr: 'في النفي نضيف not بعد الفعل مباشرة: is not (isn’t) و are not (aren’t).',
    examples: [
      { en: 'I am ready for the meeting.', ar: 'أنا مستعد للاجتماع.' },
      { en: 'She is a doctor in Amman.', ar: 'هي طبيبة في عمّان.' },
      { en: 'Are they waiting outside?', ar: 'هل هم ينتظرون بالخارج؟' },
    ],
    quiz: {
      promptAr: 'اختر الفعل الصحيح (أخي مفرد مثل he):',
      promptEn: 'My brother ___ happy.',
      options: ['am', 'is', 'are'],
      correct: 'is',
      noteAr: 'نستخدم is لأن الفاعل (My brother) مفرد غائب.',
    },
  },
  {
    id: 'g-articles',
    tier: 'easy',
    order: 2,
    titleAr: 'أدوات التعريف والتنكير: a / an / the',
    subtitleAr: 'الفرق بين شيء غير محدد وشيء معروف',
    formula: 'a + حرف ساكن  |  an + حرف متحرك (a,e,i,o,u)  |  the + محدد',
    explanationAr:
      'نستخدم a أو an قبل الاسم المفرد غير المحدد (an إذا بدأ بصوت متحرك مثل an apple). أما the فنستخدمها عندما يكون الشيء معروفاً ومحدداً.',
    keyTipAr: 'مثال سهل: a book (كتاب)، an apple (تفاحة)، the book (الكتاب).',
    examples: [
      { en: 'I have a book.', ar: 'لديّ كتاب.' },
      { en: 'Please give me an apple.', ar: 'من فضلك أعطني تفاحة.' },
      { en: 'The door is open.', ar: 'الباب مفتوح.' },
    ],
    quiz: {
      promptAr: 'كلمة apple تبدأ بحرف متحرك (a)، ماذا نختار؟',
      promptEn: 'This is ___ apple.',
      options: ['a', 'an', 'the'],
      correct: 'an',
      noteAr: 'نختار an قبل الأسماء المفردة التي تبدأ بصوت متحرك (a, e, i, o, u).',
    },
  },
  {
    id: 'g-plural-this',
    tier: 'easy',
    order: 3,
    titleAr: 'المفرد والجمع وأسماء الإشارة',
    subtitleAr: 'الفرق بين this / that / these / those',
    formula: 'قريب: this (مفرد) / these (جمع)  |  بعيد: that (مفرد) / those (جمع)',
    explanationAr:
      'نضيف s غالباً لتكوين الجمع (book → books). ونستخدم this وthese للإشارة إلى القريب، بينما that وthose للإشارة إلى البعيد.',
    keyTipAr: 'مفرد = this is، جمع = these are.',
    examples: [
      { en: 'This book is easy.', ar: 'هذا الكتاب سهل.' },
      { en: 'These books are new.', ar: 'هذه الكتب جديدة.' },
      { en: 'That car is fast.', ar: 'تلك السيارة سريعة.' },
    ],
    quiz: {
      promptAr: 'books جمع وتأخذ are، ماذا نختار؟',
      promptEn: '___ books are new.',
      options: ['This', 'That', 'These'],
      correct: 'These',
      noteAr: 'نستخدم These للجمع القريب لأن الفعل are.',
    },
  },
  {
    id: 'g-present-simple',
    tier: 'easy',
    order: 4,
    titleAr: 'المضارع البسيط: do / does و -s',
    subtitleAr: 'للحديث عن العادات والروتين اليومي',
    formula: 'He/She/It + V-s  |  سؤال: Do / Does + الفاعل + فعل مجرد',
    explanationAr:
      'نضيف s للفعل مع he / she / it فقط. وفي السؤال نستخدم do مع you/we/they وdoes مع he/she/it.',
    keyTipAr: 'مثال سهل: He works هنا، Do you work؟',
    examples: [
      { en: 'He works here.', ar: 'هو يعمل هنا.' },
      { en: 'Do you drink tea?', ar: 'هل تشرب الشاي؟' },
      { en: 'She reads every day.', ar: 'هي تقرأ كل يوم.' },
    ],
    quiz: {
      promptAr: 'في السؤال مع you، ماذا نختار؟',
      promptEn: '___ you like coffee?',
      options: ['Do', 'Does', 'Is'],
      correct: 'Do',
      noteAr: 'مع الضمير you نستخدم Do في السؤال.',
    },
  },
  {
    id: 'g-pronouns-possessive',
    tier: 'easy',
    order: 5,
    titleAr: 'الضمائر وصفات الملكية',
    subtitleAr: 'التمييز بين I / my و he / his و she / her',
    formula: 'my (لي)  |  your (لك)  |  his (له)  |  her (لها)',
    explanationAr:
      'صفات الملكية تأتي دائماً قبل الاسم لتوضيح صاحبه: my name (اسمي)، your phone (هاتفك).',
    keyTipAr: 'تذكّر: her للبنت، وhis للولد.',
    examples: [
      { en: 'This is my phone.', ar: 'هذا هاتفي.' },
      { en: 'What is your name?', ar: 'ما اسمك؟' },
      { en: 'Sara loves her family.', ar: 'سارة تحب عائلتها.' },
    ],
    quiz: {
      promptAr: 'سارة بنت، أي صفة ملكية تعني (هاتفها)؟',
      promptEn: 'This is ___ phone. (Sara)',
      options: ['my', 'his', 'her'],
      correct: 'her',
      noteAr: 'نستخدم her للدلالة على ملكية المؤنث المفرد (Sara).',
    },
  },

  // ===================== MEDIUM (القواعد اليومية) =====================
  {
    id: 'g-past-simple',
    tier: 'medium',
    order: 1,
    titleAr: 'الماضي البسيط: did و was / were',
    subtitleAr: 'لرواية أحداث انتهت في وقت محدد بالماضي',
    formula: 'V-ed / تصريف ثانٍ  |  سؤال: Did + الفاعل + فعل مجرد',
    explanationAr:
      'للأفعال المنتظمة نضيف ed (worked, visited)، أما غير المنتظمة فلها شكل خاص (went, met, bought). في السؤال والنفي نستخدم did ونعيد الفعل للأصل.',
    keyTipAr: 'مع الصفة أو المكان نستخدم was/were وليس did: Were you busy yesterday?',
    examples: [
      { en: 'We met the client yesterday afternoon.', ar: 'التقينا بالعميل ظهر أمس.' },
      { en: 'Did you book the hotel room?', ar: 'هل حجزت غرفة الفندق؟' },
      { en: 'I didn’t hear your call.', ar: 'لم أسمع اتصالك.' },
    ],
    quiz: {
      promptAr: 'اختر الصيغة الصحيحة بعد did:',
      promptEn: 'Did they ___ the contract yesterday?',
      options: ['signed', 'signs', 'sign', 'signing'],
      correct: 'sign',
      noteAr: 'بعد did يعود الفعل دائماً إلى صورته المجردة (sign).',
    },
  },
  {
    id: 'g-present-continuous',
    tier: 'medium',
    order: 2,
    titleAr: 'المضارع المستمر: am / is / are + ing',
    subtitleAr: 'للحديث عما يحدث الآن أو ترتيبات قريبة',
    formula: 'الفاعل + am / is / are + فعل + ing',
    explanationAr:
      'نستخدمه لوصف فعل يحدث لحظة الكلام، أو موقف مؤقت، أو خطة مؤكدة في المستقبل القريب.',
    keyTipAr: 'الأفعال الشعورية والحالة مثل know, like, want, need لا تأتي عادة مع ing.',
    examples: [
      { en: 'I am preparing the report right now.', ar: 'أنا أُعدّ التقرير الآن.' },
      { en: 'They are traveling to Dubai next week.', ar: 'هم مسافرون إلى دبي الأسبوع القادم.' },
      { en: 'Is it raining outside?', ar: 'هل تمطر في الخارج؟' },
    ],
    quiz: {
      promptAr: 'أكمل الجملة بالفعل الصحيح:',
      promptEn: 'Please be quiet, the baby ___ .',
      options: ['sleeps', 'is sleeping', 'sleep', 'slept'],
      correct: 'is sleeping',
      noteAr: 'وجود عبارة Please be quiet يدل على أن الحدث يقع الآن، فنستخدم المضارع المستمر.',
    },
  },
  {
    id: 'g-future',
    tier: 'medium',
    order: 3,
    titleAr: 'المستقبل: will مقابل going to',
    subtitleAr: 'الفرق بين القرار السريع والخطة المسبقة',
    formula: 'will + V1 (قرار فوري / وعد)  |  am/is/are going to + V1 (خطة)',
    explanationAr:
      'نستخدم will عند اتخاذ قرار لحظة الكلام أو تقديم وعد أو مساعدة. أما going to فنستخدمها للخطط والنيات التي قررناها مسبقاً.',
    keyTipAr: 'بعد will وgoing to يأتي الفعل دائماً في المصدر بدون إضافات.',
    examples: [
      { en: 'I’m tired. I will take a short break.', ar: 'أنا متعب. سآخذ استراحة قصيرة.' },
      { en: 'We are going to launch the app in May.', ar: 'نحن نخطط لإطلاق التطبيق في مايو.' },
      { en: 'I will call you as soon as I arrive.', ar: 'سأتصل بك حالما أصل.' },
    ],
    quiz: {
      promptAr: 'اختر الأنسب لقرار فوري:',
      promptEn: 'The phone is ringing. I ___ answer it.',
      options: ['will', 'going to', 'was', 'did'],
      correct: 'will',
      noteAr: 'الرد على الهاتف قرار لحظي يُتخذ الآن، لذا نستخدم will.',
    },
  },
  {
    id: 'g-prepositions',
    tier: 'medium',
    order: 4,
    titleAr: 'حروف الجر للوقت والمكان: in / on / at',
    subtitleAr: 'القاعدة الذهبية: من الأوسع إلى الأدق',
    formula: 'in (شهر/سنة/مدينة)  |  on (يوم/تاريخ/سطح)  |  at (ساعة/نقطة)',
    explanationAr:
      'تخيّل هرماً: in للفترات والأماكن الكبيرة، on للأيام والأسطح، وat للساعات المحددة والنقاط الدقيقة مثل at the station أو at 9:30.',
    keyTipAr: 'تذكّر: in the morning / in the evening، لكن at night وat noon.',
    examples: [
      { en: 'The interview is on Monday at 10 AM.', ar: 'المقابلة يوم الإثنين الساعة العاشرة صباحاً.' },
      { en: 'He was born in 1998.', ar: 'وُلد في عام 1998.' },
      { en: 'Wait for me at the main entrance.', ar: 'انتظرني عند المدخل الرئيسي.' },
    ],
    quiz: {
      promptAr: 'اختر حرف الجر المناسب للساعة:',
      promptEn: 'Our train leaves ___ 6:45 PM.',
      options: ['in', 'on', 'at', 'to'],
      correct: 'at',
      noteAr: 'نستخدم at دائماً قبل الساعات المحددة.',
    },
  },
  {
    id: 'g-modals',
    tier: 'medium',
    order: 5,
    titleAr: 'الأفعال الناقصة: can / should / must',
    subtitleAr: 'التعبير عن الاستطاعة والنصيحة والالتزام',
    formula: 'الفاعل + can / should / must + فعل مجرد (V1)',
    explanationAr:
      'can تعبّر عن القدرة أو الطلب اللطيف، should للنصيحة والتوصية، وmust للضرورة أو الالتزام القوي. الفعل بعدها يكون دائماً بدون to.',
    keyTipAr: 'لا نضيف s مع he/she: نقول He must leave وليس He musts leave.',
    examples: [
      { en: 'You should double-check the address.', ar: 'ينبغي أن تتحقق من العنوان مرتين.' },
      { en: 'Passengers must fasten their seatbelts.', ar: 'يجب على الركاب ربط أحزمة الأمان.' },
      { en: 'Can you share the screen for a second?', ar: 'هل يمكنك مشاركة الشاشة لثانية؟' },
    ],
    quiz: {
      promptAr: 'اختر الكلمة الأنسب لإعطاء نصيحة:',
      promptEn: 'You look exhausted. You ___ get some rest.',
      options: ['should', 'are', 'did', 'mustn’t'],
      correct: 'should',
      noteAr: 'نستخدم should لتقديم نصيحة لطيفة ومفيدة.',
    },
  },

  // ===================== HARD (الاحتراف) =====================
  {
    id: 'g-present-perfect',
    tier: 'hard',
    order: 1,
    titleAr: 'المضارع التام: have / has + V3',
    subtitleAr: 'ربط الماضي بالحاضر وإبراز النتيجة أو الخبرة',
    formula: 'الفاعل + have / has + التصريف الثالث (V3)',
    explanationAr:
      'نستخدم المضارع التام للخبرات السابقة بدون تحديد وقت، أو لأحداث ماضية ما زال أثرها ظاهراً الآن. غالباً يرافق already, yet, ever, never, since, for.',
    keyTipAr: 'استخدم since مع نقطة البداية (since 2020) وfor مع المدة (for five years).',
    examples: [
      { en: 'She has already finished the proposal.', ar: 'لقد أنهت المقترح بالفعل.' },
      { en: 'We have lived here for six years.', ar: 'نحن نعيش هنا منذ ست سنوات.' },
      { en: 'Have you ever worked abroad?', ar: 'هل سبق لك العمل في الخارج؟' },
    ],
    quiz: {
      promptAr: 'اختر الكلمة الصحيحة لإكمال الجملة:',
      promptEn: 'I have worked at this company ___ 2021.',
      options: ['for', 'since', 'ago', 'from'],
      correct: 'since',
      noteAr: 'نستخدم since مع نقطة زمنية محددة (2021)، وليس for.',
    },
  },
  {
    id: 'g-passive',
    tier: 'hard',
    order: 2,
    titleAr: 'المبني للمجهول: Passive Voice',
    subtitleAr: 'التركيز على الفعل والنتيجة لا على من قام به',
    formula: 'المفعول به + be (حسب الزمن) + التصريف الثالث (V3)',
    explanationAr:
      'يُكثر استخدام المبني للمجهول في التقارير والأخبار واللغة الرسمية عندما يكون الفاعل غير معروف أو أقل أهمية من الحدث نفسه.',
    keyTipAr: 'غيّر زمن be فقط حسب زمن الجملة (is done / was done / will be done / has been done).',
    examples: [
      { en: 'The emails were sent yesterday morning.', ar: 'تم إرسال الرسائل صباح أمس.' },
      { en: 'English is spoken in many countries.', ar: 'تُتحدَّث اللغة الإنجليزية في دول عديدة.' },
      { en: 'The new bridge will be opened soon.', ar: 'سيُفتتح الجسر الجديد قريباً.' },
    ],
    quiz: {
      promptAr: 'حوّل المعنى إلى المبني للمجهول في الماضي:',
      promptEn: 'The final decision ___ last night.',
      options: ['made', 'was made', 'is making', 'has make'],
      correct: 'was made',
      noteAr: 'القرار لا يصنع نفسه، بل صُنع في الماضي (last night)، فنختار was made.',
    },
  },
  {
    id: 'g-conditionals',
    tier: 'hard',
    order: 3,
    titleAr: 'الجمل الشرطية: If 1, 2, 3',
    subtitleAr: 'الاحتمال الواقعي، الافتراضي، والندم على الماضي',
    formula: '1: مضارع → will  |  2: ماضٍ → would  |  3: had+V3 → would have+V3',
    explanationAr:
      'الشرط الأول للأشياء الممكنة مستقبلاً. الشرط الثاني للخيال أو النصيحة في الحاضر (If I were you). الشرط الثالث لتخيل نتيجة مختلفة لحدث انتهى في الماضي.',
    keyTipAr: 'في الشرط الثاني نستخدم were مع I في الأسلوب الرسمي: If I were you, I would wait.',
    examples: [
      { en: 'If it rains, we will cancel the trip.', ar: 'إذا أمطرت، سنلغي الرحلة.' },
      { en: 'If I had more time, I would learn Spanish.', ar: 'لو كان لديّ وقت أكثر، لتعلمت الإسبانية.' },
      { en: 'If she had left earlier, she wouldn’t have missed the bus.', ar: 'لو غادرت أبكر، لما فاتها الباص.' },
    ],
    quiz: {
      promptAr: 'اختر التركيب الصحيح للشرط الثالث:',
      promptEn: 'If they had prepared well, they ___ the deal.',
      options: ['will win', 'would win', 'would have won', 'won'],
      correct: 'would have won',
      noteAr: 'وجود had prepared يدل على الشرط الثالث، لذا جوابه would have + V3.',
    },
  },
  {
    id: 'g-connectors',
    tier: 'hard',
    order: 4,
    titleAr: 'أدوات الربط: Although مقابل Despite',
    subtitleAr: 'صياغة التناقض بدقة وأسلوب أكاديمي',
    formula: 'Although + جملة كاملة (فاعل+فعل)  |  Despite + اسم / V-ing',
    explanationAr:
      'كلتاهما تعنيان «بالرغم من»، لكن يختلف ما يأتي بعدهما: although يتبعها فاعل وفعل، بينما despite (أو in spite of) يتبعها اسم أو مصدر ينتهي بـ ing.',
    keyTipAr: 'لا تستخدم of بعد despite أبداً (خطأ: despite of).',
    examples: [
      { en: 'Although it was late, he kept studying.', ar: 'رغم أن الوقت كان متأخراً، واصل الدراسة.' },
      { en: 'Despite the heavy traffic, we arrived on time.', ar: 'رغم الازدحام الشديد، وصلنا في الوقت المحدد.' },
      { en: 'Despite feeling tired, she led the workshop.', ar: 'رغم شعورها بالتعب، قادت ورشة العمل.' },
    ],
    quiz: {
      promptAr: 'اختر أداة الربط الصحيحة قبل الاسم:',
      promptEn: '___ the high cost, customers love the quality.',
      options: ['Although', 'Despite', 'Because', 'However'],
      correct: 'Despite',
      noteAr: 'ما بعد الفراغ عبارة اسمية (the high cost) وليست جملة كاملة، لذا نستخدم Despite.',
    },
  },
  {
    id: 'g-inversion',
    tier: 'hard',
    order: 5,
    titleAr: 'التقديم والتوكيد: Inversion',
    subtitleAr: 'أسلوب متقدم يستخدمه المحترفون للتشديد',
    formula: 'Rarely / Never / Not only + فعل مساعد + الفاعل + الفعل',
    explanationAr:
      'عندما نبدأ الجملة بظرف نفي أو قلة مثل Rarely أو Never أو Not only للتوكيد، نقلب ترتيب الفعل المساعد والفاعل تماماً كما نفعل في السؤال.',
    keyTipAr: 'مثال كلاسيكي: Not only did he win, but he also broke the record.',
    examples: [
      { en: 'Rarely do we see such dedication.', ar: 'نادراً ما نرى مثل هذا التفاني.' },
      { en: 'Never have I heard a clearer explanation.', ar: 'لم أسمع أبداً شرحاً أوضح من هذا.' },
      { en: 'Not only did she solve it, she improved the system.', ar: 'لم تكتفِ بحل المشكلة، بل طوّرت النظام أيضاً.' },
    ],
    quiz: {
      promptAr: 'اختر الترتيب الصحيح بعد Never:',
      promptEn: 'Never ___ such a brilliant presentation.',
      options: ['I have seen', 'have I seen', 'I saw', 'seen I have'],
      correct: 'have I seen',
      noteAr: 'لأن الجملة بدأت بـ Never للتوكيد، نقدم الفعل المساعد على الفاعل: have I seen.',
    },
  },
];
