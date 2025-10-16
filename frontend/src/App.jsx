import { Toaster } from 'react-hot-toast';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import FirstTimeLogin from './components/FirstTimeLogin';
import AuthErrorHandler from './components/AuthErrorHandler';
import MyTravels from './pages/Employee/MyTravels';
import RejectedOrders from './components/RejectedOrders';
import HeadApprovalPanel from './components/HeadApprovalPanel';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import TravelOrderForm from './components/TravelOrderForm';
import ViewTravels from './pages/Employee/ViewTravels';
import HeadApprovalDetails from './pages/Heads/HeadApprovalDetails';
import ViewApproval from './components/ViewApproval';

import UserManagement from './pages/AdminPage/UserManagement';
import EmployeeTravel from './pages/AdminPage/EmployeeTravel';
import EmployeeLiquidations from './pages/AdminPage/EmployeeLiquidations';
import Reports from './pages/AdminPage/Reports';
import AdminSettings from './pages/AdminPage/AdminSettings';
import AdminDashboard from './pages/Dashboards/AdminDashboard';
import DirectorDashboard from './pages/Dashboards/DirectorDashboard';
import HeadDashboard from './pages/Dashboards/HeadDashboard';
import EmployeeDashboard from './pages/Dashboards/EmployeeDashboard';
import BookkeeperDashboard from './pages/Dashboards/BookkeeperDashboard';
import AccountantDashboard from './pages/Dashboards/AccountantDashboard';
import LiquidationList from './pages/LiquidationList';
import BookkeeperReview from './pages/Bookkeeper/BookkeeperReview';
import AccountantReview from './pages/Accountant/AccountantReview';
import EmployeeLiquidation from './pages/Employee/EmployeeLiquidation';
import ViewAfterTravelReport from './pages/ViewAfterTravelReport';
import ViewCertificateOfTravel from './pages/ViewCertificateOfTravel';
import ViewCertificateOfAppearance from './pages/ViewCertificateOfAppearance';
import ViewCertificateOfTravelCompleted from './pages/ViewCertificateOfTravelCompleted';
import LiquidationApproval from './pages/LiquidationApproval';
import LiquidationView from './components/LiquidationView';
import ApproveAfterTravelReport from './components/ApproveAfterTravelReport';
import DisapproveAfterTravelReport from './components/DisapproveAfterTravelReport';
import ApproveCertificateOfTravel from './components/ApproveCertificateOfTravel';
import DisapproveCertificateOfTravel from './components/DisapproveCertificateOfTravel';
import ViewLiquidationFiles from './pages/Employee/ViewLiquidationFiles';
import FundsPage from './pages/AdminPage/FundsPage';
import TransportationPage from './pages/AdminPage/TransportationPage';
import EmployeePositionsPage from './pages/AdminPage/EmployeePositionsPage';
import AdminAuditLog from './pages/AdminPage/AdminAuditLog';
import BackupRestoreManagement from './pages/AdminPage/BackupRestoreManagement';
import Help from './pages/Help/Help';
import LoginGuide from './pages/LoginGuide';
import UserManagementGuide from './pages/UserManagementGuide';
import TravelManagementGuide from './pages/TravelManagementGuide';
import TravelApprovalGuide from './pages/TravelApprovalGuide';
import LiquidationManagementGuide from './pages/LiquidationManagementGuide';
import LiquidationApprovalGuide from './pages/LiquidationApprovalGuide';


function AppRoutes() {
  const { showPasswordChange, firstTimeLoginData, handleFirstTimeLoginComplete } = useAuth();

  return (
    <>
      <Routes>
        
        {/* Public routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<LoginPage />} />


        <Route path="/admin-dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/director-dashboard" element={
          <ProtectedRoute allowedRoles={['director']}>
            <DirectorDashboard />
          </ProtectedRoute>
        } />
        <Route path="/head-dashboard" element={
          <ProtectedRoute allowedRoles={['head',]}>
            <HeadDashboard />
          </ProtectedRoute>
        } />
        <Route path="/employee-dashboard" element={
          <ProtectedRoute allowedRoles={['employee']}>
            <EmployeeDashboard />
          </ProtectedRoute>
        } />
        <Route path="/bookkeeper-dashboard" element={
          <ProtectedRoute allowedRoles={['bookkeeper']}>
            <BookkeeperDashboard />
          </ProtectedRoute>
        } />
        <Route path="/accountant-dashboard" element={
          <ProtectedRoute allowedRoles={['accountant']}>
            <AccountantDashboard />
          </ProtectedRoute>
        } />

        {/* Help - Available for all users */}
        <Route path="/help" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'director', 'bookkeeper', 'accountant', 'admin']}>
            <Help />
          </ProtectedRoute>
        } />

        {/* Login Guide - Available for all users */}
        <Route path="/login-guide" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'director', 'bookkeeper', 'accountant', 'admin']}>
            <LoginGuide />
          </ProtectedRoute>
        } />

        {/* User Management Guide - Available for all users */}
        <Route path="/user-management-guide" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'director', 'bookkeeper', 'accountant', 'admin']}>
            <UserManagementGuide />
          </ProtectedRoute>
        } />

        {/* Travel Management Guide - Available for all users */}
        <Route path="/travel-management-guide" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'director', 'bookkeeper', 'accountant', 'admin']}>
            <TravelManagementGuide />
          </ProtectedRoute>
        } />

        {/* Travel Approval Guide - Available for all users */}
        <Route path="/travel-approval-guide" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'director', 'bookkeeper', 'accountant', 'admin']}>
            <TravelApprovalGuide />
          </ProtectedRoute>
        } />

        {/* Liquidation Management Guide - Available for all users */}
        <Route path="/liquidation-management-guide" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'director', 'bookkeeper', 'accountant', 'admin']}>
            <LiquidationManagementGuide />
          </ProtectedRoute>
        } />

        {/* Liquidation Approval Guide - Available for all users */}
        <Route path="/liquidation-approval-guide" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'director', 'bookkeeper', 'accountant', 'admin']}>
            <LiquidationApprovalGuide />
          </ProtectedRoute>
        } />

        {/* Employee or Head */}
        <Route path="/travel-order" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'director']}>
            <MyTravels />
          </ProtectedRoute>
        } />

        <Route path="/travel-order/add/" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'director']}>
            <TravelOrderForm/>
          </ProtectedRoute>
        } />
        <Route path="/travel-order/view/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'admin', 'director']}>
            <ViewTravels/>
          </ProtectedRoute>
        } />

        <Route path="/rejected" element={
          <ProtectedRoute allowedRoles={['employee', 'head']}>
            <RejectedOrders />
          </ProtectedRoute>
        } />

        <Route path="/liquidation" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <EmployeeLiquidation   />
          </ProtectedRoute>
        } />

        <Route path="/liquidation-approval" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'director']}>
            <LiquidationApproval />
          </ProtectedRoute>
        } />
        <Route path="/liquidation-list" element={
          <ProtectedRoute allowedRoles={['bookkeeper', 'accountant']}>
            <LiquidationList />
          </ProtectedRoute>
        } />
        <Route path="/liquidation-approval/view/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <LiquidationView />
          </ProtectedRoute>
        } />
        <Route path="/liquidation-approval/approve-after-travel-report/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <ApproveAfterTravelReport />
          </ProtectedRoute>
        } />
        <Route path="/liquidation-approval/disapprove-after-travel-report/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <DisapproveAfterTravelReport />
          </ProtectedRoute>
        } />
        <Route path="/liquidation-approval/approve-certificate-of-travel/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <ApproveCertificateOfTravel />
          </ProtectedRoute>
        } />
        <Route path="/liquidation-approval/disapprove-certificate-of-travel/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <DisapproveCertificateOfTravel />
          </ProtectedRoute>
        } />


        {/* Liquidation Component View Pages */}
        <Route path="/liquidation/view/after-travel-report/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <ViewAfterTravelReport />
          </ProtectedRoute>
        } />

        <Route path="/liquidation/view/certificate-of-travel/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <ViewCertificateOfTravel />
          </ProtectedRoute>
        } />

        <Route path="/liquidation/view/certificate-of-appearance/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <ViewCertificateOfAppearance />
          </ProtectedRoute>
        } />

        {/* New View Routes for Liquidation Components */}
        <Route path="/view-after-travel-report/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <ViewAfterTravelReport />
          </ProtectedRoute>
        } />

        <Route path="/view-certificate-of-travel-completed/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <ViewCertificateOfTravelCompleted />
          </ProtectedRoute>
        } />

        <Route path="/view-certificate-of-appearance/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <ViewCertificateOfAppearance />
          </ProtectedRoute>
        } />

        {/* Head */}
        <Route path="/approve" element={
          <ProtectedRoute allowedRoles={['head', 'director']}>
            <HeadApprovalDetails />
          </ProtectedRoute>
        } />


        <Route path="/head-approval/view/:id" element={
          <ProtectedRoute allowedRoles={['head', 'director']}>
            <ViewApproval/>
          </ProtectedRoute>
        } />

        <Route path="/approve-travel" element={
          <ProtectedRoute allowedRoles={['head', 'director']}>
            <ViewApproval/>
          </ProtectedRoute>
        } />

        <Route path="/disapprove-travel" element={
          <ProtectedRoute allowedRoles={['head']}>
            <ViewApproval/>
          </ProtectedRoute>
        } />

        {/* Admin */}
        <Route path="/admin/employee-travel" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeeTravel/>
          </ProtectedRoute>

        } />

        <Route path="/admin/employee-liquidations" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeeLiquidations/>
          </ProtectedRoute>
        } />
        <Route path="/admin/reports" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Reports/>
          </ProtectedRoute>
        } />

        <Route path="/admin/user-management" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <UserManagement/>
          </ProtectedRoute>

        } />
        
          <Route path="/admin/reports" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Reports/>
          </ProtectedRoute>

        } />

        <Route path="/admin-funds" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <FundsPage/>
          </ProtectedRoute>
        } />

        <Route path="/admin-transportation" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <TransportationPage/>
          </ProtectedRoute>
        } />

          <Route path="/admin-empposition" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeePositionsPage/>
          </ProtectedRoute>
        } />

        <Route path="/admin-audit-log" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminAuditLog/>
          </ProtectedRoute>
        } />

        <Route path="/admin-backup" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <BackupRestoreManagement/>
          </ProtectedRoute>
        } />


        {/* Bookkeeper */}
        <Route path="/liquidation-view" element={
          <ProtectedRoute allowedRoles={['bookkeeper', 'accountant']}>
            <LiquidationList/>
          </ProtectedRoute>
        } />
        
        <Route path="/liquidation/bookkeeper/:id" element={
          <ProtectedRoute allowedRoles={['bookkeeper']}>
            <BookkeeperReview />
          </ProtectedRoute>
        } />

        {/* Accountant */}
        <Route path="/liquidation/accountant/:id" element={
          <ProtectedRoute allowedRoles={['accountant']}>
            <AccountantReview />
          </ProtectedRoute>
        } />
        

        <Route path="/liquidation/files/:id" element={
          <ProtectedRoute allowedRoles={['employee', 'head', 'bookkeeper', 'accountant', 'admin', 'director']}>
            <ViewLiquidationFiles />
          </ProtectedRoute>
        } />
      </Routes>
      
      {showPasswordChange && firstTimeLoginData && (
        <FirstTimeLogin
          userId={firstTimeLoginData.userId}
          userEmail={firstTimeLoginData.userEmail}
          onComplete={handleFirstTimeLoginComplete}
        />
      )}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AuthErrorHandler />
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <AppRoutes />
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
