"use client";
import { useState } from "react";

export default function AreaSearch({ value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const matches = options.filter((o) => o.name.toLowerCase().includes(value.toLowerCase())).slice(0, 6);
  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <label className="label" htmlFor="area">Daerah / kampus</label>
      <input id="area" className="field" placeholder="Ketik daerah atau kampus" autoComplete="off" value={value}
        onFocus={() => setOpen(true)} onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)} />
      {open && (
        <ul className="card absolute z-10 mt-1 w-full min-w-60 p-1 shadow-lg">
          {matches.map((o) => (
            <li key={o.name + o.kind}>
              <button type="button" className="w-full rounded-lg px-3 py-2 text-left hover:bg-soft focus:bg-soft"
                onClick={() => { onChange(o.name); setOpen(false); }}>
                <span className="block text-sm font-semibold">{o.name}</span>
                <span className="block text-xs text-muted">{o.kind}</span>
              </button>
            </li>
          ))}
          {!matches.length && <li className="px-3 py-2 text-sm text-muted">Belum ada kost di "{value}".</li>}
        </ul>
      )}
    </div>
  );
}
