import { Skeleton } from '@/components/ui/skeleton'

// Kerangka abu-abu saat sesi atau data belum siap; susunannya meniru halaman utama.
export default function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat"
      className="flex h-svh gap-4 bg-sidebar p-2"
    >
      <Skeleton className="hidden w-60 md:block" />
      <div className="grid flex-1 grid-cols-12 grid-rows-3 gap-3 rounded-xl border bg-background p-4">
        <Skeleton className="col-span-12 lg:col-span-6" />
        <Skeleton className="col-span-6 lg:col-span-3" />
        <Skeleton className="col-span-6 lg:col-span-3" />
        <Skeleton className="col-span-6 lg:col-span-3" />
        <Skeleton className="col-span-6 lg:col-span-3" />
        <Skeleton className="col-span-12 lg:col-span-6" />
        <Skeleton className="col-span-12 lg:col-span-9" />
        <Skeleton className="col-span-12 lg:col-span-3" />
      </div>
    </div>
  )
}
