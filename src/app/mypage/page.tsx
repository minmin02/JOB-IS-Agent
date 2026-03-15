"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { supabase, Roadmap } from "@/lib/supabase";

function validatePassword(pw: string): string | undefined {
  if (pw.length < 8) return "8자 이상이어야 합니다.";
  if (!/[A-Za-z]/.test(pw)) return "영문자를 포함해야 합니다.";
  if (!/[0-9]/.test(pw)) return "숫자를 포함해야 합니다.";
}

function getPasswordStrength(pw: string): { level: number; label: string; color: string } {
  if (!pw) return { level: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { level: 1, label: "매우 약함", color: "bg-red-400" };
  if (score <= 2) return { level: 2, label: "약함", color: "bg-orange-400" };
  if (score <= 3) return { level: 3, label: "보통", color: "bg-yellow-400" };
  if (score <= 4) return { level: 4, label: "강함", color: "bg-blue-400" };
  return { level: 5, label: "매우 강함", color: "bg-green-400" };
}

const gradeLabels: Record<string, string> = {
  high_school: "고등학교", college_1: "대학교 1학년", college_2: "대학교 2학년",
  college_3: "대학교 3학년", college_4: "대학교 4학년", graduate: "대학원",
};

export default function MyPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();

  // ── 프로필 폼 ────────────────────────────────────────────────
  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── 비밀번호 폼 ──────────────────────────────────────────────
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSaved, setPwSaved] = useState(false);
  const [pwServerError, setPwServerError] = useState<string | null>(null);

  // ── 저장된 로드맵 ────────────────────────────────────────────
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [roadmapsLoading, setRoadmapsLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const strength = getPasswordStrength(pw.next);

  // 로그인 필요
  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [authLoading, user, router]);

  // 프로필 데이터 → 폼 초기화
  useEffect(() => {
    if (profile) {
      setNickname(profile.nickname ?? "");
      setBio(profile.bio ?? "");
    }
  }, [profile]);

  // 저장된 로드맵 로드
  useEffect(() => {
    if (!user) return;
    setRoadmapsLoading(true);
    supabase
      .from("roadmaps")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setRoadmaps((data as Roadmap[]) ?? []);
        setRoadmapsLoading(false);
      });
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    setProfileSaving(true);
    setProfileError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ nickname, bio })
      .eq("id", user.id);
    setProfileSaving(false);
    if (error) {
      setProfileError("저장에 실패했습니다. 다시 시도해주세요.");
    } else {
      await refreshProfile();
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    }
  };

  const handlePasswordSave = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!pw.current) errors.current = "현재 비밀번호를 입력해주세요.";
    const nextError = validatePassword(pw.next);
    if (nextError) errors.next = nextError;
    if (pw.next !== pw.confirm) errors.confirm = "비밀번호가 일치하지 않습니다.";
    if (pw.current && pw.next && pw.current === pw.next) errors.next = "현재 비밀번호와 다른 비밀번호를 설정해주세요.";
    setPwErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setPwSaving(true);
    setPwServerError(null);

    // 현재 비밀번호 검증: 재로그인 시도
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user!.email!,
      password: pw.current,
    });
    if (signInError) {
      setPwSaving(false);
      setPwServerError("현재 비밀번호가 올바르지 않습니다.");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: pw.next });
    setPwSaving(false);
    if (error) {
      setPwServerError(error.message);
    } else {
      setPwSaved(true);
      setPw({ current: "", next: "", confirm: "" });
      setTimeout(() => setPwSaved(false), 3000);
    }
  };

  const handleDeleteRoadmap = async (id: string) => {
    await supabase.from("roadmaps").delete().eq("id", id);
    setRoadmaps((prev) => prev.filter((r) => r.id !== id));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <svg className="animate-spin w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  const displayName = profile?.nickname ?? user?.email?.split("@")[0] ?? "사용자";

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">마이페이지</h1>
          <p className="text-gray-500 mt-1">
            {user?.email} &middot;{" "}
            {profile?.grade ? (gradeLabels[profile.grade] ?? profile.grade) : "학년 미설정"}
          </p>
        </div>

        {/* ── 프로필 수정 ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            프로필 수정
          </h2>

          <form onSubmit={handleProfileSave} className="space-y-6">
            {/* 아바타 */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center overflow-hidden ring-4 ring-blue-50">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="프로필" className="w-full h-full object-cover" />
                  ) : profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="프로필" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-white">{displayName.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <button type="button" onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shadow-md hover:bg-blue-700 transition-colors">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </div>
              <p className="text-xs text-gray-400">JPG, PNG 파일 (미리보기만 제공, 실제 저장은 준비 중)</p>
            </div>

            {/* 닉네임 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">닉네임</label>
              <input type="text" required maxLength={20} value={nickname} onChange={(e) => setNickname(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
              <p className="mt-1 text-xs text-gray-400">{nickname.length}/20자</p>
            </div>

            {/* 한 줄 소개 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">한 줄 소개</label>
              <textarea rows={2} maxLength={100} placeholder="나를 소개하는 한 줄을 작성해보세요" value={bio} onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none" />
              <p className="mt-1 text-xs text-gray-400">{bio.length}/100자</p>
            </div>

            {profileError && <p className="text-sm text-red-500">{profileError}</p>}

            <div className="flex items-center gap-3">
              <button type="submit" disabled={profileSaving}
                className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 disabled:opacity-60 transition-colors text-sm flex items-center gap-2">
                {profileSaving ? <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>저장 중...</> : "저장하기"}
              </button>
              {profileSaved && (
                <span className="flex items-center gap-1.5 text-sm text-green-600">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  저장되었습니다!
                </span>
              )}
            </div>
          </form>
        </div>

        {/* ── 비밀번호 변경 ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            비밀번호 변경
          </h2>

          <form onSubmit={handlePasswordSave} className="space-y-4">
            {pwServerError && (
              <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                {pwServerError}
              </div>
            )}

            {(["current", "next", "confirm"] as const).map((field) => {
              const labels = { current: "현재 비밀번호", next: "새 비밀번호", confirm: "새 비밀번호 확인" };
              const placeholders = { current: "현재 비밀번호를 입력하세요", next: "8자 이상, 영문+숫자 조합", confirm: "새 비밀번호를 다시 입력하세요" };
              return (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{labels[field]}</label>
                  <div className="relative">
                    <input type={showPw[field] ? "text" : "password"} placeholder={placeholders[field]} value={pw[field]}
                      onChange={(e) => setPw({ ...pw, [field]: e.target.value })}
                      className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition pr-10 ${pwErrors[field] ? "border-red-400" : field === "confirm" && pw.confirm && pw.next === pw.confirm ? "border-green-400" : "border-gray-200"}`} />
                    <button type="button" onClick={() => setShowPw({ ...showPw, [field]: !showPw[field] })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={showPw[field] ? "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" : "M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"} />
                      </svg>
                    </button>
                  </div>
                  {field === "next" && pw.next && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1,2,3,4,5].map((i) => <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength.level ? strength.color : "bg-gray-100"}`} />)}
                      </div>
                      <p className="text-xs text-gray-500">보안 강도: <span className="font-medium">{strength.label}</span></p>
                    </div>
                  )}
                  {pwErrors[field] && <p className="mt-1 text-xs text-red-500">{pwErrors[field]}</p>}
                  {field === "confirm" && pw.confirm && pw.next === pw.confirm && !pwErrors.confirm && (
                    <p className="mt-1 text-xs text-green-600">비밀번호가 일치합니다.</p>
                  )}
                </div>
              );
            })}

            {/* 비밀번호 규칙 */}
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-xs font-medium text-gray-600 mb-2">비밀번호 규칙</p>
              <ul className="space-y-1">
                {[{ rule: "8자 이상", met: pw.next.length >= 8 }, { rule: "영문자 포함", met: /[A-Za-z]/.test(pw.next) }, { rule: "숫자 포함", met: /[0-9]/.test(pw.next) }].map(({ rule, met }) => (
                  <li key={rule} className={`flex items-center gap-1.5 text-xs ${met ? "text-green-600" : "text-gray-400"}`}>
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      {met ? <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /> : <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />}
                    </svg>
                    {rule}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center gap-3">
              <button type="submit" disabled={pwSaving}
                className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 disabled:opacity-60 transition-colors text-sm flex items-center gap-2">
                {pwSaving ? <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>변경 중...</> : "비밀번호 변경"}
              </button>
              {pwSaved && (
                <span className="flex items-center gap-1.5 text-sm text-green-600">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  변경되었습니다!
                </span>
              )}
            </div>
          </form>
        </div>

        {/* ── 저장된 로드맵 ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            저장된 로드맵
          </h2>

          {roadmapsLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
            </div>
          ) : roadmaps.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-400 text-sm mb-4">저장된 로드맵이 없습니다.</p>
              <a href="/roadmap" className="inline-block px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
                로드맵 만들러 가기
              </a>
            </div>
          ) : (
            <div className="space-y-3">
              {roadmaps.map((r) => (
                <div key={r.id} className="border border-gray-100 rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center text-sm font-bold">
                        {r.career.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-gray-900">{r.career}</span>
                          {r.grade_type && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${r.grade_type === "junior" ? "bg-blue-50 text-blue-700" : "bg-indigo-50 text-indigo-700"}`}>
                              {r.grade_type === "junior" ? "저학년" : "고학년"}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={(e) => { e.stopPropagation(); handleDeleteRoadmap(r.id); }}
                        className="p-1.5 text-gray-300 hover:text-red-400 transition-colors rounded-lg hover:bg-red-50">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                      <svg className={`w-4 h-4 text-gray-400 transition-transform ${expandedId === r.id ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* 확장 로드맵 내용 */}
                  {expandedId === r.id && (
                    <div className="px-5 pb-5 border-t border-gray-100 pt-4 bg-gray-50">
                      <div className="space-y-3">
                        {(r.result as import("@/lib/supabase").RoadmapItem[]).map((item, idx) => (
                          <div key={idx} className="bg-white rounded-xl border border-gray-100 p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-base">{item.icon}</span>
                              <span className="font-medium text-sm text-gray-900">{item.title}</span>
                              <span className="text-xs text-gray-400">{item.period}</span>
                            </div>
                            <ul className="space-y-1">
                              {item.items.map((action, i) => (
                                <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                                  <span className="text-blue-400 mt-0.5">•</span>{action}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
