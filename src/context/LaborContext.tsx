"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type {
  CharacterId,
  CharacterOption,
  CharacterStatus,
  LaborRepository,
  Quest,
  QuestCategory,
  RewardItem,
} from "@/types/labor";

export const CHARACTER_OPTIONS: CharacterOption[] = [
  {
    id: "chiikawa",
    name: "치이카와",
    imagePath: "/images/characters/chiikawa.png",
    tagline: "작고 귀엽지만 제초와 토벌에 진심인 노력파",
  },
  {
    id: "hachiware",
    name: "하치와레",
    imagePath: "/images/characters/hachiware.png",
    tagline: "긍정적인 에너지로 친구들을 챙기는 든든한 동료",
  },
  {
    id: "usagi",
    name: "우사기",
    imagePath: "/images/characters/usagi.png",
    tagline: "자유분방하지만 실력만큼은 확실한 3급 고수",
  },
];

interface LaborContextValue extends LaborRepository {
  quests: Quest[];
  coins: number;
  character: CharacterStatus;
  rewards: RewardItem[];
  userEmail: string | null;
  isAuthLoading: boolean;
  selectCharacter: (id: CharacterId) => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const INITIAL_REWARDS: RewardItem[] = [
  {
    id: "r-1",
    name: "따끈한 차루메라 라면",
    description: "밤샘 노동 뒤 하치와레와 나눠 먹는 특제 라면",
    cost: 200,
    ownedCount: 0,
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
    ownedCount: 0,
    tag: "학습",
  },
  {
    id: "r-4",
    name: "커다란 푸딩",
    description: "오늘 하루 수고한 나에게 주는 달콤한 보수",
    cost: 150,
    ownedCount: 0,
    tag: "간식",
  },
];

interface RankTier {
  minLevel: number;
  rankCode: string;
  rankTitle: string;
  speech: string;
}

const RANK_TIERS: RankTier[] = [
  {
    minLevel: 5,
    rankCode: "RANK-1",
    rankTitle: "제초 검정 1급 마스터",
    speech: "어엿한 프로 노동자! 어떤 의뢰든 자신 있게 해낼 수 있어!",
  },
  {
    minLevel: 4,
    rankCode: "RANK-2",
    rankTitle: "제초 검정 2급 정예",
    speech: "사스마타 다루는 솜씨가 제법 늘었어! 조금만 더 힘내자!",
  },
  {
    minLevel: 3,
    rankCode: "RANK-3",
    rankTitle: "제초 검정 3급 숙련자",
    speech: "이제 제초도 토벌도 거뜬해! 보수로 맛있는 거 사 먹어야지!",
  },
  {
    minLevel: 2,
    rankCode: "RANK-4",
    rankTitle: "제초 검정 4급 합격자",
    speech: "드디어 첫 승급을 해냈어! 다음 급수도 꼭 따낼 거야!",
  },
  {
    minLevel: 1,
    rankCode: "RANK-5",
    rankTitle: "제초 검정 5급 견습생",
    speech: "오늘도 제초랑 토벌 열심히 해서 꼭 합격할 거야! (으… 무섭지만 힘내자!)",
  },
];

function getRankTier(level: number): RankTier {
  return (
    RANK_TIERS.find((tier) => level >= tier.minLevel) ??
    RANK_TIERS[RANK_TIERS.length - 1]
  );
}

const LaborContext = createContext<LaborContextValue | null>(null);

export function LaborProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [coins, setCoins] = useState<number>(0);
  const [rewards, setRewards] = useState<RewardItem[]>(INITIAL_REWARDS);
  const [weedingCount, setWeedingCount] = useState<number>(0);
  const [subjugationCount, setSubjugationCount] = useState<number>(0);
  const [characterId, setCharacterId] = useState<CharacterId>("chiikawa");

  const resetLocalState = () => {
    setUserId(null);
    setUserEmail(null);
    setQuests([]);
    setCoins(0);
    setRewards(INITIAL_REWARDS);
    setWeedingCount(0);
    setSubjugationCount(0);
    setCharacterId("chiikawa");
  };

  useEffect(() => {
    let active = true;

    async function loadUserData(uid: string, email: string | null) {
      if (!active) return;
      setUserId(uid);
      setUserEmail(email);

      // 1. 프로필 조회 또는 생성
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", uid)
        .maybeSingle();

      if (profile && active) {
        setCoins(profile.coins);
        setCharacterId(profile.character_id as CharacterId);
        setWeedingCount(profile.weeding_count);
        setSubjugationCount(profile.subjugation_count);
      } else if (!profile) {
        await supabase.from("profiles").insert({ id: uid });
      }

      // 2. 퀘스트 목록 조회
      const { data: questRows } = await supabase
        .from("quests")
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: false });

      if (questRows && active) {
        setQuests(
          questRows.map((row) => ({
            id: row.id,
            title: row.title,
            category: row.category as QuestCategory,
            reward: row.reward,
            completed: row.completed,
            createdAt: row.created_at,
          }))
        );
      }

      // 3. 상점 아이템 및 보유 수량 조회
      const [{ data: rewardRows }, { data: userRewardRows }] = await Promise.all([
        supabase.from("rewards").select("*").order("id"),
        supabase.from("user_rewards").select("*").eq("user_id", uid),
      ]);

      if (rewardRows && active) {
        const ownedMap = new Map<string, number>(
          (userRewardRows ?? []).map((ur) => [ur.reward_id, ur.owned_count])
        );
        setRewards(
          rewardRows.map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description,
            cost: r.cost,
            tag: r.tag,
            ownedCount: ownedMap.get(r.id) ?? 0,
          }))
        );
      }
    }

    async function initAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        await loadUserData(session.user.id, session.user.email ?? null);
      }
      if (active) {
        setIsAuthLoading(false);
      }
    }

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      if (session?.user) {
        await loadUserData(session.user.id, session.user.email ?? null);
      } else {
        resetLocalState();
      }
      setIsAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const syncProfile = async (
    nextCoins: number,
    nextWeeding: number,
    nextSubjugation: number,
    nextCharacterId: CharacterId
  ) => {
    if (!userId) return;
    await supabase
      .from("profiles")
      .update({
        coins: nextCoins,
        weeding_count: nextWeeding,
        subjugation_count: nextSubjugation,
        character_id: nextCharacterId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);
  };

  const exp = weedingCount * 20 + subjugationCount * 50;
  const level = Math.floor(exp / 150) + 1;
  const tier = getRankTier(level);
  const selectedProfile =
    CHARACTER_OPTIONS.find((option) => option.id === characterId) ??
    CHARACTER_OPTIONS[0];

  const character: CharacterStatus = {
    id: selectedProfile.id,
    name: selectedProfile.name,
    imagePath: selectedProfile.imagePath,
    rankCode: tier.rankCode,
    rankTitle: tier.rankTitle,
    level,
    exp,
    nextRankExp: level * 150,
    weedingCount,
    subjugationCount,
    speech: tier.speech,
  };

  const selectCharacter = (id: CharacterId) => {
    setCharacterId(id);
    void syncProfile(coins, weedingCount, subjugationCount, id);
  };

  const toggleQuest = async (id: string) => {
    const target = quests.find((q) => q.id === id);
    if (!target) return;

    const nextCompleted = !target.completed;
    const delta = nextCompleted ? target.reward : -target.reward;
    const nextCoins = Math.max(0, coins + delta);
    const nextWeeding =
      target.category === "weeding"
        ? Math.max(0, weedingCount + (nextCompleted ? 1 : -1))
        : weedingCount;
    const nextSubjugation =
      target.category === "subjugation"
        ? Math.max(0, subjugationCount + (nextCompleted ? 1 : -1))
        : subjugationCount;

    setQuests((prev) =>
      prev.map((q) => (q.id === id ? { ...q, completed: nextCompleted } : q))
    );
    setCoins(nextCoins);
    setWeedingCount(nextWeeding);
    setSubjugationCount(nextSubjugation);

    if (userId) {
      await Promise.all([
        supabase
          .from("quests")
          .update({ completed: nextCompleted })
          .eq("id", id)
          .eq("user_id", userId),
        syncProfile(nextCoins, nextWeeding, nextSubjugation, characterId),
      ]);
    }
  };

  const addQuest = async (
    title: string,
    category: QuestCategory,
    reward: number
  ) => {
    const createdAt = new Date().toISOString().slice(0, 10);
    if (userId) {
      const { data } = await supabase
        .from("quests")
        .insert({
          user_id: userId,
          title,
          category,
          reward,
          completed: false,
          created_at: createdAt,
        })
        .select()
        .single();

      if (data) {
        const newQuest: Quest = {
          id: data.id,
          title: data.title,
          category: data.category as QuestCategory,
          reward: data.reward,
          completed: data.completed,
          createdAt: data.created_at,
        };
        setQuests((prev) => [newQuest, ...prev]);
        return;
      }
    }

    const fallbackQuest: Quest = {
      id: `q-${Date.now()}`,
      title,
      category,
      reward,
      completed: false,
      createdAt,
    };
    setQuests((prev) => [fallbackQuest, ...prev]);
  };

  const deleteQuest = async (id: string) => {
    const target = quests.find((q) => q.id === id);
    let nextCoins = coins;
    let nextWeeding = weedingCount;
    let nextSubjugation = subjugationCount;

    if (target?.completed) {
      nextCoins = Math.max(0, coins - target.reward);
      if (target.category === "weeding") {
        nextWeeding = Math.max(0, weedingCount - 1);
      } else {
        nextSubjugation = Math.max(0, subjugationCount - 1);
      }
      setCoins(nextCoins);
      setWeedingCount(nextWeeding);
      setSubjugationCount(nextSubjugation);
    }

    setQuests((prev) => prev.filter((q) => q.id !== id));

    if (userId) {
      await Promise.all([
        supabase.from("quests").delete().eq("id", id).eq("user_id", userId),
        syncProfile(nextCoins, nextWeeding, nextSubjugation, characterId),
      ]);
    }
  };

  const purchaseReward = async (id: string) => {
    const target = rewards.find((r) => r.id === id);
    if (!target || coins < target.cost) return false;

    const nextCoins = coins - target.cost;
    const nextOwned = target.ownedCount + 1;

    setCoins(nextCoins);
    setRewards((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ownedCount: nextOwned } : r))
    );

    if (userId) {
      await Promise.all([
        syncProfile(nextCoins, weedingCount, subjugationCount, characterId),
        supabase.from("user_rewards").upsert(
          {
            user_id: userId,
            reward_id: id,
            owned_count: nextOwned,
          },
          { onConflict: "user_id,reward_id" }
        ),
      ]);
    }

    return true;
  };

  const consumeReward = async (id: string) => {
    const target = rewards.find((r) => r.id === id);
    if (!target || target.ownedCount <= 0) return false;

    const nextOwned = Math.max(0, target.ownedCount - 1);
    setRewards((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ownedCount: nextOwned } : r))
    );

    if (userId) {
      await supabase.from("user_rewards").upsert(
        {
          user_id: userId,
          reward_id: id,
          owned_count: nextOwned,
        },
        { onConflict: "user_id,reward_id" }
      );
    }

    return true;
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    resetLocalState();
  };

  return (
    <LaborContext.Provider
      value={{
        quests,
        coins,
        character,
        rewards,
        userEmail,
        isAuthLoading,
        selectCharacter,
        signIn,
        signUp,
        signOut,
        toggleQuest,
        addQuest,
        deleteQuest,
        purchaseReward,
        consumeReward,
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
