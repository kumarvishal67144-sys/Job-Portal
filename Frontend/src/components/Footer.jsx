import React from "react";

const Footer = () => {
  return (
    <footer className="py-4 mt-5">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center">
        <p className="mb-2 mb-md-0">© {new Date().getFullYear()} JobPortal. All rights reserved.</p>
        <div>
          <a href="#" className="text-decoration-none text-light me-3">
            About
          </a>
          <a href="#" className="text-decoration-none text-light me-3">
            Contact
          </a>
          <a href="#" className="text-decoration-none text-light">
            Privacy Policy
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
