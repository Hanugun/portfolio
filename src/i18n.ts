export const languages = { en: 'English', ko: '한국어' } as const;
export type Lang = keyof typeof languages;

// Path of the home page in each language (English is the default, at /)
export const homePath: Record<Lang, string> = { en: '/', ko: '/ko/' };

// Text follows the resumes: build_resume.py (English) and build_resume_ko.py (Korean)
export const strings = {
  en: {
    title: 'Leonid Tsoy | Backend Engineer',
    description:
      'Backend engineer in South Korea working in TypeScript/Node.js, Java/Spring Boot, PostgreSQL and AWS.',
    headline: 'Backend Engineer | TypeScript/Node.js, Java/Spring Boot, PostgreSQL, AWS',
    location: 'South Korea | F-4 visa, no sponsorship required',
    summary:
      'Backend engineer with five years of experience building applications in TypeScript/Node.js and Java/Spring Boot, from requirements through deployment. Developed Orta, a sales and inventory system used daily by two wholesale clothing shops.',
    status: 'Case studies of Orta, Curizm, Patron and Mindsight are on the way.',
  },
  ko: {
    title: 'Leonid Tsoy | 백엔드 엔지니어',
    description:
      'TypeScript/Node.js, Java/Spring Boot, PostgreSQL, AWS 기반의 대한민국 거주 백엔드 엔지니어입니다.',
    headline: '백엔드 엔지니어 | TypeScript/Node.js, Java/Spring Boot, PostgreSQL, AWS',
    location: '대한민국 | F-4 비자, 별도 비자 스폰서십 불필요',
    summary:
      'TypeScript/Node.js와 Java/Spring Boot로 요구사항 정의부터 배포까지 애플리케이션을 개발해 온 5년 차 백엔드 엔지니어입니다. 의류 도매 매장 두 곳에서 매일 사용하는 판매·재고 관리 시스템 Orta를 개발했습니다.',
    status: 'Orta, Curizm, Patron, Mindsight 프로젝트 사례를 준비하고 있습니다.',
  },
} satisfies Record<Lang, Record<string, string>>;

export const links = {
  linkedin: 'https://www.linkedin.com/in/leo-tsoy/',
};
