'use client'

import { useEffect, useRef, useState } from 'react'
import { Smartphone } from 'lucide-react'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// O navegador pode avisar antes de a tela montar: o ouvinte fica fora do componente.
let invite: InstallPromptEvent | null = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    invite = event as InstallPromptEvent
  })
}

function steps(): { title: string; items: string[]; note: string } {
  const ua = navigator.userAgent
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  if (/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly/i.test(ua)) {
    return {
      title: 'Abra no navegador primeiro',
      items: ['Toque nos três pontinhos, no canto da tela.', ios ? 'Escolha Abrir no navegador.' : 'Escolha Abrir no Chrome ou no navegador externo.', 'Toque em Salvar no celular de novo.'],
      note: 'Dentro do Instagram o celular não deixa salvar o app.',
    }
  }
  if (ios) {
    return {
      title: 'Salvar no iPhone ou iPad',
      items: [`No Safari, abra ${location.host}.`, 'Toque em Compartilhar, o quadrado com a seta. Se não aparecer, toque antes nos três pontinhos.', 'Escolha Adicionar à Tela de Início.'],
      note: 'O app salvo começa do zero. Se você já usa o Respira aqui, exporte um backup em Configurações e importe no app.',
    }
  }
  if (/Android/.test(ua)) {
    return {
      title: 'Salvar no Android',
      items: [`No Chrome, abra ${location.host}.`, 'Toque nos três pontinhos, no canto de cima.', 'Escolha Instalar app ou Adicionar à tela inicial.'],
      note: 'Seus registros continuam no app salvo.',
    }
  }
  return {
    title: 'Instalar no computador',
    items: [`No Chrome ou no Edge, abra ${location.host}.`, 'Clique no ícone de instalar, no fim da barra de endereço.'],
    note: 'No celular, abra o mesmo endereço e toque em Salvar no celular.',
  }
}

export default function InstallApp() {
  const [visible, setVisible] = useState(false)
  const [help, setHelp] = useState<ReturnType<typeof steps> | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
    setVisible(!standalone)
    const hide = () => setVisible(false)
    window.addEventListener('appinstalled', hide)
    return () => window.removeEventListener('appinstalled', hide)
  }, [])

  async function install() {
    if (invite) {
      const current = invite
      invite = null
      await current.prompt()
      return
    }
    setHelp(steps())
    dialog.current?.showModal()
  }

  if (!visible) return null
  return (
    <>
      <button type="button" onClick={install} className="glass-card flex w-full items-center gap-3 p-4 text-left">
        <Smartphone size={22} className="shrink-0 text-[#38BDF8]" aria-hidden="true" />
        <span>
          <span className="block font-medium text-[#F8FAFC]">Salvar no celular</span>
          <span className="block text-sm text-[#A7B4C2]">Abre como app, até sem internet.</span>
        </span>
      </button>
      <dialog ref={dialog} aria-labelledby="install-title" onClick={event => { if (event.target === dialog.current) dialog.current?.close() }} className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-[rgba(56,189,248,0.2)] bg-[#0F1B27] p-0 text-[#F8FAFC] backdrop:bg-black/70">
        {help && (
          <div className="flex flex-col gap-4 p-5">
            <h2 id="install-title" className="text-lg font-bold">{help.title}</h2>
            <ol className="flex list-decimal flex-col gap-2 pl-5 leading-6">{help.items.map(item => <li key={item}>{item}</li>)}</ol>
            <p className="text-sm leading-6 text-[#A7B4C2]">{help.note}</p>
            <button type="button" onClick={() => dialog.current?.close()} className="rounded-xl bg-[#38BDF8] py-3 font-semibold text-[#07111A]">Entendi</button>
          </div>
        )}
      </dialog>
    </>
  )
}
