import React from "react";

export default function Toolbar({ search, setSearch, sortDir, setSortDir, onAdd }) {
  return (
    <div className="toolbar">
      <input className="search" placeholder="Search by title or #tag..." value={search} onChange={e => setSearch(e.target.value)} />
      <select value={sortDir} onChange={e => setSortDir(e.target.value)}>
        <option value="asc">Title ↑</option>
        <option value="desc">Title ↓</option>
      </select>
      <div className="spacer" />
      <button className="btn" onClick={onAdd}>Add Photo</button>
    </div>
  );
}
