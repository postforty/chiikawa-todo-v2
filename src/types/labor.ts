export type QuestCategory = "weeding" | "subjugation";

export type CharacterId = "chiikawa" | "hachiware" | "usagi";

export interface CharacterOption {
  id: CharacterId;
  name: string;
  imagePath: string;
  tagline: string;
}

export interface Quest {
  id: string;
  title: string;
  category: QuestCategory;
  reward: number;
  completed: boolean;
  createdAt: string;
}

export interface CharacterStatus {
  id: CharacterId;
  name: string;
  imagePath: string;
  rankCode: string;
  rankTitle: string;
  level: number;
  exp: number;
  nextRankExp: number;
  weedingCount: number;
  subjugationCount: number;
  speech: string;
}

export interface RewardItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  ownedCount: number;
  tag: string;
}

export interface LaborRepository {
  toggleQuest: (id: string) => Promise<void>;
  addQuest: (title: string, category: QuestCategory, reward: number) => Promise<void>;
  deleteQuest: (id: string) => Promise<void>;
  purchaseReward: (id: string) => Promise<boolean>;
  consumeReward: (id: string) => Promise<boolean>;
}
