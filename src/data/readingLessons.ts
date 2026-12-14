import {assetUrl} from '../utils/assetPath';

export type ReadingLevel = 'aa' | 'A' | 'B' | 'C';

export interface ReadingLevelMeta {
  level: ReadingLevel;
  label: string;
  subtitle: string;
  targetAge: string;
}

export interface ReadingPage {
  pageNumber: number;
  english: string;
  chinese: string;
  focusWordId: string;
}

export interface ReadingComprehensionQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReadingLesson {
  id: string;
  level: ReadingLevel;
  title: string;
  chineseTitle: string;
  summary: string;
  coverImage: string;
  sightWords: string[];
  targetWordIds: string[];
  pages: ReadingPage[];
  comprehensionQuestions: ReadingComprehensionQuestion[];
}

export const READING_LEVELS: ReadingLevelMeta[] = [
  {
    level: 'aa',
    label: 'Level aa · 启蒙指读',
    subtitle: '3–4 词高频重复句型，建立英语阅读语感',
    targetAge: '3–5 岁启蒙',
  },
  {
    level: 'A',
    label: 'Level A · 基础短句',
    subtitle: '5–6 词简单主谓宾句式，认识颜色与日常动作',
    targetAge: '5–6 岁进阶',
  },
  {
    level: 'B',
    label: 'Level B · 进阶表达',
    subtitle: '6–8 词自然句子，包含方位介词与场景描写',
    targetAge: '6–8 岁提升',
  },
  {
    level: 'C',
    label: 'Level C · 独立短篇',
    subtitle: '多要素连贯短文，培养完整故事理解力',
    targetAge: '7–9 岁独立读',
  },
];

export const READING_LESSONS: ReadingLesson[] = [
  {
    id: 'raz_aa_meadow',
    level: 'aa',
    title: 'In the Sunny Meadow',
    chineseTitle: '阳光草地的小动物',
    summary: '用高频核心句型 "I see a..." 指读草原与花园里的小动物。',
    coverImage: assetUrl('src/assets/images/story_sunny_meadow_1797235007277.jpg'),
    sightWords: ['I', 'see', 'a'],
    targetWordIds: ['lion', 'giraffe', 'penguin', 'butterfly'],
    pages: [
      {
        pageNumber: 1,
        english: 'I see a lion.',
        chinese: '我看见一只狮子。',
        focusWordId: 'lion',
      },
      {
        pageNumber: 2,
        english: 'I see a giraffe.',
        chinese: '我看见一只长颈鹿。',
        focusWordId: 'giraffe',
      },
      {
        pageNumber: 3,
        english: 'I see a penguin.',
        chinese: '我看见一只企鹅。',
        focusWordId: 'penguin',
      },
      {
        pageNumber: 4,
        english: 'I see a butterfly.',
        chinese: '我看见一只蝴蝶。',
        focusWordId: 'butterfly',
      },
    ],
    comprehensionQuestions: [
      {
        id: 'aa_meadow_q1',
        prompt: '故事里最后出现的小动物是什么？',
        options: ['Butterfly（蝴蝶）', 'Octopus（章鱼）', 'Rocket（火箭）'],
        correctIndex: 0,
        explanation: '第 4 页句子是 "I see a butterfly."，最后出现的是蝴蝶。',
      },
      {
        id: 'aa_meadow_q2',
        prompt: '这篇课文反复练习了哪个高频句型？',
        options: ['Where is...', 'I see a...', 'Can you...'],
        correctIndex: 1,
        explanation: '每一页都用 "I see a..." 帮小朋友轻松认读动物名词。',
      },
    ],
  },
  {
    id: 'raz_aa_picnic',
    level: 'aa',
    title: 'Sweet Picnic Basket',
    chineseTitle: '甜甜的野餐篮',
    summary: '练习 "Look at the..." 句型，认识野餐桌上的水果与点心。',
    coverImage: assetUrl('src/assets/images/story_picnic_treats_1797235007629.jpg'),
    sightWords: ['look', 'at', 'the'],
    targetWordIds: ['strawberry', 'watermelon', 'pineapple', 'pancake'],
    pages: [
      {
        pageNumber: 1,
        english: 'Look at the strawberry.',
        chinese: '看这颗草莓。',
        focusWordId: 'strawberry',
      },
      {
        pageNumber: 2,
        english: 'Look at the watermelon.',
        chinese: '看这块西瓜。',
        focusWordId: 'watermelon',
      },
      {
        pageNumber: 3,
        english: 'Look at the pineapple.',
        chinese: '看这个菠萝。',
        focusWordId: 'pineapple',
      },
      {
        pageNumber: 4,
        english: 'Look at the pancake.',
        chinese: '看这张煎饼。',
        focusWordId: 'pancake',
      },
    ],
    comprehensionQuestions: [
      {
        id: 'aa_picnic_q1',
        prompt: '故事第 2 页请大家看哪一种水果？',
        options: ['Avocado（牛油果）', 'Watermelon（西瓜）', 'Croissant（牛角包）'],
        correctIndex: 1,
        explanation: '第 2 页写着 "Look at the watermelon."，是清甜多汁的西瓜。',
      },
      {
        id: 'aa_picnic_q2',
        prompt: '下面哪一个单词是这篇课文里学到的早餐点心？',
        options: ['Pancake', 'Umbrella', 'Compass'],
        correctIndex: 0,
        explanation: 'Pancake（煎饼）出现在第 4 页。',
      },
    ],
  },
  {
    id: 'raz_a_morning',
    level: 'A',
    title: 'My School Morning',
    chineseTitle: '出发去上学',
    summary: '用第一人称动词短句描述出门前整理背包、带伞和骑车的清晨。',
    coverImage: assetUrl('src/assets/images/story_school_morning_1797235008393.jpg'),
    sightWords: ['my', 'take', 'ride', 'check'],
    targetWordIds: ['backpack', 'umbrella', 'bicycle', 'compass'],
    pages: [
      {
        pageNumber: 1,
        english: 'I pack my yellow backpack.',
        chinese: '我收拾好黄色的双肩背包。',
        focusWordId: 'backpack',
      },
      {
        pageNumber: 2,
        english: 'I take my red umbrella.',
        chinese: '我带上红色的雨伞。',
        focusWordId: 'umbrella',
      },
      {
        pageNumber: 3,
        english: 'I ride my green bicycle.',
        chinese: '我骑上绿色的自行车。',
        focusWordId: 'bicycle',
      },
      {
        pageNumber: 4,
        english: 'I check my brass compass.',
        chinese: '我看一看黄铜指南针。',
        focusWordId: 'compass',
      },
    ],
    comprehensionQuestions: [
      {
        id: 'a_morning_q1',
        prompt: '故事里小朋友的双肩背包是什么颜色？',
        options: ['Yellow（黄色）', 'Red（红色）', 'Blue（蓝色）'],
        correctIndex: 0,
        explanation: '第 1 页提到 "my yellow backpack"，是黄色的背包。',
      },
      {
        id: 'a_morning_q2',
        prompt: '小朋友骑什么工具去探索和上学？',
        options: ['Skateboard（滑板）', 'Bicycle（自行车）', 'Surfboard（冲浪板）'],
        correctIndex: 1,
        explanation: '第 3 页句子是 "I ride my green bicycle."。',
      },
    ],
  },
  {
    id: 'raz_a_sky',
    level: 'A',
    title: 'Night Sky Wonders',
    chineseTitle: '奇妙的星空与彩虹',
    summary: '观察火箭升空、彗星划过以及望远镜里的夜空景象。',
    coverImage: assetUrl('src/assets/images/story_night_sky_1797235009740.jpg'),
    sightWords: ['up', 'fast', 'sees', 'today'],
    targetWordIds: ['rocket', 'comet', 'telescope', 'rainbow'],
    pages: [
      {
        pageNumber: 1,
        english: 'The red rocket goes up.',
        chinese: '红色火箭向上飞去。',
        focusWordId: 'rocket',
      },
      {
        pageNumber: 2,
        english: 'The bright comet flies fast.',
        chinese: '明亮的彗星飞得很快。',
        focusWordId: 'comet',
      },
      {
        pageNumber: 3,
        english: 'My telescope sees the moon.',
        chinese: '我的望远镜看到了月亮。',
        focusWordId: 'telescope',
      },
      {
        pageNumber: 4,
        english: 'A big rainbow shines today.',
        chinese: '今天天空挂起一道大彩虹。',
        focusWordId: 'rainbow',
      },
    ],
    comprehensionQuestions: [
      {
        id: 'a_sky_q1',
        prompt: '文章中用什么工具看到了月亮？',
        options: ['Microscope（显微镜）', 'Telescope（望远镜）', 'Lantern（灯笼）'],
        correctIndex: 1,
        explanation: '第 3 页写着 "My telescope sees the moon."。',
      },
      {
        id: 'a_sky_q2',
        prompt: '形容彗星飞行的句子里用了哪个词表示“快”？',
        options: ['fast', 'slow', 'red'],
        correctIndex: 0,
        explanation: '句子 "The bright comet flies fast." 中 fast 表示“很快”。',
      },
    ],
  },
  {
    id: 'raz_b_nature',
    level: 'B',
    title: 'Ocean and Mountain Tour',
    chineseTitle: '海洋与高山奇遇',
    summary: '学习用方位词（under, inside, from）描述海洋动物与自然奇观。',
    coverImage: assetUrl('src/assets/images/story_ocean_mountain_1797235484331.jpg'),
    sightWords: ['under', 'inside', 'from', 'quiet'],
    targetWordIds: ['octopus', 'elephant', 'glacier', 'volcano'],
    pages: [
      {
        pageNumber: 1,
        english: 'The clever octopus swims under blue waves.',
        chinese: '聪明的章鱼在蓝色海浪下面游泳。',
        focusWordId: 'octopus',
      },
      {
        pageNumber: 2,
        english: 'A baby elephant splashes cool river water.',
        chinese: '小象在河边泼起清凉的河水。',
        focusWordId: 'elephant',
      },
      {
        pageNumber: 3,
        english: 'Blue ice gleams inside the quiet glacier.',
        chinese: '幽蓝的冰在宁静的冰川内部闪闪发光。',
        focusWordId: 'glacier',
      },
      {
        pageNumber: 4,
        english: 'Warm smoke rises from the tall volcano.',
        chinese: '温暖的烟雾从高高的火山口升起。',
        focusWordId: 'volcano',
      },
    ],
    comprehensionQuestions: [
      {
        id: 'b_nature_q1',
        prompt: '第 1 页的章鱼在哪里游泳？',
        options: ['在高山上', '在蓝色海浪下面（under blue waves）', '在草地上'],
        correctIndex: 1,
        explanation: 'under blue waves 表示“在蓝色海浪下面”。',
      },
      {
        id: 'b_nature_q2',
        prompt: '哪一个自然景观里闪耀着幽蓝色的冰？',
        options: ['Glacier（冰川）', 'Volcano（火山）', 'Rainbow（彩虹）'],
        correctIndex: 0,
        explanation: '第 3 页描写了 "Blue ice gleams inside the quiet glacier."。',
      },
    ],
  },
  {
    id: 'raz_b_park',
    level: 'B',
    title: 'Music in the Park',
    chineseTitle: '公园音乐与球赛',
    summary: '在公园草地演奏乐器、打篮球，并一起赢得闪亮奖杯的故事。',
    coverImage: assetUrl('src/assets/images/theme_music_sports_1797232559488.jpg'),
    sightWords: ['plays', 'taps', 'bounce', 'wins'],
    targetWordIds: ['violin', 'xylophone', 'basketball', 'trophy'],
    pages: [
      {
        pageNumber: 1,
        english: 'Emma plays a soft song on her violin.',
        chinese: '艾玛用她的小提琴拉出一首轻柔的曲子。',
        focusWordId: 'violin',
      },
      {
        pageNumber: 2,
        english: 'Leo taps the colorful wooden xylophone bars.',
        chinese: '利奥敲响彩色木琴的木质音片。',
        focusWordId: 'xylophone',
      },
      {
        pageNumber: 3,
        english: 'We bounce the orange basketball on the court.',
        chinese: '我们在球场上拍打橘色的篮球。',
        focusWordId: 'basketball',
      },
      {
        pageNumber: 4,
        english: 'Our team wins the shiny golden trophy.',
        chinese: '我们团队赢得了闪闪发光的金色奖杯。',
        focusWordId: 'trophy',
      },
    ],
    comprehensionQuestions: [
      {
        id: 'b_park_q1',
        prompt: 'Emma 演奏了哪一种乐器？',
        options: ['Xylophone（木琴）', 'Violin（小提琴）', 'Piano（钢琴）'],
        correctIndex: 1,
        explanation: '第 1 页提到 "Emma plays a soft song on her violin."。',
      },
      {
        id: 'b_park_q2',
        prompt: '团队最后一起赢得了什么荣誉？',
        options: ['一顶帽子', '金色奖杯（golden trophy）', '一张车票'],
        correctIndex: 1,
        explanation: '第 4 页写着 "Our team wins the shiny golden trophy."。',
      },
    ],
  },
  {
    id: 'raz_c_science',
    level: 'C',
    title: 'Little Science Camp',
    chineseTitle: '小小科学露营夜',
    summary: '在露营夜晚提灯笼、用显微镜观察树叶、用望远镜寻找彗星。',
    coverImage: assetUrl('src/assets/images/story_science_camp_1797235010525.jpg'),
    sightWords: ['beside', 'tiny', 'toward', 'every'],
    targetWordIds: ['lantern', 'microscope', 'telescope', 'compass'],
    pages: [
      {
        pageNumber: 1,
        english: 'At dusk, Mia lights a warm paper lantern beside the tent.',
        chinese: '黄昏时，米娅在帐篷旁点亮了一盏温暖的纸灯笼。',
        focusWordId: 'lantern',
      },
      {
        pageNumber: 2,
        english: 'She places a tiny leaf under the science microscope.',
        chinese: '她把一片小树叶放到科学显微镜下面仔细观察。',
        focusWordId: 'microscope',
      },
      {
        pageNumber: 3,
        english: 'Then we aim the telescope toward a glowing comet.',
        chinese: '接着我们把望远镜对准天空里发光的彗星。',
        focusWordId: 'telescope',
      },
      {
        pageNumber: 4,
        english: 'With a trusty compass, young explorers learn something new every day.',
        chinese: '带着可靠的指南针，小小探险家每天都能学到新知识。',
        focusWordId: 'compass',
      },
    ],
    comprehensionQuestions: [
      {
        id: 'c_science_q1',
        prompt: 'Mia 用显微镜（microscope）观察了什么物体？',
        options: ['一片小树叶（a tiny leaf）', '一颗草莓', '一块冰块'],
        correctIndex: 0,
        explanation: '第 2 页句子是 "She places a tiny leaf under the science microscope."。',
      },
      {
        id: 'c_science_q2',
        prompt: '下面哪两样工具分别用来看“微小的叶子”和“遥远的彗星”？',
        options: [
          'Microscope 和 Telescope',
          'Lantern 和 Backpack',
          'Compass 和 Umbrella',
        ],
        correctIndex: 0,
        explanation: 'Microscope 用来放大微小物体，Telescope 用来观察遥远星空。',
      },
    ],
  },
  {
    id: 'raz_c_beach',
    level: 'C',
    title: 'Sunny Beach Bakery',
    chineseTitle: '阳光海滩与烘焙坊',
    summary: '享用牛角包与牛油果早餐后，带着冲浪板、滑板和西瓜度过快乐的一天。',
    coverImage: assetUrl('src/assets/images/story_beach_bakery_1797235010485.jpg'),
    sightWords: ['before', 'across', 'along', 'after'],
    targetWordIds: ['croissant', 'avocado', 'surfboard', 'skateboard'],
    pages: [
      {
        pageNumber: 1,
        english: 'Before surfing, we share a warm croissant and fresh avocado.',
        chinese: '下海冲浪前，我们一起分享温热的牛角包和新鲜牛油果。',
        focusWordId: 'croissant',
      },
      {
        pageNumber: 2,
        english: 'Then we carry our blue surfboard across the warm sand.',
        chinese: '接着我们抱着蓝色的冲浪板穿过温暖的沙滩。',
        focusWordId: 'surfboard',
      },
      {
        pageNumber: 3,
        english: 'Sam glides smoothly along the wooden path on his skateboard.',
        chinese: '山姆踩着滑板沿着木栈道顺滑地向前滑行。',
        focusWordId: 'skateboard',
      },
      {
        pageNumber: 4,
        english: 'After playing in the sun, sweet watermelon tastes wonderful!',
        chinese: '在阳光下尽情玩耍后，香甜的西瓜味道棒极了！',
        focusWordId: 'watermelon',
      },
    ],
    comprehensionQuestions: [
      {
        id: 'c_beach_q1',
        prompt: '冲浪之前，大家一起吃了哪两种食物？',
        options: [
          'Croissant 和 Avocado',
          'Pancake 和 Strawberry',
          'Pineapple 和 Watermelon',
        ],
        correctIndex: 0,
        explanation: '第 1 页写着 "we share a warm croissant and fresh avocado."。',
      },
      {
        id: 'c_beach_q2',
        prompt: 'Sam 在木栈道上使用了什么运动装备？',
        options: ['Bicycle（自行车）', 'Skateboard（滑板）', 'Surfboard（冲浪板）'],
        correctIndex: 1,
        explanation: '第 3 页提到 Sam 踩着 skateboard 在木栈道上滑行。',
      },
    ],
  },
];
