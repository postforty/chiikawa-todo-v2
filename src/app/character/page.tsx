"use client";

import React from "react";
import { Award, MessageCircleHeart, Sprout, Swords } from "lucide-react";
import { CHARACTER_OPTIONS, useLabor } from "@/context/LaborContext";

export default function CharacterStatusPage() {
  const { character, selectCharacter } = useLabor();
  const progressPct = Math.min(
    100,
    Math.round((character.exp / character.nextRankExp) * 100)
  );

  return (
    <div className="space-y-6">
      <header>
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-xs font-semibold border border-cocoa-ink">
          CHARACTER &amp; PROMOTION
        </span>
        <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight mt-2">
          캐릭터 상태 &amp; 승급
        </h2>
        <p className="text-sm text-on-surface-variant mt-1">
          제초와 토벌 경험치를 쌓아 다음 급수로 승급하세요.
        </p>
      </header>

      {/* Profile & Speech Bubble */}
      <section className="p-6 rounded-2xl bg-surface-bright ink-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-surface-variant border-2 border-cocoa-ink flex items-center justify-center overflow-hidden p-1.5 shrink-0">
              <img
                src={character.imagePath}
                alt={character.name}
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xl font-bold">{character.name}</h3>
                <span className="px-2 py-0.5 rounded-md bg-primary text-on-primary font-mono text-xs font-bold border border-cocoa-ink">
                  LV.{character.level}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-secondary-container text-on-secondary-container font-mono text-xs font-bold border border-cocoa-ink">
                  {character.rankCode}
                </span>
              </div>
              <p className="text-sm text-on-surface-variant mt-0.5">
                {character.rankTitle}
              </p>
            </div>
          </div>

          {progressPct >= 80 && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-tertiary-container text-on-tertiary-container border-2 border-cocoa-ink text-xs font-bold self-start sm:self-auto">
              <Award className="w-4 h-4" />
              <span>승급 시험 응시 가능</span>
            </div>
          )}
        </div>

        {/* Speech Bubble */}
        <div className="p-4 rounded-xl bg-surface-variant border-2 border-cocoa-ink flex items-start gap-3">
          <MessageCircleHeart className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <p className="text-sm font-medium leading-relaxed">
            {character.speech}
          </p>
        </div>

        {/* EXP Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>승급 경험치</span>
            <span className="font-mono">
              {character.exp} / {character.nextRankExp} EXP ({progressPct}%)
            </span>
          </div>
          <div className="w-full h-4 rounded-full bg-surface-container border-2 border-cocoa-ink overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Character Selection */}
      <section className="p-6 rounded-2xl bg-surface-bright ink-card space-y-4">
        <div>
          <h3 className="text-base font-bold">파트너 캐릭터 선택</h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            함께 제초와 토벌에 나설 캐릭터를 선택하세요.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {CHARACTER_OPTIONS.map((option) => {
            const isSelected = character.id === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => selectCharacter(option.id)}
                className={`p-3.5 rounded-xl border-2 border-cocoa-ink text-left transition-all flex sm:flex-col items-center sm:items-stretch gap-3 ${
                  isSelected
                    ? "bg-secondary-container text-on-secondary-container shadow-[3px_3px_0px_0px_var(--color-cocoa-ink)]"
                    : "bg-surface-variant hover:bg-surface-container"
                }`}
              >
                <div className="w-16 h-16 sm:w-full sm:h-24 rounded-lg bg-surface-bright border border-cocoa-ink/40 flex items-center justify-center overflow-hidden p-1.5 shrink-0">
                  <img
                    src={option.imagePath}
                    alt={option.name}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{option.name}</span>
                    {isSelected && (
                      <span className="px-1.5 py-0.5 rounded bg-primary text-on-primary text-[10px] font-bold">
                        선택됨
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1 line-clamp-2">
                    {option.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Labor Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-weeding-container text-on-weeding-container ink-card flex items-center justify-between">
          <div>
            <div className="text-xs font-bold opacity-80">누적 제초 횟수</div>
            <div className="font-mono text-3xl font-bold mt-1">
              {character.weedingCount}회
            </div>
          </div>
          <Sprout className="w-10 h-10 opacity-80" />
        </div>

        <div className="p-5 rounded-2xl bg-subjugation-container text-on-subjugation-container ink-card flex items-center justify-between">
          <div>
            <div className="text-xs font-bold opacity-80">누적 토벌 횟수</div>
            <div className="font-mono text-3xl font-bold mt-1">
              {character.subjugationCount}회
            </div>
          </div>
          <Swords className="w-10 h-10 opacity-80" />
        </div>
      </section>
    </div>
  );
}
