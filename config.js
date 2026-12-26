/* 페이지에 들어가는 내용은 이 파일만 고치면 됨
   - 글자는 따옴표('') 안에서만 바꾸기
   - 줄 끝 쉼표(,)는 지우지 않기
   - 가격은 쉼표 없이 숫자만 (30000) */
var CONFIG = {
  artist: 'KDZ',                 // 캐릭터 아래 이름표
  title: '김다즌의 얼레벌레 PV 커미션',
  lead: '보기 이쁜 PV를 마음을 담아 만듭니다!',
  character: 'character.png',    // index.html과 같은 폴더에 둔 캐릭터 이미지. 비우면 안 나옴

  // 예약 현황. open:false면 취소선으로 표시
  slots: [
    { label: '12월', state: '마감', open: false },
    { label: '1월', state: '2자리 남음', open: true }
  ],

  // 작업 순서. who는 'client'(의뢰자, 회색 칸) 또는 'me'(작업자, 분홍 칸)
  steps: [
    { who: 'client', label: '문의하기',        desc: '일러스트와 원하는 느낌을 보내주시면 됩니다' },
    { who: 'client', label: '입금하고 예약',   desc: '견적을 확인하고 입금하면 예약 완료!' },
    { who: 'me',     label: 'PV 제작',         desc: '곡에 맞춰 열심히 만듭니다' },
    { who: 'client', label: '완성본 확인',     desc: '받아보고 3일 안에 답장 부탁드립니다' },
    { who: 'me',     label: '수정하고 마무리', desc: '2회까지 무료로 수정해드립니다' }
  ],
  stepsNote: '분홍 칸은 제가, 회색 칸은 의뢰자분이 하는 일입니다!',
  periodTitle: '타입별 작업 기간',   // 기간은 아래 types의 period에서 바꾸기

  // 샘플. 영상을 넣는 방법은 두 가지
  // 1) 유튜브: youtube에 영상 주소의 v= 뒤 ID만 넣기
  // 2) 파일: samples 폴더에 영상과 표지 그림을 넣고 video, cover에 경로 적기 (영상은 100MB 미만)
  // 둘 다 비어 있는 샘플은 페이지에 안 보임
  samples: [
    { title: '나 아이돌 선언', desc: 'A타입', video: 'samples/idol.mp4', cover: 'samples/idol.jpg' },
    { title: '샘플 곡 제목 2', desc: '자막타입', youtube: '' },
    { title: '샘플 곡 제목 3', desc: 'A타입, 듀엣', youtube: '' },
    { title: '샘플 곡 제목 4', desc: 'B타입', youtube: '' }
  ],

  // 타입과 가격: 아트머그 커버곡 PV 127곳의 중앙값 근처로 잡은 값 (2026-12-24 조사)
  // period는 기본 작업 기간, rush는 그 타입의 빠른 마감 (add는 추가금)
  // 빠른 마감을 안 받는 타입은 rush: [] 로 비우면 됨
  types: [
    {
      name: '자막타입',
      desc: '일러스트 1장에 가사 자막을 넣고 가볍게 움직여드리는 타입입니다',
      price: 30000,
      period: '7일',
      rush: [
        { name: '3일 이내', add: 20000 }
      ]
    },
    {
      name: 'A타입',
      desc: '카메라 무빙과 색 보정에 자막 효과, 파티클을 더하는 타입입니다',
      price: 70000,
      period: '10일',
      rush: [
        { name: '4일 이내', add: 30000 }
      ]
    },
    {
      name: 'B타입',
      desc: '장면을 나눠서 타이포그래피와 모션그래픽까지 넣는 타입입니다',
      price: 150000,
      period: '25일',
      rush: [
        { name: '14일 이내', add: 40000 },
        { name: '7일 이내',  add: 70000 }
      ]
    }
  ],
  priceNote: '솔로, 4분 이내, 수정 2회 기준입니다. 추가 수정은 1회에 5,000원입니다.',

  // 추가금
  personAdd: 10000,      // 인원 1명 추가
  baseSeconds: 240,      // 기본 곡 길이 (초)
  per30s: 5000,          // 기본 길이를 넘으면 30초마다
  options: [
    { name: '썸네일',                  price: 10000 },
    { name: '쇼츠용 세로 버전',        price: 10000 },
    { name: '자막 언어 추가',          price: 8000 },
    { name: '배경 제작',               price: 10000 },
    { name: '캐릭터 움직임 (Live2D)',  price: 30000 },
    { name: '포트폴리오 비공개',       price: 20000 }
  ],
  bizRate: 2             // 오리지널곡(상업용) 배수
};
