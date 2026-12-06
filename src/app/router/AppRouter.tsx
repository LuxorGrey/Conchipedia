import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from '../../components/layout/AppLayout'
import { HomePage } from '../../features/home/HomePage'
import { SearchPage } from '../../features/search/SearchPage'
import { LibraryPage } from '../../features/library/LibraryPage'
import { YearlyPage } from '../../features/yearly-summary/YearlyPage'
import { SettingsPage } from '../../features/settings/SettingsPage'
import { MediaDetailsPage } from '../../features/media-details/MediaDetailsPage'

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/buscar', element: <SearchPage /> },
      { path: '/biblioteca', element: <LibraryPage /> },
      { path: '/mi-ano', element: <YearlyPage /> },
      { path: '/ajustes', element: <SettingsPage /> },
      { path: '/titulo/:mediaType/:id', element: <MediaDetailsPage /> }
    ]
  }
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
