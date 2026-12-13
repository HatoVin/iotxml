import { Suspense, lazy } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from 'cn'

// Leaflet hanya diunduh saat ada peta yang tampil.
const LeafletMap = lazy(() => import('./LeafletMap'))

export default function DeviceMap({ className, ...props }) {
  return (
    <div data-map className={cn('min-h-0', className)}>
      <Suspense fallback={<Skeleton className="h-full w-full" />}>
        <LeafletMap {...props} />
      </Suspense>
    </div>
  )
}
