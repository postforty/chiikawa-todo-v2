"use client";

import React, { createContext, useContext, useState } from "react";
import type {
  CharacterStatus,
  LaborRepository,
  Quest,
  QuestCategory,
  RewardItem,
} from "@/types/labor";

interface LaborContextValue extends LaborRepository {
  quests: Quest[];
  coins: number;
  character: CharacterStatus;
  rewards: RewardItem[];
}

const INITIAL_QUESTS: Quest[] = [
  {
    id: "q-1",
    title: "새벽 풀뽑기 30분 (제초 검정 대비)",
    category: "weeding",
    reward: 120,
    completed: false,
    createdAt: "2026-12-12",
  },
  {
    id: "q-2",
    title: "대형 갑옷씨 의뢰 토벌 — 프로젝트 문서 정리",
    category: "subjugation",
    reward: 350,
    completed: false,
    createdAt: "2026-12-12",
  },
  {
    id: "q-3",
    title: "작업실 책상 주변 잡초(메모지) 정리",
    category: "weeding",
    reward: 80,
    completed: true,
    createdAt: "2026-12-12",
  },
];

const INITIAL_REWARDS: RewardItem[] = [
  {
    id: "r-1",
    name: "따끈한 차루메라 라면",
    description: "밤샘 노동 뒤 하치와레와 나눠 먹는 특제 라면",
    cost: 200,
    ownedCount: 1,
    tag: "간식",
  },
  {
    id: "r-2",
    name: "사스마타 무기 손질 키트",
    description: "토벌 성공률을 높여주는 반짝반짝 손질 세트",
    cost: 450,
    ownedCount: 0,
    tag: "장비",
  },
  {
    id: "r-3",
    name: "제초 검정 5급 참고서",
    description: "승급 시험 합격을 위한 알짜배기 요약집",
    cost: 300,
    ownedCount: 1,
    tag: "학습",
  },
  {
    id: "r-4",
    name: "커다란 푸딩",
    description: "오늘 하루 수고한 나에게 주는 달콤한 보수",
    cost: 150,
    ownedCount: 2,
    tag: "간식",
  },
];

const LaborContext = createContext<LaborContextValue | null>(null);

export function LaborProvider({ children }: { children: React.ReactNode }) {
  const [quests, setQuests] = useState<Quest[]>(INITIAL_QUESTS);
  const [coins, setCoins] = useState<number>(640);
  const [rewards, setRewards] = useState<RewardItem[]>(INITIAL_REWARDS);
  const [weedingCount, setWeedingCount] = useState<number>(14);
  const [subjugationCount, setSubjugationCount] = useState<number>(5);

  const exp = weedingCount * 20 + subjugationCount * 50;
  const level = Math.floor(exp / 150) + 1;

  const character: CharacterStatus = {
    name: "치이카와",
    rankCode: "RANK-5",
    rankTitle: "제초 검정 5급 견습생",
    level,
    exp,
    nextRankExp: level * 150,
    weedingCount,
    subjugationCount,
    speech:
      "오늘도 제초랑 토벌 열심히 해서 꼭 합격할 거야! (으… 무섭지만 힘내자!)",
  };

  const toggleQuest = async (id: string) => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;
        const nextCompleted = !q.completed;
        const delta = nextCompleted ? q.reward : -q.reward;
        setCoins((c) => Math.max(0, c + delta));
        if (q.category === "weeding") {
          setWeedingCount((n) => Math.max(0, n + (nextCompleted ? 1 : -1)));
        } else {
          setSubjugationCount((n) => Math.max(0, n + (nextCompleted ? 1 : -1)));
        }
        return { ...q, completed: nextCompleted };
      })
    );
  };

  const addQuest = async (
    title: string,
    category: QuestCategory,
    reward: number
  ) => {
    const newQuest: Quest = {
      id: `q-${Date.now()}`,
      title,
      category,
      reward,
      completed: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setQuests((prev) => [newQuest, ...prev]);
  };

  const deleteQuest = async (id: string) => {
    setQuests((prev) => prev.filter((q) => q.id !== id));
  };

  const purchaseReward = async (id: string) => {
    const target = rewards.find((r) => r.id === id);
    if (!target || coins < target.cost) return false;
    setCoins((c) => c - target.cost);
    setRewards((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ownedCount: r.ownedCount + 1 } : r))
    );
    return true;
  };

  return (
    <LaborContext.Provider
      value={{
        quests,
        coins,
        character,
        rewards,
        toggleQuest,
        addQuest,
        deleteQuest,
        purchaseReward,
      }}
    >
      {children}
    </LaborContext.Provider>
  );
}

export function useLabor() {
  const ctx = useContext(LaborContext);
  if (!ctx) {
    throw new Error("useLabor must be used within LaborProvider");
  }
  return ctx;
}
