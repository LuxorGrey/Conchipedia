import { CalendarHeart } from 'lucide-react'
import { EmptyState } from '../../components/ui'

export function YearlyPage() {
  return (
    <div className="page narrow-page">
      <div className="year-heading">
        <CalendarHeart size={34} aria-hidden="true" />
        <h1>Mi año</h1>
      </div>
      <p className="page-intro">
        Tus momentos de cine, reunidos en un solo lugar.
      </p>
      <EmptyState title="Tu resumen llegará aquí">
        Cuando empieces a registrar lo que ves, podrás descubrir cómo fue tu
        año.
      </EmptyState>
    </div>
  )
}
