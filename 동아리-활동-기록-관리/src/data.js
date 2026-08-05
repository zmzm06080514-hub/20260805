export const CATEGORIES = ['정기회의', '스터디', '프로젝트', '행사', '기타'];

export const CATEGORY_COLORS = {
  '정기회의': {
    badge: 'bg-blue-50 text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
    bg: 'bg-blue-50/60',
    text: 'text-blue-800'
  },
  '스터디': {
    badge: 'bg-emerald-50 text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    bg: 'bg-emerald-50/60',
    text: 'text-emerald-800'
  },
  '프로젝트': {
    badge: 'bg-indigo-50 text-indigo-700',
    border: 'border-indigo-200',
    dot: 'bg-indigo-500',
    bg: 'bg-indigo-50/60',
    text: 'text-indigo-800'
  },
  '행사': {
    badge: 'bg-amber-50 text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
    bg: 'bg-amber-50/60',
    text: 'text-amber-800'
  },
  '기타': {
    badge: 'bg-slate-100 text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-500',
    bg: 'bg-slate-100/60',
    text: 'text-slate-800'
  }
};

export const INITIAL_ACTIVITIES = [
  {
    id: 'act-1',
    title: '8월 정기 기획 회의 및 신입 부원 환영회',
    category: '정기회의',
    date: '2026-08-01',
    place: '학생회관 301호',
    memberCount: 15,
    memo: '2026학년도 2학기 주요 연간 일정 수립 및 신입 부원 3명 소개 회의 진행.'
  },
  {
    id: 'act-2',
    title: '알고리즘 & React 19 코딩 스터디 1회차',
    category: '스터디',
    date: '2026-08-03',
    place: '중앙 도서관 2층 세미나실 B',
    memberCount: 8,
    memo: '투 포인터 알고리즘 풀이 발표 및 Vanilla JS + React 상태 관리 패턴 토론.'
  },
  {
    id: 'act-3',
    title: '동아리 메인 웹사이트 리뉴얼 프로젝트 Kick-off',
    category: '프로젝트',
    date: '2026-08-05',
    place: '공학관 402호 컴퓨터실',
    memberCount: 6,
    memo: 'Figma 와이어프레임 검토 및 Frontend/Backend API 명세서 작성.'
  },
  {
    id: 'act-4',
    title: '2026 여름 IT 학술 네트워킹 해커톤 참관',
    category: '행사',
    date: '2026-08-10',
    place: '교내 글로벌 컨벤션 홀',
    memberCount: 12,
    memo: '타 대학 컴퓨터 공학 동아리와의 교류회 참여 및 수료증 제출 완료.'
  }
];

export const CLUB_INFO = {
  name: 'SYMMETRY (시메트리)',
  category: '학술/IT 개발 분과',
  title: '컴퓨터 학술 & 동아리 활동 기록 관리 시스템',
  description: '웹/모바일 환경에서 동아리의 모든 주요 회의, 프로젝트, 스터디 및 행사 실적을 체계적으로 등록하고 visual 대시보드와 공식 보고서 PDF로 추출하는 종합 로컬 DB 관리 플랫폼입니다.',
  team: '개발기획팀',
  members: ['김동아', '이학술', '박코딩'],
  techStack: ['HTML5', 'Tailwind CSS v4', 'Vanilla JavaScript (ES6+)', 'IndexedDB Local DB', 'jspdf + html2canvas']
};
