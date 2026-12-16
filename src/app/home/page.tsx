'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { loadAppData, getStorageError, recordRelapse } from '@/lib/storage'
import {
  calculateSmokeFreeSeconds,
  formatSmokeFreeTime,
  calculateMoneySaved,
  calculateCigarettesAvoided,
  formatCurrency,
  nextSavingsMilestone,
} from '@/lib/stats'
import { getBestStreakDays } from '@/lib/storage'
import type { UserProfile, RelapseLog, CravingLog } from '@/types'
import SOSButton from '@/components/SOSButton'
import BottomNav from '@/components/BottomNav'
import RelapseModal from '@/components/RelapseModal'
import { Clock, DollarSign, CigaretteOff, BookOpen, Trophy, ShieldCheck } from 'lucide-react'
import { savingsMilestones } from '@/data/milestones'
import Link from 'next/link'

export default function HomePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [smokeFreeTime, setSmokeFreeTime] = useState({ days: 0, hours: 0, minutes: 0, secs: 0, label: '' })
  const [moneySaved, setMoneySaved] = useState(0)
  const [cigarettesAvoided, setCigarettesAvoided] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [cravingLogs, setCravingLogs] = useState<CravingLog[]>([])
  const [showRelapseModal, setShowRelapseModal] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [greeting, setGreeting] = useState('')

  const refreshStats = useCallback(() => {
    const data = loadAppData()
    if (!data.profile) return
    const p = data.profile
    setProfile(p)
    const secs = calculateSmokeFreeSeconds(p.lastSmoked)
    setSmokeFreeTime(formatSmokeFreeTime(secs))
    setMoneySaved(calculateMoneySaved(p, secs))
    setCigarettesAvoided(calculateCigarettesAvoided(p, secs))
    setBestStreak(getBestStreakDays())
    setCravingLogs(data.cravingLogs)
  }, [])

  useEffect(() => {
    const data = loadAppData()
    if (!data.settings.hasCompletedOnboarding || !data.profile) {
      router.replace('/onboarding')
      return
    }
    refreshStats()

    // Live counter
    const interval = setInterval(refreshStats, 1000)
    return () => clearInterval(interval)
  }, [router, refreshStats])

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Bom dia')
    else if (hour < 18) setGreeting('Boa tarde')
    else setGreeting('Boa noite')
  }, [])

  function handleRelapse(formData: {
    whatHappened: string
    mood: string
    where: string
    wasAutomatic: boolean
    whatCouldHelp: string
  }): boolean {
    if (!profile) return false
    setSaveError(null)
    const nowIso = new Date().toISOString()
    const currentSecs = calculateSmokeFreeSeconds(profile.lastSmoked)
    const currentDays = Math.floor(currentSecs / 86400)
    const currentHours = Math.floor((currentSecs % 86400) / 3600)

    const log: RelapseLog = {
      id: 'relapse-' + Date.now(),
      timestamp: nowIso,
      previousStreakDays: currentDays,
      previousStreakHours: currentHours,
      ...formData,
    }

    let mappedTrigger = 'outro'
    if (formData.where === 'trabalho') mappedTrigger = 'trabalho'
    else if (formData.where === 'social') mappedTrigger = 'social'
    else if (formData.where === 'bar') mappedTrigger = 'alcool'
    else if (formData.where === 'carro') mappedTrigger = 'dirigindo'

    const diaryEntry: CravingLog = {
      id: 'craving-relapse-' + Date.now(),
      timestamp: nowIso,
      trigger: mappedTrigger,
      intensity: 5,
      resisted: false,
      mood: formData.mood,
      notes: formData.whatHappened + (formData.whatCouldHelp ? '\n\nO que pode ajudar na próxima vez: ' + formData.whatCouldHelp : ''),
    }

    if (!recordRelapse(log, diaryEntry)) {
      setSaveError(getStorageError() || 'Não foi possível salvar a recaída. Seus dados não foram confirmados como salvos.')
      return false
    }

    setShowRelapseModal(false)
    refreshStats()
    return true
  }

  if (!profile) return null

  const resisted = cravingLogs.filter(l => l.resisted).length
  const next = nextSavingsMilestone(moneySaved, savingsMilestones)

  return (
    <div className="bg-[#07111A] min-h-dvh pb-safe">
      {/* Tela inicial cabe inteira no celular: nada importante abaixo da barra */}
      <div className="tela-inicio max-w-md mx-auto w-full px-4 pt-4 flex flex-col gap-3">

        <div className="flex items-center justify-between">
          <div>
            <p className="text-[#A7B4C2] text-sm leading-tight">{greeting}{profile.name ? `, ${profile.name}` : ''}</p>
            <h1 className="text-xl font-bold gradient-text leading-tight">Respira.</h1>
          </div>
          {bestStreak > 0 && (
            <p className="flex items-center gap-1.5 rounded-full border border-[#FBBF24]/30 bg-[#FBBF24]/10 px-3 py-1.5 text-sm text-[#FBBF24]">
              <Trophy size={14} aria-hidden="true" /> Melhor: {bestStreak} {bestStreak === 1 ? 'dia' : 'dias'}
            </p>
          )}
        </div>

        {/* ── TEMPO SEM FUMAR ── */}
        <section aria-label="Tempo sem fumar" className="glass-card px-4 py-3 flex flex-col items-center border-[rgba(56,189,248,0.25)]">
          <p className="flex items-center gap-2 text-[#A7B4C2] text-xs font-medium uppercase tracking-widest">
            <Clock size={13} className="text-[#38BDF8]" aria-hidden="true" /> Tempo sem fumar
          </p>
          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
            {smokeFreeTime.days > 0 && (
              <p className="text-center"><span className="text-4xl font-black gradient-text">{smokeFreeTime.days}</span><span className="block text-[#A7B4C2] text-xs">{smokeFreeTime.days === 1 ? 'dia' : 'dias'}</span></p>
            )}
            <p className="text-center"><span className={`font-black gradient-text ${smokeFreeTime.days > 0 ? 'text-2xl' : 'text-4xl'}`}>{String(smokeFreeTime.hours).padStart(2, '0')}</span><span className="block text-[#A7B4C2] text-xs">horas</span></p>
            <span className="text-[#38BDF8] text-xl" aria-hidden="true">:</span>
            <p className="text-center"><span className={`font-black gradient-text ${smokeFreeTime.days > 0 ? 'text-2xl' : 'text-4xl'}`}>{String(smokeFreeTime.minutes).padStart(2, '0')}</span><span className="block text-[#A7B4C2] text-xs">min</span></p>
            <span className="text-[#38BDF8] text-xl" aria-hidden="true">:</span>
            <p className="text-center"><span className={`font-black text-[#F8FAFC]/60 ${smokeFreeTime.days > 0 ? 'text-xl' : 'text-3xl'}`}>{String(smokeFreeTime.secs).padStart(2, '0')}</span><span className="block text-[#A7B4C2] text-xs">seg</span></p>
          </div>
          {profile.quitReason && <p className="text-[#A7B4C2] text-xs italic mt-0.5">Motivo: {profile.quitReason}</p>}
        </section>

        {/* ── NÚMEROS ── */}
        <div className="flex gap-2">
          <div className="glass-card shrink-0 px-2.5 py-2.5">
            <p className="flex items-center gap-1 text-[#A7B4C2] text-xs"><DollarSign size={12} aria-hidden="true" />Economia</p>
            <p className="text-base font-bold text-[#34D399] tabular-nums leading-snug whitespace-nowrap">{formatCurrency(moneySaved)}</p>
          </div>
          <div className="glass-card flex-1 min-w-0 px-2.5 py-2.5">
            <p className="flex items-center gap-1 text-[#A7B4C2] text-xs"><CigaretteOff size={12} aria-hidden="true" />Evitados</p>
            <p className="text-base font-bold text-[#F8FAFC] tabular-nums leading-snug">{cigarettesAvoided} <span className="text-xs font-normal text-[#A7B4C2]">cig.</span></p>
          </div>
          <div className="glass-card flex-1 min-w-0 px-2.5 py-2.5">
            <p className="flex items-center gap-1 text-[#A7B4C2] text-xs"><ShieldCheck size={12} aria-hidden="true" />Vencidas</p>
            <p className="text-base font-bold text-[#F8FAFC] tabular-nums leading-snug">{resisted} <span className="text-xs font-normal text-[#A7B4C2]">{resisted === 1 ? 'vontade' : 'vontades'}</span></p>
          </div>
        </div>

        {/* ── PRÓXIMA CONQUISTA ── */}
        {next && (
          <div className="glass-card px-3 py-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <p className="text-[#A7B4C2]">Próxima meta: <b className="text-[#F8FAFC]">{formatCurrency(next.amount)}</b> {next.emoji}</p>
              <p className="text-[#A7B4C2] tabular-nums whitespace-nowrap">faltam {formatCurrency(next.missing)}</p>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-[#162230]" role="progressbar" aria-label="Próxima conquista" aria-valuenow={Math.round(next.pct)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-2 rounded-full bg-gradient-to-r from-[#38BDF8] to-[#34D399]" style={{ width: `${next.pct}%` }} />
            </div>
          </div>
        )}

        {/* ── SOS: ocupa o espaço que sobrar ── */}
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2">
          <SOSButton size="fit" />
          <p className="text-[#A7B4C2] text-sm">Bateu vontade? Toca aqui.</p>
        </div>

        {/* ── AÇÕES RÁPIDAS ── */}
        <div className="grid grid-cols-2 gap-2">
          <button id="btn-report-relapse" onClick={() => { setSaveError(null); setShowRelapseModal(true) }} className="min-h-11 px-3 rounded-xl bg-[#0F1B24] border border-[rgba(251,113,133,0.2)] text-[#FB7185] text-sm font-medium text-left flex items-center gap-2 active:bg-[#1a1520]">
            🌿 Fumei agora
          </button>
          <Link href="/triggers" id="btn-log-trigger" className="min-h-11 px-3 rounded-xl bg-[#0F1B24] border border-[rgba(56,189,248,0.15)] text-[#F8FAFC] text-sm font-medium flex items-center gap-2 active:bg-[#162230]">
            <BookOpen size={15} className="text-[#38BDF8]" aria-hidden="true" /> Registrar gatilho
          </Link>
        </div>
      </div>

      {/* Relapse modal overlay */}
      {showRelapseModal && profile && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-[#0F1B24] rounded-3xl w-full max-w-md p-6 border border-[rgba(56,189,248,0.15)] max-h-[85vh] overflow-y-auto">
            {saveError && <p role="alert" className="mb-4 rounded-xl border border-[#FB7185]/30 bg-[#FB7185]/10 p-3 text-sm text-[#FDA4AF]">{saveError}</p>}
            <RelapseModal
              currentStreakDays={smokeFreeTime.days}
              currentStreakHours={smokeFreeTime.hours}
              onConfirm={handleRelapse}
              onCancel={() => setShowRelapseModal(false)}
            />
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  )
}
