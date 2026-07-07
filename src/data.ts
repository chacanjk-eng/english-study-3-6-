import { LessonData } from './types';

export const lessonsData: LessonData[] = [
  {
    id: 'lesson3',
    title: 'Lesson 3',
    englishTitle: 'Can I Take Pictures?',
    words: [
      { id: 'l3_w1', word: 'along', meaning: '~을 따라서', sentence: 'You can walk along the lake.', sentenceMeaning: '너는 호수를 따라서 걸을 수 있어.' },
      { id: 'l3_w2', word: 'animal', meaning: '동물', sentence: 'You can’t bring animals.', sentenceMeaning: '동물을 데려오면 안 돼.' },
      { id: 'l3_w3', word: 'borrow', meaning: '빌리다', sentence: 'Can I borrow a bike?', sentenceMeaning: '자전거를 빌려도 되나요?' },
      { id: 'l3_w4', word: 'bring', meaning: '가져오다, 데려오다', sentence: 'You can’t bring your dog.', sentenceMeaning: '개를 데려오면 안 됩니다.' },
      { id: 'l3_w5', word: 'energy', meaning: '에너지', sentence: 'You can make energy.', sentenceMeaning: '너는 에너지를 만들 수 있어.' },
      { id: 'l3_w6', word: 'grow', meaning: '자라다, 기르다', sentence: 'We grow vegetables here.', sentenceMeaning: '우리는 여기서 채소를 길러요.' },
      { id: 'l3_w7', word: 'just', meaning: '그저, 단지', sentence: 'Just watch the stars, please.', sentenceMeaning: '그저 별자리만 감상해 주세요.' },
      { id: 'l3_w8', word: 'lake', meaning: '호수', sentence: 'The lake is beautiful.', sentenceMeaning: '그 호수는 아름답다.' },
      { id: 'l3_w9', word: 'piano', meaning: '피아노', sentence: 'Can I play the piano?', sentenceMeaning: '피아노를 쳐 봐도 되나요?' },
      { id: 'l3_w10', word: 'problem', meaning: '문제 (No problem: 천만에요)', sentence: 'Thank you. - No problem.', sentenceMeaning: '고마워. - 천만에.' },
      { id: 'l3_w11', word: 'see', meaning: '보다', sentence: 'You can see many trees.', sentenceMeaning: '많은 나무들을 볼 수 있어.' },
      { id: 'l3_w12', word: 'star', meaning: '별, 별자리', sentence: 'Let’s watch the stars.', sentenceMeaning: '별을 보자.' },
      { id: 'l3_w13', word: 'vegetable', meaning: '채소, 야채', sentence: 'Eat your vegetables.', sentenceMeaning: '채소를 먹어라.' },
      { id: 'l3_w14', word: 'walk', meaning: '걷다', sentence: 'You can walk along the path.', sentenceMeaning: '너는 그 길을 따라 걸을 수 있어.' }
    ],
    phrases: [
      { id: 'l3_p1', phrase: 'ride a bike', meaning: '자전거 타기', sentence: 'Can I ride a bike here?', sentenceMeaning: '여기서 자전거를 타도 되나요?' },
      { id: 'l3_p2', phrase: 'borrow a pen', meaning: '펜 빌리기', sentence: 'Can I borrow a pen?', sentenceMeaning: '펜을 좀 빌릴 수 있을까요?' },
      { id: 'l3_p3', phrase: 'eat here', meaning: '여기서 먹기', sentence: 'Can I eat here?', sentenceMeaning: '여기서 음식을 먹어도 되나요?' },
      { id: 'l3_p4', phrase: 'sit here', meaning: '여기 앉기', sentence: 'Can I sit here?', sentenceMeaning: '여기 앉아도 되나요?' },
      { id: 'l3_p5', phrase: 'take pictures', meaning: '사진 찍기', sentence: 'Can I take pictures?', sentenceMeaning: '사진을 찍어도 되나요?' },
      { id: 'l3_p6', phrase: 'bring animals', meaning: '동물 데려오기', sentence: 'You can’t bring animals.', sentenceMeaning: '동물을 데려오면 안 됩니다.' }
    ],
    sentences: [
      { id: 'l3_s1', sentence: 'Can I take pictures?', meaning: '사진을 찍어도 되나요?', dialoguePartner: 'Yes, you can.', dialogueResponse: '네, 찍어도 됩니다.' },
      { id: 'l3_s2', sentence: 'Can I sit here?', meaning: '여기 앉아도 되나요?', dialoguePartner: 'Yes, you can.', dialogueResponse: '네, 앉아도 됩니다.' },
      { id: 'l3_s3', sentence: 'Can I eat here?', meaning: '여기서 음식을 먹어도 되나요?', dialoguePartner: 'No, you can’t. You can’t eat here.', dialogueResponse: '아니요, 먹으면 안 됩니다. 여기서 먹을 수 없습니다.' },
      { id: 'l3_s4', sentence: 'Can I borrow a bike?', meaning: '자전거를 빌려도 되나요?', dialoguePartner: 'Yes, you can. You can borrow a bike.', dialogueResponse: '네, 빌려도 됩니다. 자전거를 빌릴 수 있습니다.' },
      { id: 'l3_s5', sentence: 'You can’t bring animals to the park.', meaning: '공원에 동물을 데려오면 안 됩니다.' },
      { id: 'l3_s6', sentence: 'Thank you.', meaning: '감사합니다.', dialoguePartner: 'No problem.', dialogueResponse: '천만에요.' }
    ],
    quizzes: [
      {
        id: 'l3_q1',
        type: 'word',
        questionType: 'multiple-choice',
        question: '다음 단어 "borrow"의 알맞은 한국어 뜻을 고르세요.',
        options: ['빌리다', '기르다', '데려오다', '걷다'],
        answer: '빌리다',
        imagePlaceholder: '📂'
      },
      {
        id: 'l3_q2',
        type: 'phrase',
        questionType: 'multiple-choice',
        question: '"사진 찍기"에 해당하는 올바른 영어 어구를 고르세요.',
        options: ['ride a bike', 'take pictures', 'borrow a pen', 'eat here'],
        answer: 'take pictures',
        imagePlaceholder: '📷'
      },
      {
        id: 'l3_q3',
        type: 'sentence',
        questionType: 'listen-match',
        question: '원어민 소리를 듣고, 상대방이 거절하는 표현인 "No, you can’t."를 해야 하는 올바른 상황의 우리말 질문을 고르세요.',
        englishAudioText: 'Can I eat here?',
        options: [
          '여기 앉아도 되나요? (상황: 빈 의자)',
          '여기서 음식을 먹어도 되나요? (상황: 음식물 반입 금지 구역)',
          '펜을 빌려도 되나요? (상황: 여분의 펜이 있음)',
          '자전거를 타도 되나요? (상황: 자전거 전용 도로)'
        ],
        answer: '여기서 음식을 먹어도 되나요? (상황: 음식물 반입 금지 구역)',
        imagePlaceholder: '🚫'
      },
      {
        id: 'l3_q4',
        type: 'sentence',
        questionType: 'drag-order',
        question: '다음 단어들을 알맞게 배열하여 "여기 앉아도 되나요?"라는 문장을 완성하세요.',
        options: ['sit', 'I', 'here', 'Can', '?'],
        answer: ['Can', 'I', 'sit', 'here', '?'],
        imagePlaceholder: '🪑'
      },
      {
        id: 'l3_q5',
        type: 'phrase',
        questionType: 'multiple-choice',
        question: '"bring animals"의 뜻으로 알맞은 것은 무엇인가요?',
        options: ['동물을 데려오기', '채소를 기르기', '자전거 타기', '별자리 관찰하기'],
        answer: '동물을 데려오기',
        imagePlaceholder: '🐶'
      },
      {
        id: 'l3_q6',
        type: 'sentence',
        questionType: 'multiple-choice',
        question: '"Thank you."라고 감사 인사를 했을 때 상대방의 올바른 답변을 고르세요.',
        options: ['No problem.', 'No, you can\'t.', 'Just watch.', 'Yes, I am.'],
        answer: 'No problem.',
        imagePlaceholder: '🤝'
      },
      {
        id: 'l3_q7',
        type: 'sentence',
        questionType: 'drag-order',
        question: '"동물을 데려올 수 없습니다."라는 의미의 문장을 완성하세요.',
        options: ['bring', 'You', 'can\'t', 'animals', '.'],
        answer: ['You', 'can\'t', 'bring', 'animals', '.'],
        imagePlaceholder: '🐾'
      },
      {
        id: 'l3_q8',
        type: 'word',
        questionType: 'multiple-choice',
        question: '다음 문장의 빈칸에 알맞은 단어를 고르세요.\n"We ____ vegetables in the garden."',
        options: ['grow', 'walk', 'see', 'borrow'],
        answer: 'grow',
        imagePlaceholder: '🌱'
      },
      {
        id: 'l3_q9',
        type: 'sentence',
        questionType: 'listen-match',
        question: '음성을 듣고, 이어질 알맞은 응답을 고르세요.',
        englishAudioText: 'Can I borrow a pen?',
        options: [
          'Yes, you can. Here.',
          'No, I can\'t.',
          'No problem. Thank you.',
          'You can\'t bring animals.'
        ],
        answer: 'Yes, you can. Here.',
        imagePlaceholder: '✏️'
      },
      {
        id: 'l3_q10',
        type: 'word',
        questionType: 'multiple-choice',
        question: '단어 "along"의 한국어 뜻으로 올바른 것을 고르세요.',
        options: ['~을 따라서', '아름다운', '호수', '단지'],
        answer: '~을 따라서',
        imagePlaceholder: '🛣️'
      }
    ]
  },
  {
    id: 'lesson6',
    title: 'Lesson 6',
    englishTitle: 'What Will You Do This Summer?',
    words: [
      { id: 'l6_w1', word: 'banh mi', meaning: '반미 (베트남식 샌드위치)', sentence: 'My grandpa makes delicious banh mi.', sentenceMeaning: '할아버지는 맛있는 반미를 만드신다.' },
      { id: 'l6_w2', word: 'beach', meaning: '해변, 바닷가', sentence: 'I’ll go to the beach this summer.', sentenceMeaning: '나는 이번 여름에 바닷가에 갈 거야.' },
      { id: 'l6_w3', word: 'delicious', meaning: '맛있는', sentence: 'That sounds delicious!', sentenceMeaning: '그것 참 맛있겠다!' },
      { id: 'l6_w4', word: 'join', meaning: '참여하다, 가입하다', sentence: 'I’ll join a science camp.', sentenceMeaning: '나는 과학 캠프에 참여할 거야.' },
      { id: 'l6_w5', word: 'learn', meaning: '배우다', sentence: 'I’ll learn taekwondo.', sentenceMeaning: '나는 태권도를 배울 거야.' },
      { id: 'l6_w6', word: 'live', meaning: '살다', sentence: 'Does he live in Vietnam?', sentenceMeaning: '그분은 베트남에 사시나요?' },
      { id: 'l6_w7', word: 'project', meaning: '프로젝트, 활동', sentence: 'I can do many fun projects.', sentenceMeaning: '나는 많은 재미있는 프로젝트를 할 수 있어.' },
      { id: 'l6_w8', word: 'science', meaning: '과학', sentence: 'Do you like science?', sentenceMeaning: '너는 과학을 좋아하니?' },
      { id: 'l6_w9', word: 'sport', meaning: '스포츠, 운동', sentence: 'I like sports.', sentenceMeaning: '나는 운동을 좋아해.' },
      { id: 'l6_w10', word: 'summer', meaning: '여름', sentence: 'I love summer.', sentenceMeaning: '나는 여름을 사랑해.' },
      { id: 'l6_w11', word: 'visit', meaning: '방문하다', sentence: 'I’ll visit my grandpa.', sentenceMeaning: '나는 할아버지 댁을 방문할 거야.' }
    ],
    phrases: [
      { id: 'l6_p1', phrase: 'join a science camp', meaning: '과학 캠프 참여하기', sentence: 'I’ll join a science camp this summer.', sentenceMeaning: '나는 이번 여름에 과학 캠프에 참여할 거야.' },
      { id: 'l6_p2', phrase: 'visit my grandpa', meaning: '할아버지 댁 방문하기', sentence: 'I will visit my grandpa next week.', sentenceMeaning: '나는 다음 주에 할아버지 댁을 방문할 거야.' },
      { id: 'l6_p3', phrase: 'learn taekwondo', meaning: '태권도 배우기', sentence: 'Can I learn taekwondo with you?', sentenceMeaning: '나도 너랑 같이 태권도 배울 수 있니?' },
      { id: 'l6_p4', phrase: 'go to the beach', meaning: '해변에 가기', sentence: 'I’ll go to the beach in Yangyang.', sentenceMeaning: '나는 양양 해변에 갈 거야.' },
      { id: 'l6_p5', phrase: 'grow tomatoes', meaning: '토마토 기르기', sentence: 'I will grow tomatoes in the garden.', sentenceMeaning: '나는 마당에서 토마토를 기를 거야.' },
      { id: 'l6_p6', phrase: 'read many books', meaning: '책 많이 읽기', sentence: 'I’ll read many books during vacation.', sentenceMeaning: '방학 동안 책을 많이 읽을 거야.' }
    ],
    sentences: [
      { id: 'l6_s1', sentence: 'What will you do this summer?', meaning: '이번 여름에 무엇을 할 거니?', dialoguePartner: 'I’ll join a science camp.', dialogueResponse: '나는 과학 캠프에 참여할 거야.' },
      { id: 'l6_s2', sentence: 'What will you do this summer?', meaning: '이번 여름에 무엇을 할 거니?', dialoguePartner: 'I’ll visit my grandpa.', dialogueResponse: '나는 할아버지 댁을 방문할 거야.' },
      { id: 'l6_s3', sentence: 'I will grow tomatoes.', meaning: '나는 토마토를 기를 거야.', dialoguePartner: 'It will be fun.', dialogueResponse: '재미있을 거야.' },
      { id: 'l6_s4', sentence: 'I will join a basketball camp.', meaning: '나는 농구 캠프에 참여할 거야.', dialoguePartner: 'It will be fun.', dialogueResponse: '재미있을 거야.' },
      { id: 'l6_s5', sentence: 'Have a good time.', meaning: '즐거운 시간 보내.', dialoguePartner: 'Thanks. You, too.', dialogueResponse: '고마워. 너도.' }
    ],
    quizzes: [
      {
        id: 'l6_q1',
        type: 'word',
        questionType: 'multiple-choice',
        question: '다음 단어 "delicious"의 알맞은 한국어 뜻을 고르세요.',
        options: ['맛있는', '재미있는', '방문하다', '과학'],
        answer: '맛있는',
        imagePlaceholder: '😋'
      },
      {
        id: 'l6_q2',
        type: 'phrase',
        questionType: 'multiple-choice',
        question: '"태권도 배우기"에 해당하는 올바른 영어 어구를 고르세요.',
        options: ['learn taekwondo', 'go to the beach', 'visit my grandpa', 'grow tomatoes'],
        answer: 'learn taekwondo',
        imagePlaceholder: '🥋'
      },
      {
        id: 'l6_q3',
        type: 'sentence',
        questionType: 'listen-match',
        question: '원어민 음성을 듣고, 이번 여름 방학 계획으로 올바른 것을 고르세요.',
        englishAudioText: 'I will visit my grandpa.',
        options: [
          '해변에 갈 예정이다.',
          '책을 많이 읽을 예정이다.',
          '할아버지 댁을 방문할 예정이다.',
          '농구 캠프에 참여할 예정이다.'
        ],
        answer: '할아버지 댁을 방문할 예정이다.',
        imagePlaceholder: '👴'
      },
      {
        id: 'l6_q4',
        type: 'sentence',
        questionType: 'drag-order',
        question: '다음 단어들을 알맞게 배열하여 "이번 여름에 무엇을 할 거니?"라는 문장을 완성하세요.',
        options: ['What', 'you', 'will', 'this', 'do', 'summer', '?'],
        answer: ['What', 'will', 'you', 'do', 'this', 'summer', '?'],
        imagePlaceholder: '☀️'
      },
      {
        id: 'l6_q5',
        type: 'phrase',
        questionType: 'multiple-choice',
        question: '"join a science camp"의 뜻으로 알맞은 것은 무엇인가요?',
        options: ['과학 캠프에 참여하기', '책을 많이 읽기', '반미 샌드위치 만들기', '해변에서 수영하기'],
        answer: '과학 캠프에 참여하기',
        imagePlaceholder: '🧪'
      },
      {
        id: 'l6_q6',
        type: 'sentence',
        questionType: 'multiple-choice',
        question: '친구가 여행을 떠난다고 할 때 건넬 수 있는 다정한 인사를 고르세요.',
        options: ['Have a good time.', 'No, you can\'t.', 'It is night.', 'No problem.'],
        answer: 'Have a good time.',
        imagePlaceholder: '🎈'
      },
      {
        id: 'l6_q7',
        type: 'sentence',
        questionType: 'drag-order',
        question: '"나는 토마토를 기를 거야."라는 의미의 문장을 완성하세요.',
        options: ['grow', 'will', 'I', 'tomatoes', '.'],
        answer: ['I', 'will', 'grow', 'tomatoes', '.'],
        imagePlaceholder: '🍅'
      },
      {
        id: 'l6_q8',
        type: 'word',
        questionType: 'multiple-choice',
        question: '다음 문장의 빈칸에 알맞은 단어를 고르세요.\n"My uncle lives near the ______. I can swim there."',
        options: ['beach', 'science', 'delicious', 'project'],
        answer: 'beach',
        imagePlaceholder: '🏖️'
      },
      {
        id: 'l6_q9',
        type: 'sentence',
        questionType: 'listen-match',
        question: '음성을 듣고, 이어질 대답으로 가장 잘 어울리는 뜻의 문장을 고르세요.',
        englishAudioText: 'What will you do this summer?',
        options: [
          'I\'ll read many books.',
          'Yes, you can.',
          'No problem.',
          'Thank you.'
        ],
        answer: 'I\'ll read many books.',
        imagePlaceholder: '📚'
      },
      {
        id: 'l6_q10',
        type: 'word',
        questionType: 'multiple-choice',
        question: '베트남의 대표적인 음식인 "베트남식 샌드위치"를 뜻하는 단어를 고르세요.',
        options: ['banh mi', 'pizza', 'hamburger', 'taco'],
        answer: 'banh mi',
        imagePlaceholder: '🥖'
      }
    ]
  }
];
