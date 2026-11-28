import ReferralCapture from './features/auth/ReferralCapture'
import AdminProPage from './features/admin/pages/AdminProPage'
import SupportCenter from './features/support/SupportCenter'
import AdminContent from './features/support/AdminContent'
import StoreContent from './features/support/StoreContent'
import { Route, Routes } from 'react-router-dom'

// Public layout
import PublicFooter from './components/layout/PublicFooter'
import PublicHeader from './components/layout/PublicHeader'
import ScrollToTop from './components/layout/ScrollToTop'

// Authentication
import ForgotPasswordPage from './features/auth/pages/ForgotPasswordPage'
import LoginPage from './features/auth/pages/LoginPage'
import ProfilePage from './features/auth/pages/ProfilePage'
import RegisterPage from './features/auth/pages/RegisterPage'
import ResetPasswordPage from './features/auth/pages/ResetPasswordPage'

// Admin protection and layout
import AdminProtectedRoute from './features/admin/components/AdminProtectedRoute'
import AdminLayout from './features/admin/layout/AdminLayout'

// Admin pages
import AdminDashboardPage from './features/admin/pages/AdminDashboardPage'
import AdminDigitalStockPage from './features/admin/pages/AdminDigitalStockPage'
import AdminEsimPage from './features/admin/pages/AdminEsimPage'
import AdminLoginPage from './features/admin/pages/AdminLoginPage'
import AdminOrdersPage from './features/admin/pages/AdminOrdersPage'
import AdminPaymentsPage from './features/admin/pages/AdminPaymentsPage'
import AdminPlansPage from './features/admin/pages/AdminPlansPage'
import AdminServiceEditPage from './features/admin/pages/AdminServiceEditPage'
import AdminServicesPage from './features/admin/pages/AdminServicesPage'
import AdminSettingsPage from './features/admin/pages/AdminSettingsPage'
import AdminCreativeStudio from './features/admin/pages/AdminCreativeStudio'
import AdminTeoRequests from './features/admin/pages/AdminTeoRequests'
import TeoRequestPage from './features/digital-commerce/pages/TeoRequestPage'
import AdminSuppliersPage from './features/admin/pages/AdminSuppliersPage'
import AdminStoreReviewsPage from './features/admin/pages/AdminStoreReviewsPage'

// Digital commerce
import DigitalCheckoutPage from './features/digital-commerce/pages/DigitalCheckoutPage'
import DigitalOrderStatusPage from './features/digital-commerce/pages/DigitalOrderStatusPage'
import ServiceOffersPage from './features/digital-commerce/pages/ServiceOffersPage'
import DigitalProductDetailsPage from './features/digital-commerce/pages/DigitalProductDetailsPage'
import DigitalStorePage from './features/digital-commerce/pages/DigitalStorePage'
import EsimCheckoutPage from './features/digital-commerce/pages/EsimCheckoutPage'
import EsimCountryPage from './features/digital-commerce/pages/EsimCountryPage'

// Home
import HomePage from './features/home/pages/HomePage'

function App() {
  return (
    <div className="min-h-screen bg-white">
      <ScrollToTop />
      <ReferralCapture />

      <Routes>
        {/* ADMIN LOGIN */}
        <Route
          path="/admin/login"
          element={<AdminLoginPage />}
        />

        {/* PROTECTED ADMIN */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="pro" element={<AdminProPage />} />
            <Route path="suppliers" element={<AdminSuppliersPage />} />
            <Route path="creative-studio" element={<AdminCreativeStudio />} />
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
              path="esim"
              element={<AdminEsimPage />}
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
              <div className="flex min-h-screen flex-col">
              <PublicHeader />

              <div className="flex-1 min-w-0">
              <Routes>
                <Route path="/assistance" element={<SupportCenter />} />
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

                <Route path="/services-numeriques/:productSlug/offre/:offerKey" element={<DigitalProductDetailsPage />} />

                <Route
                  path="/services-numeriques/:productSlug/commande"
                  element={<DigitalCheckoutPage />}
                />

                <Route
                  path="/commande/:orderNumber"
                  element={<DigitalOrderStatusPage />}
                />

                <Route
                  path="/esim/:countrySlug"
                  element={<EsimCountryPage />}
                />

                <Route
                  path="/esim/:countrySlug/commande"
                  element={<EsimCheckoutPage />}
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

              </div>
              <PublicFooter />
              </div>
            </>
          }
        />
      </Routes>
    </div>
  )
}

export default App