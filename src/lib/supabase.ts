import { createBrowserClient } from "@supabase/ssr";

// 브라우저용 싱글톤 클라이언트 (클라이언트 컴포넌트에서 사용)
// 빌드 타임 프리렌더링 시 env 미설정 대응을 위해 fallback 값 사용
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder"
);

// DB 타입 정의
export interface Profile {
  id: string;
  name: string | null;
  nickname: string | null;
  bio: string | null;
  grade: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Roadmap {
  id: string;
  user_id: string;
  name: string;
  age: number | null;
  education: string;
  career: string;
  goal: string | null;
  concerns: string | null;
  grade_type: string | null;
  result: RoadmapItem[];
  created_at: string;
}

export interface RoadmapItem {
  period: string;
  title: string;
  items: string[];
  color: string;
  icon: string;
}
