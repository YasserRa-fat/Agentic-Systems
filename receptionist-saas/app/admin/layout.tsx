import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { LayoutDashboard, Users, DollarSign, Settings, LogOut } from 'lucide-react'

async function getUser() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser()

  if (!user) {
    redirect('/login')
  }

  const navLinks = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin?tab=leads', label: 'Leads', icon: Users },
    { href: '/admin?tab=costs', label: 'Costs', icon: DollarSign },
    { href: '/admin?tab=settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen flex bg-[var(--bg)]">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 border-r border-[var(--card-border)] bg-[var(--card-bg)] hidden md:flex flex-col">
        <div className="px-5 py-5 border-b border-[var(--card-border)]">
          <Link href="/" className="text-sm font-bold text-[var(--fg)]">
            ReceptionistAI
          </Link>
          <p className="text-xs text-[var(--muted)] mt-0.5">Admin</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 px-3 py-2 rounded-[var(--radius-sm)] text-sm text-[var(--muted)] hover:bg-[var(--muted-bg)] hover:text-[var(--fg)] transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-[var(--card-border)]">
          <p className="text-xs text-[var(--muted)] px-3 mb-2 truncate">{user.email}</p>
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="flex items-center gap-2.5 w-full px-3 py-2 rounded-[var(--radius-sm)] text-sm text-[var(--muted)] hover:bg-[var(--muted-bg)] hover:text-[var(--fg)] transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 border-b border-[var(--card-border)] bg-[var(--card-bg)] px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-sm font-bold text-[var(--fg)]">
          ReceptionistAI Admin
        </Link>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-auto pt-[57px] md:pt-0">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
