
import { useEffect, useState } from 'react'
import { DashboardLayout } from './layout/DashboardLayout'
import { DashboardContent } from './layout/DashboardContent';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { TenantDashboard } from './components/tenants/tenantsDashboard';

type Tenant = { id: number; nombre: string }
const API_URL = process.env.API_URL || 'http://localhost:3000'

const router = createBrowserRouter([
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      { index: true, element: <DashboardContent /> },
      { path: "tenants", element: <TenantDashboard /> },
      { path: "*", element: <div style={{ padding: 16 }}>404 Not Found</div> },
    ],
  },
]);

export default function App() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [apiOk, setApiOk] = useState(false)

  useEffect(() => {
    fetch(`${API_URL}/health`).then(r => r.json()).then(() => setApiOk(true)).catch(() => setApiOk(false))
    fetch(`${API_URL}/tenants`).then(r => r.json()).then(setTenants).catch(() => setTenants([]))
  }, [])

  console.log('APP RENDER');

  return <RouterProvider router={router} />;
}
