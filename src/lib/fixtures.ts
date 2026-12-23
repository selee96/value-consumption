import { seoulDate } from './format'
import {
  EVALUATION_DELAY_MS,
  type Again,
  type Category,
  type Consumption,
  type Kind,
} from './types'

/**
 * SAMPLE DATA. The only stubbed data in the app. Milestone 2 in PLAN.md
 * replaces `buildSampleRecords` with per-user records from Netlify Database.
 */

const DAY = 24 * 60 * 60 * 1000

type SampleEvaluation = [
  value: number,
  satisfaction: number,
  again: Again,
  comment: string,
]
type Sample = [
  daysAgo: number,
  title: string,
  amount: number,
  category: Category | null,
  kind: Kind | null,
  note: string,
  evaluation?: SampleEvaluation,
]

const SAMPLES: Sample[] = [
  // Still inside the 48 hours
  [0.2, '퇴근길 편의점 맥주와 안주', 13_800, '식사', '습관', ''],
  [
    1.1,
    '필름 두 롤 현상·스캔',
    24_000,
    '문화·여가',
    '계획',
    '가을에 찍고 서랍에 넣어 둔 필름.',
  ],
  [
    1.6,
    '겨울 니트',
    79_000,
    '쇼핑·패션',
    '충동',
    '매장에서 입어 보고 바로 결제했다. 비슷한 색이 집에 있긴 하다.',
  ],

  // Ready to evaluate
  [
    2.3,
    '동료와 먹은 평일 점심 초밥',
    28_000,
    '식사',
    '함께',
    '프로젝트가 끝난 날이라 조금 좋은 곳으로 갔다.',
  ],
  [
    3.1,
    '핸드크림 세트',
    36_500,
    '쇼핑·패션',
    '충동',
    '오늘까지만 할인이라는 말에.',
  ],
  [
    5.4,
    '요가 10회권',
    180_000,
    '건강',
    '계획',
    '허리가 자주 뻐근해서 3주 고민하고 등록했다.',
  ],

  // Evaluated
  [
    8,
    '지은이와 카페에서 두 시간',
    5_000,
    '카페·간식',
    '함께',
    '',
    [
      8_000,
      9,
      'yes',
      '친구와 좋은 대화를 나누며 즐거운 시간을 보냈다. 단순한 커피값 이상의 가치가 있었다.',
    ],
  ],
  [
    11,
    '출근길 테이크아웃 라테',
    5_000,
    '카페·간식',
    '습관',
    '',
    [
      1_000,
      2,
      'no',
      '별다른 필요 없이 습관적으로 구매했다. 집에서 커피를 준비했어도 충분했을 것 같다.',
    ],
  ],
  [
    15,
    '엄마 생신 저녁 식사',
    142_000,
    '식사',
    '함께',
    '',
    [
      260_000,
      10,
      'yes',
      '사진을 스무 장쯤 찍었다. 다음 생신에도 같은 자리로 예약하고 싶다.',
    ],
  ],
  [
    19,
    '새벽에 주문한 무드등',
    42_900,
    '생활',
    '충동',
    '',
    [
      9_000,
      3,
      'no',
      '켜 본 날이 이틀뿐이다. 잠이 안 올 때 쇼핑 앱을 여는 습관이 문제였다.',
    ],
  ],
  [
    27,
    '기계식 키보드',
    168_000,
    '생활',
    '계획',
    '두 달 동안 비교하고 골랐다.',
    [
      210_000,
      9,
      'yes',
      '하루 여덟 시간 손이 닿는 물건이라 만족이 매일 돌아온다.',
    ],
  ],
  [
    33,
    '심야 배달 떡볶이',
    23_500,
    '식사',
    '습관',
    '',
    [7_000, 3, 'no', '반은 남겼다. 배가 고팠다기보다 피곤했던 날이었다.'],
  ],
  [
    39,
    '국립현대미술관 전시와 도록',
    37_000,
    '문화·여가',
    '계획',
    '',
    [
      61_000,
      9,
      'yes',
      '도록을 아직도 펼쳐 본다. 혼자 보낸 오후가 오래 남았다.',
    ],
  ],
  [
    46,
    '한정판 운동화',
    189_000,
    '쇼핑·패션',
    '충동',
    '',
    [
      80_000,
      4,
      'no',
      '아까워서 못 신고 있다. 갖고 싶었던 건 신발보다 당첨된 기분이었던 듯.',
    ],
  ],
  [
    58,
    '속초 당일치기 기차표',
    58_600,
    '여행',
    '함께',
    '',
    [
      132_000,
      10,
      'yes',
      '바다를 본 시간은 세 시간이었지만 한 달을 버티게 해 줬다.',
    ],
  ],
  [
    64,
    '겨울 이불 세탁',
    32_000,
    '생활',
    '필요',
    '',
    [38_000, 7, 'yes', '직접 할 수 없는 일이라 돈을 쓴 보람이 있다.'],
  ],
  [
    71,
    '회사 앞 편의점 간식',
    8_900,
    '카페·간식',
    '습관',
    '',
    [
      2_500,
      3,
      'no',
      '오후 네 시마다 내려간다. 바람을 쐬고 싶었던 것뿐일 수도.',
    ],
  ],
  [
    83,
    '온라인 글쓰기 수업 4주',
    120_000,
    '배움',
    '계획',
    '',
    [
      195_000,
      9,
      'yes',
      '매주 한 편씩 쓴 글이 남았다. 마감이 있다는 게 좋았다.',
    ],
  ],
  [
    92,
    '구독만 하고 안 본 OTT 3개월',
    40_500,
    '문화·여가',
    '습관',
    '',
    [6_000, 2, 'no', '세 달 동안 영화 한 편. 해지했다.'],
  ],
  [
    101,
    '치과 스케일링과 검진',
    47_300,
    '건강',
    '필요',
    '',
    [70_000, 8, 'yes', '미루던 일을 끝낸 개운함까지 포함한 값.'],
  ],
  [
    112,
    '친구 집들이 선물 와인잔',
    54_000,
    '선물',
    '함께',
    '',
    [76_000, 9, 'yes', '갈 때마다 그 잔에 따라 준다.'],
  ],
  [
    124,
    '여름 끝물 세일 원피스',
    69_000,
    '쇼핑·패션',
    '충동',
    '',
    [
      22_000,
      4,
      'depends',
      '싸서 샀지, 필요해서 산 건 아니었다. 입을 계절도 거의 지났다.',
    ],
  ],
  [
    131,
    '중고 자전거',
    210_000,
    '생활',
    '계획',
    '',
    [320_000, 9, 'yes', '주말 아침의 모양이 바뀌었다.'],
  ],
  [
    146,
    '제주 게스트하우스 2박',
    156_000,
    '여행',
    '계획',
    '',
    [185_000, 8, 'depends', '숙소는 평범했지만 저녁마다 나눈 이야기가 좋았다.'],
  ],
  [
    152,
    '공항 면세점 립밤 세트',
    45_000,
    '쇼핑·패션',
    '충동',
    '',
    [15_000, 3, 'no', '세 개 중 두 개는 뜯지도 않았다.'],
  ],
]

export function buildSampleRecords(now: number): Consumption[] {
  return SAMPLES.map(
    ([daysAgo, title, amount, category, kind, note, evaluation], index) => {
      const createdAt = Math.round(now - daysAgo * DAY)
      return {
        id: `sample-${index + 1}`,
        title,
        amount,
        spentOn: seoulDate(createdAt),
        category,
        kind,
        note,
        photoUrl: null,
        createdAt,
        evaluation: evaluation
          ? {
              value: evaluation[0],
              satisfaction: evaluation[1],
              again: evaluation[2],
              comment: evaluation[3],
              evaluatedAt: createdAt + EVALUATION_DELAY_MS + 5 * 60 * 60 * 1000,
            }
          : null,
      }
    },
  )
}
