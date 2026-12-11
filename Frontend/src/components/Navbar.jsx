import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Navbar = () => {
  const { user, logout, isAdmin, isCompany } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top">
      <div className="container">
        <Link className="navbar-brand" to="/">
          JobPortal
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMenu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/jobs">
                Find Jobs
              </Link>
            </li>
            {user && !isAdmin && !isCompany && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/applied-jobs">
                    Applied Jobs
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/saved-jobs">
                    Saved Jobs
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/resume-builder">
                    Resume Builder
                  </Link>
                </li>
              </>
            )}
            {isAdmin && (
              <li className="nav-item">
                <Link className="nav-link" to="/admin/dashboard">
                  Admin Dashboard
                </Link>
              </li>
            )}
            {isCompany && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/company/dashboard">
                    Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/company/jobs">
                    My Jobs
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/company/post-job">
                    Post a Job
                  </Link>
                </li>
              </>
            )}
          </ul>
          <ul className="navbar-nav ms-auto align-items-lg-center">
            {user ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to={isCompany ? "/company/dashboard" : "/profile"}>
                    Hi, {user.name}
                  </Link>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-secondary btn-sm ms-2" onClick={handleLogout}>
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-brand btn-sm ms-2" to="/register">
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
