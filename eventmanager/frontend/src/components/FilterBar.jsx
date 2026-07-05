import React from 'react';

const FilterBar = ({
  searchCategory,
  searchLocation,
  searchDate,
  handleFilterChange,
  handleResetFilters,
}) => {
  return (
    <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
        <select
          name="searchCategory"
          value={searchCategory}
          onChange={handleFilterChange}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
        >
          <option value="">All Categories</option>
          <option value="Technology">Technology</option>
          <option value="Music">Music</option>
          <option value="Conference">Conference</option>
          <option value="Sports">Sports</option>
          <option value="Theater">Theater</option>
        </select>
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Location</label>
        <input
          type="text"
          name="searchLocation"
          value={searchLocation}
          onChange={handleFilterChange}
          placeholder="Search by city/country"
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Date (On or After)</label>
        <input
          type="date"
          name="searchDate"
          value={searchDate}
          onChange={handleFilterChange}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
        />
      </div>
      <button
        onClick={handleResetFilters}
        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition-colors"
      >
        Clear Filters
      </button>
    </section>
  );
};

export default FilterBar;
