import React, { useState } from "react";

export default function PhotoModal({ open, onClose, photo, onSave }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(photo || { url: "", title: "", tags: [] });

  React.useEffect(() => { setEditing(false); setForm(photo || { url: "", title: "", tags: [] }); }, [photo]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e)=>e.stopPropagation()}>
        {photo && !editing ? (
          <>
            <img className="modal-img" src={photo.url} alt={photo.title} />
            <h3>{photo.title}</h3>
            <div className="tags">{photo.tags?.map(t => <span key={t} className="tag">#{t}</span>)}</div>
            <div className="row" style={{marginTop:12}}>
              <button className="btn" onClick={() => setEditing(true)}>Edit</button>
              <button className="btn ghost" onClick={onClose}>Close</button>
            </div>
          </>
        ) : (
          <>
            <h3>{photo ? "Edit photo" : "Add photo"}</h3>
            <input placeholder="Image URL" value={form.url} onChange={e=>setForm(s=>({...s,url:e.target.value}))} />
            <input placeholder="Title" value={form.title} onChange={e=>setForm(s=>({...s,title:e.target.value}))} />
            <input placeholder="Tags (comma separated)" value={Array.isArray(form.tags)?form.tags.join(",") : ""} onChange={e=>{
              const tags = e.target.value.split(",").map(t=>t.trim()).filter(Boolean);
              setForm(s=>({...s,tags}));
            }} />
            <div className="row">
              <button className="btn" onClick={() => { onSave(form); setEditing(false); }}>Save</button>
              <button className="btn ghost" onClick={() => { setEditing(false); if(!photo) onClose(); }}>Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
