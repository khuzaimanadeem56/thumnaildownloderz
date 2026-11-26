import { Suspense, lazy } from 'react'
import App from './App.jsx'

const AdminDashboard = lazy(() => import('./AdminDashboard.jsx'))

export function RootRouter({ isAdminRoute }) {
  if (!isAdminRoute) return <App />

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-zinc-400">
          Loading Admin Portal…
        </div>
      }
    >
      <AdminDashboard />
    </Suspense>
  )
}
