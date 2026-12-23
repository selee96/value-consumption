import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'

import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { NotFoundPage } from '@/components/error-pages'

import { ConsumptionProvider } from '@/lib/consumption-store'

import '@fontsource-variable/hahmlet/index.css'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '../styles.css'

const siteName = '가치소비'
const siteDescription =
  '얼마를 썼는지보다, 그 돈으로 얼마만큼의 가치를 얻었는지. 이틀 뒤 다시 평가하는 소비 회고 노트.'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: siteName,
      },
      {
        name: 'description',
        content: siteDescription,
      },
      {
        property: 'og:title',
        content: siteName,
      },
      {
        property: 'og:description',
        content: siteDescription,
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        name: 'twitter:card',
        content: 'summary',
      },
    ],
    links: [
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/favicon.svg',
      },
    ],
  }),
  // The request time is serialized to the browser so server and client render
  // the same dates and evaluation states.
  loader: () => ({ now: Date.now() }),
  staleTime: Infinity,
  shellComponent: RootDocument,
  component: RootComponent,
  notFoundComponent: NotFoundPage,
})

function RootComponent() {
  const { now } = Route.useLoaderData()

  return (
    <ConsumptionProvider initialNow={now}>
      <Outlet />
    </ConsumptionProvider>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
        <Scripts />
      </body>
    </html>
  )
}
