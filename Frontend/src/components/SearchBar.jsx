import React, { useState } from "react";

const SearchBar = ({ onSearch }) => {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ keyword, location });
  };

  return (
    <form className="row g-2 bg-white p-3 rounded-3 shadow-sm" onSubmit={handleSubmit}>
      <div className="col-md-5">
        <input
          type="text"
          className="form-control"
          placeholder="Job title, keywords..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </div>
      <div className="col-md-4">
        <input
          type="text"
          className="form-control"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>
      <div className="col-md-3">
        <button type="submit" className="btn btn-brand w-100">
          Search Jobs
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
