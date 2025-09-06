import React, { useCallback, useEffect, useMemo, useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage";
import useDebounce from "../hooks/useDebounce";
import useInfiniteScroll from "../hooks/useInfiniteScroll";
import Toolbar from "./Toolbar";
import PhotoCard from "./PhotoCard";
import PhotoModal from "./PhotoModal";
import * as service from "../services/localPhotos";

const PAGE = 9;

export default function Gallery() {
  const [sortDir, setSortDir] = useLocalStorage("pg.sortDir", "asc");
  const [search, setSearch] = useLocalStorage("pg.search", "");
  const debouncedSearch = useDebounce(search, 350);

  const [all, setAll] = useState(() => service.listPhotos());
  const [visible, setVisible] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);
  const [editingPhoto, setEditingPhoto] = useState(null);

  // When underlying storage changes externally, reload
  useEffect(() => {
    const handler = () => setAll(service.listPhotos());
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  // recompute filtered & sorted list when data / controls change
  const filtered = useMemo(() => {
    const q = (debouncedSearch || "").trim().toLowerCase();
    let arr = all.slice();
    if (q) {
      if (q.startsWith("#")) {
        const tagQ = q.slice(1);
        arr = arr.filter(p => p.tags?.some(t => t.toLowerCase().startsWith(tagQ)));
      } else {
        arr = arr.filter(p => p.title && p.title.toLowerCase().startsWith(q));
      }
    }
    arr.sort((a,b) => a.title.localeCompare(b.title));
    if (sortDir === "desc") arr.reverse();
    // newest first fallback for same titles
    arr.sort((a,b) => a.createdAt - b.createdAt);
    if (sortDir === "desc") arr.reverse();
    return arr;
  }, [all, debouncedSearch, sortDir]);

  // reset feed when search/sort change
  useEffect(() => { setVisible([]); setCursor(0); setHasMore(true); }, [debouncedSearch, sortDir, all]);

  const loadMore = useCallback(() => {
    if (!hasMore) return;
    const start = cursor;
    const next = filtered.slice(start, start + PAGE);
    setVisible(prev => [...prev, ...next]);
    setCursor(start + next.length);
    if (start + next.length >= filtered.length) setHasMore(false);
  }, [cursor, filtered, hasMore]);

  // initial load
  useEffect(() => { loadMore(); }, [filtered]);

  const sentinelRef = useInfiniteScroll(loadMore, hasMore);

  // open modal
  const openPhoto = (p) => { setActivePhoto(p); setModalOpen(true); setEditingPhoto(null); };

  // Add / Edit / Delete handlers
  const handleAdd = () => { setActivePhoto(null); setEditingPhoto({}); setModalOpen(true); };
  const handleSave = (form) => {
    try {
      if (editingPhoto && editingPhoto.id) {
        const updated = service.updatePhoto(editingPhoto.id, form);
        setAll(service.listPhotos());
        setActivePhoto(updated);
      } else {
        const added = service.addPhoto(form);
        setAll(service.listPhotos());
        setActivePhoto(added);
      }
    } catch (e) { alert(e.message || e); }
  };
  const handleEdit = (p) => { setEditingPhoto(p); setActivePhoto(p); setModalOpen(true); };
  const handleDelete = (id) => {
    if (!confirm("Delete this photo?")) return;
    service.deletePhoto(id); setAll(service.listPhotos());
    // remove from visible
    setVisible(prev => prev.filter(x => x.id !== id));
  };

  return (
    <div className="container">
      <div className="controls">
        <Toolbar search={search} setSearch={setSearch} sortDir={sortDir} setSortDir={setSortDir} onAdd={handleAdd} />
      </div>

      <div className="grid">
        {visible.map(p => (
          <PhotoCard key={p.id} photo={p} onOpen={openPhoto} onEdit={handleEdit} onDelete={handleDelete} />
        ))}
      </div>

      <div ref={sentinelRef} className="sentinel">
        {hasMore ? "Loading more..." : (visible.length ? "No more photos" : "No results")}
      </div>

      <PhotoModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingPhoto(null); }}
        photo={editingPhoto && editingPhoto.id ? editingPhoto : activePhoto}
        onSave={(form) => {
          if (editingPhoto && editingPhoto.id) {
            handleSave({ ...editingPhoto, ...form });
          } else {
            handleSave(form);
          }
          setModalOpen(false);
          setEditingPhoto(null);
          setAll(service.listPhotos());
        }}
      />
    </div>
  );
}
