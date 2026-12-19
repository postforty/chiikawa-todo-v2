"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Coins,
  LogIn,
  LogOut,
  ShoppingBag,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useLabor } from "@/context/LaborContext";

const NAV_ITEMS = [
  { href: "/", label: "노동 일지", icon: ClipboardList },
  { href: "/character", label: "캐릭터 상태", icon: UserCheck },
  { href: "/shop", label: "보수 상점", icon: ShoppingBag },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { coins, character, userEmail, isAuthLoading, signOut } = useLabor();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-surface-low border-r-2 border-cocoa-ink p-5 justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-surface-variant border-2 border-cocoa-ink flex items-center justify-center overflow-hidden p-0.5 shrink-0">
              <img
                src={character.imagePath}
                alt={character.name}
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight leading-none">
                Kusa Labor
              </h1>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {character.rankCode} · {character.name}
              </p>
            </div>
          </div>

          <nav className="space-y-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${active
                      ? "bg-primary text-on-primary ink-button"
                      : "hover:bg-surface-container text-foreground"
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-secondary-container text-on-secondary-container ink-card">
            <div className="text-xs font-semibold opacity-80">보유 보수</div>
            <div className="mt-1 flex items-center gap-1.5 font-mono text-xl font-bold">
              <Coins className="w-5 h-5" />
              <span>{coins.toLocaleString()}</span>
              <span className="text-xs font-sans">원</span>
            </div>
          </div>

          {!isAuthLoading && (
            userEmail ? (
              <div className="p-3 rounded-xl bg-surface-container border-2 border-cocoa-ink space-y-2">
                <p className="text-xs text-on-surface-variant truncate" title={userEmail}>
                  {userEmail}
                </p>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-background hover:bg-surface-variant border-2 border-cocoa-ink text-xs font-semibold transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold ink-button"
              >
                <LogIn className="w-4 h-4" />
                <span>로그인</span>
              </Link>
            )
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col pb-20 md:pb-8">
        {/* Mobile Top Header */}
        <header className="md:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-surface-low/95 backdrop-blur border-b-2 border-cocoa-ink">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-surface-variant border-2 border-cocoa-ink flex items-center justify-center overflow-hidden p-0.5">
              <img
                src={character.imagePath}
                alt={character.name}
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
            <span className="font-display font-bold text-base">Kusa Labor</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container border-2 border-cocoa-ink font-mono text-xs font-bold">
              <Coins className="w-3.5 h-3.5" />
              <span>{coins.toLocaleString()}</span>
            </div>
            {!isAuthLoading && (
              userEmail ? (
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label="로그아웃"
                  className="p-1.5 rounded-full bg-surface-container border-2 border-cocoa-ink text-foreground hover:bg-surface-variant"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              ) : (
                <Link
                  href="/login"
                  aria-label="로그인"
                  className="p-1.5 rounded-full bg-primary text-on-primary border-2 border-cocoa-ink"
                >
                  <LogIn className="w-3.5 h-3.5" />
                </Link>
              )
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-surface-low border-t-2 border-cocoa-ink flex items-center justify-around py-2 px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl text-xs font-semibold ${active
                  ? "bg-primary text-on-primary border-2 border-cocoa-ink"
                  : "text-on-surface-variant"
                }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
