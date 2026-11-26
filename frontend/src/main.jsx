import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RootRouter } from './RootRouter.jsx'

const normalizedPath = window.location.pathname.replace(/\/+$/, '')
const isAdminRoute = normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')

if (isAdminRoute) {
  let robotsMeta = document.querySelector('meta[name="robots"]')
  if (!robotsMeta) {
    robotsMeta = document.createElement('meta')
    robotsMeta.name = 'robots'
    document.head.appendChild(robotsMeta)
  }
  robotsMeta.content = 'noindex, nofollow'
  document.title = 'Admin Portal — Thumbly'
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RootRouter isAdminRoute={isAdminRoute} />
  </StrictMode>,
)
