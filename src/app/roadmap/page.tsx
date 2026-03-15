"use client";

import { useState } from "react";

type EducationLevel = "high_school" | "college_1_2" | "college_3_4" | "graduate" | "other";
type GradeType = "junior" | "senior" | null;

interface FormData {
  name: string;
  age: string;
  education: EducationLevel | "";
  career: string;
  goal: string;
  concerns: string;
}

interface RoadmapItem {
  period: string;
  title: string;
  items: string[];
  color: string;
  icon: string;
}

function getGradeType(education: EducationLevel | ""): GradeType {
  if (education === "college_1_2") return "junior";
  if (education === "college_3_4" || education === "graduate") return "senior";
  return null;
}

function generateRoadmap(formData: FormData): RoadmapItem[] {
  const gradeType = getGradeType(formData.education);
  const career = formData.career;

  if (gradeType === "junior") {
    return [
      {
        period: "1~3개월",
        title: "자기 탐색 & 기초 역량",
        icon: "🔍",
        color: "blue",
        items: [
          `${career} 분야 직무 리서치 및 JD(직무기술서) 분석`,
          "MBTI, 강점 검사(CliftonStrengths) 등 자기 이해",
          "관련 전공 기초 과목 우수 이수 계획 수립",
          "독서 및 유튜브로 산업 트렌드 파악",
        ],
      },
      {
        period: "3~6개월",
        title: "대외활동 & 네트워킹",
        icon: "🤝",
        color: "indigo",
        items: [
          `${career} 관련 학회·동아리 가입 및 활동`,
          "교내 멘토링·진로 프로그램 참여",
          "LinkedIn 프로필 생성 및 관련 종사자 팔로우",
          "관심 기업·직군 세미나·채용설명회 참석",
        ],
      },
      {
        period: "6~12개월",
        title: "실무 역량 & 전공 심화",
        icon: "📚",
        color: "cyan",
        items: [
          `${career}에 필요한 핵심 툴/기술 학습 시작 (예: 코딩, 분석 툴)`,
          "교내외 프로젝트·공모전 참여로 포트폴리오 씨앗 심기",
          "방학 중 단기 인턴십 또는 아르바이트 경험",
          "관련 분야 기초 자격증 취득 검토",
        ],
      },
      {
        period: "1년 이후",
        title: "방향 설정 & 심화 준비",
        icon: "🎯",
        color: "violet",
        items: [
          "경험을 바탕으로 세부 직무 방향 구체화",
          "전문 역량 강화를 위한 심화 학습 시작",
          "고학년 대비 인턴십 지원 전략 수립",
          "멘토 관계 구축 및 커리어 로드맵 리뷰",
        ],
      },
    ];
  }

  if (gradeType === "senior") {
    return [
      {
        period: "1~2개월",
        title: "직무 타겟팅 & 스펙 점검",
        icon: "🎯",
        color: "blue",
        items: [
          `${career} 분야 목표 기업·직무 리스트 20곳 작성`,
          "현재 스펙(학점, 어학, 자격증, 경험) 갭 분석",
          "채용 공고 기반 필수/우대 요건 정리",
          "취업 로드맵 타임라인 역산 계획 수립",
        ],
      },
      {
        period: "2~4개월",
        title: "인턴십 & 현장 경험",
        icon: "💼",
        color: "indigo",
        items: [
          `${career} 관련 인턴십 집중 지원 (수시·공채 모두 확인)`,
          "직무 관련 자격증 취득 (방학 기간 집중 준비)",
          "현직자 커피챗으로 실무 인사이트 획득",
          "인턴 경험을 토대로 지원 직무 최종 확정",
        ],
      },
      {
        period: "4~6개월",
        title: "포트폴리오 & 자소서 완성",
        icon: "📋",
        color: "cyan",
        items: [
          "대표 프로젝트 3~5개 선정 및 포트폴리오 정리",
          "STAR 기법으로 경험 스토리 구조화",
          "목표 기업별 맞춤 자기소개서 초안 작성",
          "스터디 그룹 운영으로 서류·면접 상호 피드백",
        ],
      },
      {
        period: "6개월 이후",
        title: "본격 취업 활동",
        icon: "🚀",
        color: "violet",
        items: [
          "공채·수시 일정 캘린더 관리 및 집중 지원",
          "인적성·코딩테스트 모의고사 주 3회 이상 풀이",
          "면접 예상 질문 100개 답변 준비 및 모의면접",
          "합격 후 입사 전 직무 심화 학습으로 온보딩 준비",
        ],
      },
    ];
  }

  // High school or other
  return [
    {
      period: "단기 (1~3개월)",
      title: "진로 탐색",
      icon: "🔍",
      color: "blue",
      items: [
        `${career} 분야 직업 정보 수집 및 탐색`,
        "관심 분야 책, 유튜브, 강연 등 자료 수집",
        "진로 적성 검사 실시 (워크넷, 커리어넷 활용)",
        "해당 분야 관련 학과 정보 조사",
      ],
    },
    {
      period: "중기 (3~12개월)",
      title: "역량 개발",
      icon: "📚",
      color: "indigo",
      items: [
        "관련 분야 기초 학습 시작",
        "관련 동아리·활동 참여",
        "관련 대학·진로 탐방 프로그램 신청",
        "목표 설정 및 학업 계획 수립",
      ],
    },
  ];
}

const colorMap: Record<string, { bg: string; border: string; badge: string; dot: string }> = {
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    badge: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
  },
  indigo: {
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    badge: "bg-indigo-100 text-indigo-700",
    dot: "bg-indigo-500",
  },
  cyan: {
    bg: "bg-cyan-50",
    border: "border-cyan-200",
    badge: "bg-cyan-100 text-cyan-700",
    dot: "bg-cyan-500",
  },
  violet: {
    bg: "bg-violet-50",
    border: "border-violet-200",
    badge: "bg-violet-100 text-violet-700",
    dot: "bg-violet-500",
  },
};

export default function RoadmapPage() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    age: "",
    education: "",
    career: "",
    goal: "",
    concerns: "",
  });
  const [roadmap, setRoadmap] = useState<RoadmapItem[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const gradeType = getGradeType(formData.education);
  const gradeLabel =
    gradeType === "junior"
      ? "저학년 (1~2학년) 맞춤 로드맵"
      : gradeType === "senior"
        ? "고학년 (3~4학년/대학원) 맞춤 로드맵"
        : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate AI processing delay
    await new Promise((res) => setTimeout(res, 1500));
    setRoadmap(generateRoadmap(formData));
    setIsLoading(false);
    setTimeout(() => {
      document.getElementById("roadmap-result")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleReset = () => {
    setRoadmap(null);
    setFormData({ name: "", age: "", education: "", career: "", goal: "", concerns: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">진로 로드맵 생성</h1>
          <p className="text-blue-100 text-lg">나의 정보를 입력하면 AI가 맞춤 진로 로드맵을 만들어 드립니다</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Form */}
        {!roadmap && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 text-blue-700 rounded-lg flex items-center justify-center text-sm font-bold">1</span>
              기본 정보 입력
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name & Age */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    이름 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="홍길동"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    나이 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={15}
                    max={60}
                    placeholder="22"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              {/* Education */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  최종 학력 / 현재 학년 <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.education}
                  onChange={(e) => setFormData({ ...formData, education: e.target.value as EducationLevel })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white"
                >
                  <option value="">선택해주세요</option>
                  <option value="high_school">고등학교 재학/졸업</option>
                  <option value="college_1_2">대학교 1~2학년 (저학년)</option>
                  <option value="college_3_4">대학교 3~4학년 (고학년)</option>
                  <option value="graduate">대학원 재학/졸업</option>
                  <option value="other">기타</option>
                </select>

                {/* Grade type badge */}
                {gradeLabel && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                        gradeType === "junior"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-indigo-50 text-indigo-700"
                      }`}
                    >
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      {gradeLabel}이 생성됩니다
                    </span>
                  </div>
                )}
              </div>

              {/* Career */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  희망 진로 / 직무 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 데이터 분석가, 마케터, 백엔드 개발자, 교사..."
                  value={formData.career}
                  onChange={(e) => setFormData({ ...formData, career: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>

              <hr className="border-gray-100" />

              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span className="w-8 h-8 bg-blue-100 text-blue-700 rounded-lg flex items-center justify-center text-sm font-bold">2</span>
                목표 및 고민 작성
              </h2>

              {/* Goal */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  나의 목표와 비전 <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="5년 후 어떤 모습이 되고 싶은지, 이 직무를 선택한 이유 등을 자유롭게 작성해주세요."
                  value={formData.goal}
                  onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                />
              </div>

              {/* Concerns */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  현재 고민 및 어려움
                </label>
                <textarea
                  rows={3}
                  placeholder="현재 진로에 대해 어떤 고민이 있는지, 부족하다고 느끼는 부분이 무엇인지 작성해주세요."
                  value={formData.concerns}
                  onChange={(e) => setFormData({ ...formData, concerns: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-lg"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    AI가 로드맵을 생성하는 중...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    나의 로드맵 생성하기
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Roadmap Result */}
        {roadmap && (
          <div id="roadmap-result">
            {/* Result header */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">🎉</span>
                    <h2 className="text-xl font-bold text-gray-900">
                      {formData.name}님의 맞춤 로드맵
                    </h2>
                  </div>
                  <p className="text-sm text-gray-500">
                    희망 직무: <span className="font-medium text-blue-700">{formData.career}</span>
                    {gradeLabel && (
                      <> &middot; <span className="font-medium">{gradeLabel}</span></>
                    )}
                  </p>
                </div>
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  다시 만들기
                </button>
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-4">
              {roadmap.map((item, idx) => {
                const colors = colorMap[item.color] || colorMap.blue;
                return (
                  <div key={idx} className="flex gap-4">
                    {/* Timeline line */}
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-xl ${colors.dot} text-white flex items-center justify-center text-lg flex-shrink-0 shadow-sm`}>
                        {item.icon}
                      </div>
                      {idx < roadmap.length - 1 && (
                        <div className="w-0.5 flex-1 bg-gray-200 mt-2 mb-2" />
                      )}
                    </div>

                    {/* Card */}
                    <div className={`flex-1 ${colors.bg} ${colors.border} border rounded-2xl p-5 mb-4`}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${colors.badge}`}>
                          {item.period}
                        </span>
                        <h3 className="font-bold text-gray-900">{item.title}</h3>
                      </div>
                      <ul className="space-y-2">
                        {item.items.map((action, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                            <svg className={`w-4 h-4 mt-0.5 flex-shrink-0 ${colors.dot.replace("bg-", "text-")}`} fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom CTA */}
            <div className="mt-6 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white text-center">
              <p className="font-semibold text-lg mb-2">로드맵을 저장하고 싶으신가요?</p>
              <p className="text-blue-100 text-sm mb-4">회원가입 후 나만의 로드맵을 마이페이지에서 언제든 확인하세요.</p>
              <a
                href="/signup"
                className="inline-block px-6 py-2.5 bg-white text-blue-700 font-bold rounded-lg hover:bg-blue-50 transition-colors text-sm"
              >
                회원가입하고 저장하기
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
