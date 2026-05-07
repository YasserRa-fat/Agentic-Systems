import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/shared/Navigation'
import { Footer } from '@/components/shared/Footer'

export default function NotFound() {
  return (
    <>
      <Navigation />
      <main className="flex-1 pt-16 flex items-center justify-center px-4">
        <div className="text-center max-w-md py-20">
          <p className="text-7xl font-bold text-[var(--accent)] mb-4">404</p>
          <h1 className="text-2xl font-bold text-[var(--fg)] mb-3">
            Page not found
          </h1>
          <p className="text-[var(--muted)] mb-8 leading-relaxed">
            The page you are looking for does not exist or has been moved.
            If you were looking for a specific AI receptionist, it may have a different URL.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild>
              <Link href="/">Go home</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/demo">Try the demo</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
