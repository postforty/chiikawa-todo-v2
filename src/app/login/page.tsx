"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LogIn, UserPlus, Sparkles } from "lucide-react";
import { useLabor } from "@/context/LaborContext";

export default function LoginPage() {
  const router = useRouter();
  const { userEmail, isAuthLoading, signIn, signUp } = useLabor();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && userEmail) {
      router.replace("/");
    }
  }, [isAuthLoading, userEmail, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg("이메일과 비밀번호를 모두 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    if (mode === "login") {
      const { error } = await signIn(email.trim(), password);
      setSubmitting(false);
      if (error) {
        setErrorMsg(error);
        return;
      }
      router.replace("/");
      return;
    }

    const { error } = await signUp(email.trim(), password);
    setSubmitting(false);
    if (error) {
      setErrorMsg(error);
      return;
    }
    setInfoMsg("회원가입이 완료되었습니다. 바로 로그인하거나 이메일 인증을 확인해 주세요.");
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="ink-card bg-surface-low rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center border-2 border-cocoa-ink">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold leading-tight">
              {mode === "login" ? "노동자 로그인" : "신규 노동자 등록"}
            </h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              이메일과 비밀번호로 Kusa Labor에 접속하세요
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-surface-container border-2 border-cocoa-ink">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
              mode === "login"
                ? "bg-primary text-on-primary"
                : "text-foreground hover:bg-surface-variant"
            }`}
          >
            로그인
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
              mode === "signup"
                ? "bg-primary text-on-primary"
                : "text-foreground hover:bg-surface-variant"
            }`}
          >
            회원가입
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs font-semibold text-on-surface-variant">
              이메일
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chiikawa@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border-2 border-cocoa-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-xs font-semibold text-on-surface-variant">
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="6자 이상 입력"
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border-2 border-cocoa-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-medium border-2 border-cocoa-ink">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3 rounded-xl bg-secondary-container text-on-secondary-container text-xs font-medium border-2 border-cocoa-ink">
              {infoMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary font-semibold text-sm ink-button flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {mode === "login" ? (
              <>
                <LogIn className="w-4 h-4" />
                <span>{submitting ? "로그인 중..." : "로그인"}</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>{submitting ? "가입 중..." : "회원가입"}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
