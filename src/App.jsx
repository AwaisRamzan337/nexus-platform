import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { MeetingsProvider } from "./context/MeetingsContext";
import { WalletProvider } from "./context/WalletContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Calendar from "./pages/Calendar";
import Calls from "./pages/Calls";
import Documents from "./pages/Documents";
import Payments from "./pages/Payments";
import Security from "./pages/Security";

export default function App() {
  return (
    <AuthProvider>
      <MeetingsProvider>
        <WalletProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Overview />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="calls" element={<Calls />} />
            <Route path="documents" element={<Documents />} />
            <Route path="payments" element={<Payments />} />
            <Route path="security" element={<Security />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </WalletProvider>
      </MeetingsProvider>
    </AuthProvider>
  );
}
