import React from 'react';
import { Award, Castle, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { formatDateTime, SimulatedTag } from '../components/common/StatusBadge';

export const AchievementsPage: React.FC = () => {
  const { achievements, kingdomXp, townHallLevel, upgradeTownHall } = useFlowBalance();

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const nextThXp = townHallLevel * 100;
  const progressPct = Math.min(100, Math.round((kingdomXp / nextThXp) * 100));

  return (
    <div className="space-y-5">
      {/* Progression & Town Hall Visual Tier Card */}
      <div className="kingdom-card p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#7D5128] bg-[#F5C542] text-[#2A1D12] shadow-game-sm">
              <Castle className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg font-bold text-[#2A1D12]">
                  Kingdom Progression &amp; Achievements
                </h1>
                <span className="rounded-full bg-[#4E331B] px-3 py-0.5 font-mono text-xs font-bold text-[#F5C542]">
                  TH Lv.{townHallLevel} / 5
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#634A32]">
                Achievements unlock strictly from real or clearly labelled simulated events — never
                from fabricated water savings. Town Hall upgrades change game presentation only.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="kingdom-inset px-4 py-2 text-center">
              <span className="block text-[10px] font-bold uppercase text-[#634A32]">
                Kingdom XP
              </span>
              <span className="font-mono text-lg font-bold text-[#125EAB]">{kingdomXp} XP</span>
            </div>
            {townHallLevel < 5 && (
              <button
                type="button"
                onClick={upgradeTownHall}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2.5 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
              >
                <Sparkles className="h-4 w-4" />
                Upgrade TH ({nextThXp} XP)
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-[11px] font-semibold text-[#634A32]">
            <span>
              Unlocked {unlockedCount} of {achievements.length} Achievements
            </span>
            <span className="font-mono">
              {townHallLevel >= 5 ? 'Max Visual Tier' : `${kingdomXp} / ${nextThXp} XP to TH ${townHallLevel + 1}`}
            </span>
          </div>
          <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full border border-[#7D5128] bg-[#EFE0BC]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#F5C542] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Achievement Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {achievements.map((ach) => (
          <div
            key={ach.id}
            className={`kingdom-card flex flex-col justify-between p-4 ${
              ach.unlocked ? 'border-[#166534] bg-[#FBF3DF]' : 'opacity-85'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 ${
                      ach.unlocked
                        ? 'border-[#166534] bg-[#DCFCE7] text-[#166534]'
                        : 'border-[#D9C08C] bg-[#EFE0BC] text-[#634A32]'
                    }`}
                  >
                    {ach.unlocked ? (
                      <Award className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-bold text-[#7D5128]">
                      {ach.category} • +{ach.xpReward} XP
                    </span>
                    <h2 className="font-display text-sm font-bold text-[#2A1D12]">{ach.title}</h2>
                  </div>
                </div>
                {ach.unlocked && ach.simulatedBasis && <SimulatedTag />}
              </div>

              <p className="mt-2.5 text-xs text-[#634A32]">{ach.description}</p>
            </div>

            <div className="mt-3 border-t border-[#D9C08C] pt-2.5 text-[11px]">
              {ach.unlocked ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#166534]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Unlocked {ach.unlockedAt ? formatDateTime(ach.unlockedAt) : ''}
                </span>
              ) : (
                <span className="font-medium text-[#634A32]">
                  Locked — Trigger or resolve the corresponding event to earn
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
