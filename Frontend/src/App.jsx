import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import { useAuth } from "./context/AuthContext.jsx";

import Home from "./pages/Home.jsx";
import Jobs from "./pages/Jobs.jsx";
import JobDetails from "./pages/JobDetails.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";
import AppliedJobs from "./pages/AppliedJobs.jsx";
import SavedJobs from "./pages/SavedJobs.jsx";
import ResumeBuilder from "./resume/ResumeBuilder.jsx";

import Dashboard from "./admin/Dashboard.jsx";
import Companies from "./admin/Companies.jsx";
import CreateCompany from "./admin/CreateCompany.jsx";
import AdminJobs from "./admin/Jobs.jsx";
import PostJob from "./admin/PostJob.jsx";
import Applicants from "./admin/Applicants.jsx";

import CompanyDashboard from "./company/Dashboard.jsx";

// Wrapper for routes that require login (and optionally the admin or company role)
const ProtectedRoute = ({ children, adminOnly = false, companyOnly = false, userOnly = false }) => {
  const { user, isAdmin, isCompany } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  if (companyOnly && !isCompany) return <Navigate to="/" replace />;
  if (userOnly && (isAdmin || isCompany)) return <Navigate to="/" replace />;
  return children;
};

function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* User routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applied-jobs"
            element={
              <ProtectedRoute>
                <AppliedJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-builder"
            element={
              <ProtectedRoute userOnly>
                <ResumeBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved-jobs"
            element={
              <ProtectedRoute>
                <SavedJobs />
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute adminOnly>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/companies"
            element={
              <ProtectedRoute adminOnly>
                <Companies />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/create-company"
            element={
              <ProtectedRoute adminOnly>
                <CreateCompany />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/jobs"
            element={
              <ProtectedRoute adminOnly>
                <AdminJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/post-job"
            element={
              <ProtectedRoute adminOnly>
                <PostJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/applicants/:jobId"
            element={
              <ProtectedRoute adminOnly>
                <Applicants />
              </ProtectedRoute>
            }
          />

          {/* Company routes (the job pages are shared with admin and adapt to the role) */}
          <Route
            path="/company/dashboard"
            element={
              <ProtectedRoute companyOnly>
                <CompanyDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company/jobs"
            element={
              <ProtectedRoute companyOnly>
                <AdminJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company/post-job"
            element={
              <ProtectedRoute companyOnly>
                <PostJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company/applicants/:jobId"
            element={
              <ProtectedRoute companyOnly>
                <Applicants />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
