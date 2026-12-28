import { usePublicRouteWarmup } from './publicRouteWarmup'
// TEO_TECH_V1
import { lazy } from 'react'
import { FavoritesProvider } from './features/home/favorites/FavoritesContext'

import PageLoadBoundary from './components/layout/PageLoadBoundary'
import ReferralCapture from './features/auth/ReferralCapture'
import CustomerPackageGuard from './features/auth/CustomerPackageGuard'

import { Navigate, Route, Routes } from 'react-router-dom'

// Public layout
import PublicFooter from './components/layout/PublicFooter'
import PublicHeader from './components/layout/PublicHeader'
import ScrollToTop from './components/layout/ScrollToTop'

// Admin protection and layout
import AdminProtectedRoute from './features/admin/components/AdminProtectedRoute'

// Home
const HomePage = lazy(() => import('./features/home/pages/HomePage'))
const TechStorePage = lazy(() => import('./features/tech/TechStorePage'))
const TechOrderPage = lazy(() => import('./features/tech/TechOrderPage'))
const TechOrdersPage = lazy(() => import('./features/tech/TechOrderPage').then(m=>({default:m.TechOrdersPage})))
const AdminTechPage = lazy(() => import('./features/tech/AdminTechPage'))
const FavoritesPage = lazy(() => import('./features/home/favorites/FavoritesPage'))

const AdminProPage = lazy(() => import('./features/admin/pages/AdminProPage'))
const SupportCenter = lazy(() => import('./features/support/SupportCenter'))
const AdminContent = lazy(() => import('./features/support/AdminContent'))
const StoreContent = lazy(() => import('./features/support/StoreContent'))
const ForgotPasswordPage = lazy(() => import('./features/auth/pages/ForgotPasswordPage'))
const LoginPage = lazy(() => import('./features/auth/pages/LoginPage'))
const ProfilePage = lazy(() => import('./features/auth/pages/ProfilePage'))
const RegisterPage = lazy(() => import('./features/auth/pages/RegisterPage'))
const ResetPasswordPage = lazy(() => import('./features/auth/pages/ResetPasswordPage'))
const AdminLayout = lazy(() => import('./features/admin/layout/AdminLayout'))
const AdminDashboardPage = lazy(() => import('./features/admin/pages/AdminDashboardPage'))
const AdminDigitalStockPage = lazy(() => import('./features/admin/pages/AdminDigitalStockPage'))
const AdminLoginPage = lazy(() => import('./features/admin/pages/AdminLoginPage'))
const AdminOrdersPage = lazy(() => import('./features/admin/pages/AdminOrdersPage'))
const AdminPaymentsPage = lazy(() => import('./features/admin/pages/AdminPaymentsPage'))
const AdminPlansPage = lazy(() => import('./features/admin/pages/AdminPlansPage'))
const AdminServiceEditPage = lazy(() => import('./features/admin/pages/AdminServiceEditPage'))
const AdminServicesPage = lazy(() => import('./features/admin/pages/AdminServicesPage'))
const AdminSettingsPage = lazy(() => import('./features/admin/pages/AdminSettingsPage'))
const AdminTeoRequests = lazy(() => import('./features/admin/pages/AdminTeoRequests'))
const TeoRequestPage = lazy(() => import('./features/digital-commerce/pages/TeoRequestPage'))
const AdminSuppliersPage = lazy(() => import('./features/admin/pages/AdminSuppliersPage'))
const AdminStoreReviewsPage = lazy(() => import('./features/admin/pages/AdminStoreReviewsPage'))
const DigitalCheckoutPage = lazy(() => import('./features/digital-commerce/pages/DigitalCheckoutPage'))
const DigitalCartPage = lazy(() => import('./features/digital-commerce/pages/DigitalCartPage'))
const CartOrderPage = lazy(() => import('./features/digital-commerce/pages/CartOrderPage'))
const DigitalOrderStatusPage = lazy(() => import('./features/digital-commerce/pages/DigitalOrderStatusPage'))
const ServiceOffersPage = lazy(() => import('./features/digital-commerce/pages/ServiceOffersPage'))
const DigitalProductDetailsPage = lazy(() => import('./features/digital-commerce/pages/DigitalProductDetailsPage'))
const DigitalStorePage = lazy(() => import('./features/digital-commerce/pages/DigitalStorePage'))

function App() {
  usePublicRouteWarmup()
  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)', color: 'var(--color-text)' }}>
      <ScrollToTop />
      <ReferralCapture />

      <PageLoadBoundary>
      <Routes>
        {/* ADMIN LOGIN */}
        <Route
          path="/admin/login"
          element={<AdminLoginPage />}
        />

        {/* PROTECTED ADMIN */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="visitors" element={<Navigate to="/admin" replace />} />
            <Route path="pro" element={<AdminProPage />} />
            <Route path="suppliers" element={<AdminSuppliersPage />} />
            <Route path="tech" element={<AdminTechPage />} />
            <Route path="creative-studio" element={<Navigate to="/admin" replace />} />
            <Route path="service-requests" element={<AdminTeoRequests />} />
            <Route path="support" element={<SupportCenter admin />} />
            <Route path="footer" element={<AdminContent />} />
            <Route
              index
              element={<AdminDashboardPage />}
            />

            <Route
              path="services"
              element={<AdminServicesPage />}
            />

            <Route
              path="services/:serviceSlug"
              element={<AdminServiceEditPage />}
            />

            {/* DIGITAL STOCK MANAGEMENT */}
            <Route
              path="stock"
              element={<AdminDigitalStockPage />}
            />

            <Route
              path="plans"
              element={<AdminPlansPage />}
            />


            <Route
              path="orders"
              element={<AdminOrdersPage />}
            />

            <Route
              path="payments"
              element={<AdminPaymentsPage />}
            />

            <Route
              path="store-reviews"
              element={<AdminStoreReviewsPage />}
            />

            <Route
              path="settings"
              element={<AdminSettingsPage />}
            />
          </Route>
        </Route>

        {/* PUBLIC WEBSITE */}
        <Route
          path="*"
          element={
            <>
              <FavoritesProvider>
              <div className="teo-premium-public flex min-h-screen flex-col">
              <PublicHeader />
              

              <div className="flex-1 min-w-0">
              <PageLoadBoundary>
              <Routes>
                <Route path="/assistance" element={<SupportCenter />} />
                <Route path="/favoris" element={<FavoritesPage />} />
                <Route path="/tech" element={<TechStorePage />} />
                <Route path="/tech/produit/:productId" element={<TechStorePage />} />
                <Route path="/tech/commande/:orderId" element={<TechOrderPage />} />
                <Route path="/tech/commandes" element={<TechOrdersPage />} />
                <Route path="/panier" element={<DigitalCartPage />} />
                <Route path="/panier/commande/:batchId" element={<CartOrderPage />} />
                <Route path="/demande-service" element={<TeoRequestPage />} />
                <Route path="/information/:slug" element={<StoreContent />} />
                <Route
                  path="/"
                  element={<HomePage />}
                />

                <Route
                  path="/profil"
                  element={<ProfilePage />}
                />

                <Route
                  path="/services-numeriques"
                  element={<DigitalStorePage />}
                />

                <Route
                  path="/services-numeriques/:productSlug"
                  element={<ServiceOffersPage />}
                />

                <Route path="/services-numeriques/:productSlug/offre/:offerKey" element={<CustomerPackageGuard><DigitalProductDetailsPage /></CustomerPackageGuard>} />

                <Route
                  path="/services-numeriques/:productSlug/commande"
                  element={<CustomerPackageGuard><DigitalCheckoutPage /></CustomerPackageGuard>}
                />

                <Route
                  path="/commande/:orderNumber"
                  element={<DigitalOrderStatusPage />}
                />


                <Route
                  path="/connexion"
                  element={<LoginPage />}
                />

                <Route
                  path="/inscription"
                  element={<RegisterPage />}
                />

                <Route
                  path="/mot-de-passe-oublie"
                  element={<ForgotPasswordPage />}
                />

                <Route
                  path="/reinitialiser-mot-de-passe"
                  element={<ResetPasswordPage />}
                />
                <Route path="*" element={<HomePage />} />
              </Routes>
              </PageLoadBoundary>

              </div>
              <PublicFooter />
              </div>
              </FavoritesProvider>
            </>
          }
        />
      </Routes>
      </PageLoadBoundary>
    </div>
  )
}

export default App