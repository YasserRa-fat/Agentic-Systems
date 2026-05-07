import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function ChatNotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-[var(--bg)]">
      <div className="max-w-sm">
        <p className="text-5xl mb-6">🤖</p>
        <h1 className="text-2xl font-bold text-[var(--fg)] mb-3">
          Bot not found
        </h1>
        <p className="text-[var(--muted)] mb-8 leading-relaxed">
          This AI receptionist either does not exist or has been taken offline.
          If you own a business and want your own AI bot, set one up in minutes.
        </p>
        <div className="flex flex-col gap-3">
          <Button asChild>
            <Link href="/onboard">Get your AI receptionist</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/demo">See a live demo first</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
