export const STYLES = `
.sh-root {
  --sh-brand: var(--dsw-alias-brand-primary, #4d6bfe);
  --sh-brand-2: #7c5cff;
  --sh-ok: #2da44e;
  --sh-warn: #d29922;
  --sh-danger: #e5484d;
  --sh-text: var(--dsw-alias-label-primary, #1f2328);
  --sh-text-2: var(--dsw-alias-label-secondary, #59636e);
  --sh-text-3: var(--dsw-alias-label-tertiary, #818b98);
  --sh-bg: var(--dsw-alias-bg-base, #ffffff);
  --sh-card: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-2, #ffffff));
  --sh-line: var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.18));
  --sh-line-strong: var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.28));
  --sh-hover: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.08));
  color: var(--sh-text);
  font-family: var(--dsw-font-family, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif);
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 1060px;
  padding-bottom: 40px;
  font-size: 13px;
  line-height: 1.55;
}
.sh-root *, .sh-root *::before, .sh-root *::after { box-sizing: border-box; }
.sh-root button, .sh-root input, .sh-root select { font-family: inherit; }

/* ---------- hero ---------- */
.sh-hero {
  position: relative;
  overflow: hidden;
  border-radius: var(--dsw-radius-xl, 20px);
  padding: 22px 24px 20px;
  color: #fff;
  background:
    radial-gradient(120% 160% at 100% 0%, rgba(124, 92, 255, 0.55) 0%, rgba(124, 92, 255, 0) 55%),
    radial-gradient(90% 140% at 0% 100%, rgba(0, 194, 168, 0.38) 0%, rgba(0, 194, 168, 0) 55%),
    linear-gradient(135deg, #2c46d9 0%, #3f5efb 45%, #4f7cff 100%);
  box-shadow: 0 10px 30px -14px rgba(44, 70, 217, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.sh-hero::after {
  content: "";
  position: absolute;
  right: -40px;
  top: -50px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 0 0 26px rgba(255, 255, 255, 0.045), 0 0 0 54px rgba(255, 255, 255, 0.03);
  pointer-events: none;
}
.sh-hero-top { display: flex; align-items: center; gap: 14px; position: relative; z-index: 1; }
.sh-hero-logo {
  width: 44px; height: 44px; flex: none;
  display: grid; place-items: center;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(6px);
}
.sh-hero-title { font-size: 21px; font-weight: 700; letter-spacing: 0.2px; margin: 0; line-height: 1.25; }
.sh-hero-badge {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11px; font-weight: 500; letter-spacing: 0.3px;
  padding: 3px 9px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.22);
  margin-top: 5px;
}
.sh-hero-sub { position: relative; z-index: 1; margin: 12px 0 0; font-size: 13px; line-height: 1.65; color: rgba(255, 255, 255, 0.88); max-width: 720px; }
.sh-hero-actions { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
.sh-hero-status { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; padding: 5px 11px; border-radius: 999px; background: rgba(10, 20, 60, 0.28); border: 1px solid rgba(255, 255, 255, 0.2); color: #fff; }
.sh-hero-meta { font-size: 12px; color: rgba(255, 255, 255, 0.78); }
.sh-dot { width: 7px; height: 7px; border-radius: 50%; background: #7ce38b; box-shadow: 0 0 0 3px rgba(124, 227, 139, 0.22); }
.sh-dot[data-tone="warn"] { background: #ffd166; box-shadow: 0 0 0 3px rgba(255, 209, 102, 0.22); }
.sh-dot[data-tone="danger"] { background: #ff8f8f; box-shadow: 0 0 0 3px rgba(255, 143, 143, 0.22); }
.sh-dot[data-tone="idle"] { background: rgba(255, 255, 255, 0.55); box-shadow: none; }
.sh-dot[data-tone="running"] { animation: sh-pulse 1s ease-in-out infinite; }
@keyframes sh-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.82); } }
.sh-hero .sh-btn-primary { background: #fff; color: #2c46d9; box-shadow: 0 4px 14px -4px rgba(0, 0, 0, 0.35); }
.sh-hero .sh-btn-primary:hover { background: #f2f5ff; transform: translateY(-1px); }
.sh-hero .sh-btn-ghost { background: rgba(255, 255, 255, 0.14); color: #fff; border-color: rgba(255, 255, 255, 0.28); }
.sh-hero .sh-btn-ghost:hover { background: rgba(255, 255, 255, 0.24); }

/* ---------- cards ---------- */
.sh-card {
  background: var(--sh-card);
  border: 1px solid var(--sh-line);
  border-radius: var(--dsw-radius-lg, 16px);
  padding: 16px 18px 16px;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.03);
  animation: sh-fade 0.28s ease both;
}
@keyframes sh-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.sh-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.sh-card-title { display: flex; align-items: center; gap: 8px; font-size: 14.5px; font-weight: 650; margin: 0; letter-spacing: 0.1px; }
.sh-card-title .sh-ico { color: var(--sh-brand); }
.sh-desc { margin: 5px 0 13px; font-size: 12.5px; line-height: 1.65; color: var(--sh-text-2); }
.sh-muted { color: var(--sh-text-3); font-size: 12px; }
.sh-mono { font-family: var(--ds-font-family-code, ui-monospace, "Cascadia Code", Consolas, monospace); font-size: 12px; }
.sh-ico { display: inline-flex; flex: none; }

/* ---------- form controls ---------- */
.sh-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.sh-row-top { align-items: flex-start; }
.sh-grow { flex: 1 1 200px; min-width: 0; }
.sh-gap-sm { gap: 6px; }
.sh-input, .sh-select {
  height: 34px;
  width: 100%;
  border-radius: 9px;
  border: 1px solid var(--sh-line-strong);
  background: var(--sh-bg);
  color: var(--sh-text);
  padding: 0 11px;
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
}
.sh-select { width: auto; max-width: 100%; cursor: pointer; padding-right: 26px; }
.sh-input::placeholder { color: var(--sh-text-3); }
.sh-input:focus, .sh-select:focus { border-color: var(--sh-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--sh-brand) 16%, transparent); }
.sh-input.sh-mono { font-size: 12.5px; }
.sh-label { font-size: 12px; font-weight: 600; color: var(--sh-text-2); margin-bottom: 5px; display: block; }
.sh-field { flex: 1 1 260px; min-width: 0; }

.sh-btn {
  appearance: none;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 33px; padding: 0 13px;
  border-radius: 9px;
  border: 1px solid var(--sh-line-strong);
  background: var(--sh-bg);
  color: var(--sh-text);
  font-size: 12.5px; font-weight: 550;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s, border-color 0.15s, transform 0.12s, box-shadow 0.15s, opacity 0.15s;
}
.sh-btn:hover:not(:disabled) { background: var(--sh-hover); }
.sh-btn:active:not(:disabled) { transform: translateY(1px); }
.sh-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.sh-btn-primary {
  background: linear-gradient(135deg, #3d5bf5 0%, #5b7cff 100%);
  color: #fff;
  border-color: transparent;
  box-shadow: 0 4px 12px -4px color-mix(in srgb, var(--sh-brand) 55%, transparent);
}
.sh-btn-primary:hover:not(:disabled) { background: linear-gradient(135deg, #3550e6 0%, #5271f2 100%); box-shadow: 0 6px 16px -4px color-mix(in srgb, var(--sh-brand) 65%, transparent); }
.sh-btn-ghost { background: transparent; border-color: transparent; color: var(--sh-text-2); }
.sh-btn-ghost:hover:not(:disabled) { background: var(--sh-hover); color: var(--sh-text); }
.sh-btn-danger { color: var(--sh-danger); border-color: color-mix(in srgb, var(--sh-danger) 35%, transparent); background: color-mix(in srgb, var(--sh-danger) 7%, transparent); }
.sh-btn-sm { height: 27px; padding: 0 10px; font-size: 12px; border-radius: 8px; }
.sh-btn[data-selected="true"] { border-color: var(--sh-brand); background: color-mix(in srgb, var(--sh-brand) 12%, transparent); color: var(--sh-brand); font-weight: 600; }

/* ---------- toggle switch ---------- */
.sh-switch { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; font-size: 13px; }
.sh-switch input { position: absolute; opacity: 0; pointer-events: none; width: 0; height: 0; }
.sh-switch-track {
  width: 34px; height: 20px; border-radius: 999px; flex: none;
  background: color-mix(in srgb, var(--sh-text-3) 42%, transparent);
  position: relative; transition: background 0.18s;
}
.sh-switch-track::after {
  content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25); transition: transform 0.18s cubic-bezier(0.3, 1.4, 0.5, 1);
}
.sh-switch input:checked + .sh-switch-track { background: linear-gradient(135deg, #3d5bf5, #6d8bff); }
.sh-switch input:checked + .sh-switch-track::after { transform: translateX(14px); }
.sh-switch input:focus-visible + .sh-switch-track { box-shadow: 0 0 0 3px color-mix(in srgb, var(--sh-brand) 22%, transparent); }
.sh-switch input:disabled + .sh-switch-track { opacity: 0.5; }

/* ---------- chips / pills ---------- */
.sh-chip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 550; padding: 1.5px 7px; border-radius: 6px; background: color-mix(in srgb, var(--sh-text-3) 14%, transparent); color: var(--sh-text-2); white-space: nowrap; }
.sh-chip[data-cat="plugins"] { background: color-mix(in srgb, #5b6cff 15%, transparent); color: #4957e8; }
.sh-chip[data-cat="skills"] { background: color-mix(in srgb, #0f9d8a 15%, transparent); color: #0b8a79; }
.sh-chip[data-cat="skillState"] { background: color-mix(in srgb, #1d9bd1 15%, transparent); color: #1585b6; }
.sh-chip[data-cat="mcp"] { background: color-mix(in srgb, #d98a00 16%, transparent); color: #b37200; }
.sh-chip[data-cat="agent"] { background: color-mix(in srgb, #8b5cf6 15%, transparent); color: #7647e6; }
.sh-chip[data-cat="setting"] { background: color-mix(in srgb, #3b82f6 15%, transparent); color: #2f6fd8; }
.sh-chip[data-cat="data"] { background: color-mix(in srgb, #64748b 16%, transparent); color: #526075; }
.sh-chip[data-cat="credentials"] { background: color-mix(in srgb, #e5484d 13%, transparent); color: #c73a3f; }
body[data-ds-dark-theme] .sh-chip[data-cat="plugins"] { color: #9aa6ff; }
body[data-ds-dark-theme] .sh-chip[data-cat="skills"] { color: #5fd3c2; }
body[data-ds-dark-theme] .sh-chip[data-cat="skillState"] { color: #6cc7ee; }
body[data-ds-dark-theme] .sh-chip[data-cat="mcp"] { color: #f0b754; }
body[data-ds-dark-theme] .sh-chip[data-cat="agent"] { color: #b79bfb; }
body[data-ds-dark-theme] .sh-chip[data-cat="setting"] { color: #80b3ff; }
body[data-ds-dark-theme] .sh-chip[data-cat="data"] { color: #9fb0c4; }
body[data-ds-dark-theme] .sh-chip[data-cat="credentials"] { color: #ff8f93; }
.sh-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: color-mix(in srgb, var(--sh-ok) 14%, transparent); color: var(--sh-ok); }
.sh-pill[data-tone="warn"] { background: color-mix(in srgb, var(--sh-warn) 16%, transparent); color: #b07a05; }
.sh-pill[data-tone="danger"] { background: color-mix(in srgb, var(--sh-danger) 13%, transparent); color: var(--sh-danger); }
.sh-pill[data-tone="info"] { background: color-mix(in srgb, var(--sh-brand) 12%, transparent); color: var(--sh-brand); }
.sh-pill[data-tone="muted"] { background: color-mix(in srgb, var(--sh-text-3) 14%, transparent); color: var(--sh-text-2); }

/* ---------- category grid ---------- */
.sh-grid2 { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 9px; }
.sh-cat {
  display: flex; align-items: flex-start; gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--sh-line);
  border-radius: 12px;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
  background: transparent;
}
.sh-cat:hover { background: var(--sh-hover); }
.sh-cat[data-on="true"] {
  border-color: color-mix(in srgb, var(--sh-brand) 42%, transparent);
  background: color-mix(in srgb, var(--sh-brand) 5%, transparent);
}
.sh-cat-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.sh-cat-desc { font-size: 11.5px; line-height: 1.55; color: var(--sh-text-2); margin-top: 2px; }
.sh-cat input[type="checkbox"], .sh-checkbox { width: 15px; height: 15px; margin-top: 2px; accent-color: var(--sh-brand); flex: none; cursor: pointer; }

/* ---------- lists ---------- */
.sh-list { border: 1px solid var(--sh-line); border-radius: 12px; overflow: hidden; }
.sh-list-item { display: flex; align-items: center; gap: 10px; padding: 8px 11px; border-bottom: 1px solid var(--sh-line); background: transparent; min-width: 0; }
.sh-list-item:last-child { border-bottom: none; }
.sh-list-item:hover { background: var(--sh-hover); }
.sh-item-name { font-size: 12.5px; font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sh-item-sub { font-size: 11.5px; color: var(--sh-text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sh-scroll { max-height: 300px; overflow: auto; }
.sh-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
.sh-scroll::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--sh-text-3) 30%, transparent); border-radius: 8px; }
.sh-kv { display: flex; gap: 6px; align-items: baseline; font-size: 12px; }
.sh-kv-k { color: var(--sh-text-3); min-width: 86px; flex: none; }
.sh-kv-v { color: var(--sh-text); word-break: break-all; }
.sh-inline-note { display: flex; align-items: flex-start; gap: 7px; font-size: 12px; line-height: 1.6; padding: 9px 11px; border-radius: 10px; background: color-mix(in srgb, var(--sh-brand) 7%, transparent); color: var(--sh-text-2); }
.sh-inline-note[data-tone="warn"] { background: color-mix(in srgb, var(--sh-warn) 12%, transparent); color: #8a5d00; }
.sh-inline-note[data-tone="danger"] { background: color-mix(in srgb, var(--sh-danger) 10%, transparent); color: #c0393e; }
body[data-ds-dark-theme] .sh-inline-note[data-tone="warn"] { color: #f0b754; }
.sh-chip-input { display: inline-flex; align-items: center; gap: 5px; padding: 3px 5px 3px 9px; border-radius: 8px; background: color-mix(in srgb, var(--sh-brand) 10%, transparent); color: var(--sh-brand); font-size: 12px; font-weight: 550; }
.sh-chip-x { appearance: none; border: none; background: transparent; color: inherit; cursor: pointer; padding: 0 3px; font-size: 14px; line-height: 1; opacity: 0.7; border-radius: 4px; }
.sh-chip-x:hover { opacity: 1; background: color-mix(in srgb, currentColor 15%, transparent); }
.sh-root details > summary { cursor: pointer; list-style: none; display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; user-select: none; }
.sh-root details > summary::-webkit-details-marker { display: none; }
.sh-root details > summary::before { content: "▸"; font-size: 11px; color: var(--sh-text-3); transition: transform 0.15s; display: inline-block; }
.sh-root details[open] > summary::before { transform: rotate(90deg); }

/* ---------- modal ---------- */
.sh-overlay { position: fixed; inset: 0; z-index: 3000; background: rgba(12, 18, 36, 0.48); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 22px; animation: sh-overlay-in 0.18s ease both; }
@keyframes sh-overlay-in { from { opacity: 0; } to { opacity: 1; } }
.sh-modal { width: min(800px, 100%); max-height: 88vh; display: flex; flex-direction: column; background: var(--sh-card); border: 1px solid var(--sh-line-strong); border-radius: 18px; box-shadow: 0 30px 80px -20px rgba(8, 15, 40, 0.45); overflow: hidden; animation: sh-modal-in 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.1) both; }
@keyframes sh-modal-in { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: none; } }
.sh-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 15px 18px; border-bottom: 1px solid var(--sh-line); background: linear-gradient(180deg, color-mix(in srgb, var(--sh-brand) 6%, transparent), transparent); }
.sh-modal-title { font-size: 15.5px; font-weight: 650; display: flex; align-items: center; gap: 8px; }
.sh-modal-body { padding: 15px 18px; overflow: auto; display: flex; flex-direction: column; gap: 13px; }
.sh-modal-foot { padding: 12px 18px; border-top: 1px solid var(--sh-line); display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; background: color-mix(in srgb, var(--sh-text-3) 4%, transparent); }
.sh-stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; }
.sh-stat { border: 1px solid var(--sh-line); border-radius: 12px; padding: 9px 11px; background: color-mix(in srgb, var(--sh-text-3) 3%, transparent); }
.sh-stat-num { font-size: 19px; font-weight: 700; line-height: 1.2; font-variant-numeric: tabular-nums; }
.sh-stat-label { font-size: 11px; color: var(--sh-text-3); margin-top: 1px; }
.sh-stat[data-tone="brand"] .sh-stat-num { color: var(--sh-brand); }
.sh-stat[data-tone="ok"] .sh-stat-num { color: var(--sh-ok); }
.sh-stat[data-tone="warn"] .sh-stat-num { color: #c98a05; }
.sh-stat[data-tone="danger"] .sh-stat-num { color: var(--sh-danger); }
.sh-section-title { font-size: 12.5px; font-weight: 650; margin: 0 0 6px; display: flex; align-items: center; gap: 6px; }
.sh-conflict { border: 1px solid color-mix(in srgb, var(--sh-warn) 38%, var(--sh-line)); border-radius: 12px; padding: 10px 12px; background: color-mix(in srgb, var(--sh-warn) 5%, transparent); display: flex; flex-direction: column; gap: 8px; }
.sh-conflict-top { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.sh-conflict-name { font-weight: 600; font-size: 13px; }
.sh-choice-row { display: flex; gap: 6px; flex-wrap: wrap; }
.sh-choice { height: 27px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--sh-line-strong); background: var(--sh-bg); color: var(--sh-text); font-size: 12px; cursor: pointer; transition: all 0.14s; }
.sh-choice:hover { border-color: var(--sh-brand); color: var(--sh-brand); }
.sh-choice[data-selected="true"] { background: var(--sh-brand); border-color: var(--sh-brand); color: #fff; font-weight: 600; }
.sh-result-banner { display: flex; gap: 10px; align-items: flex-start; padding: 11px 13px; border-radius: 12px; background: color-mix(in srgb, var(--sh-ok) 10%, transparent); border: 1px solid color-mix(in srgb, var(--sh-ok) 30%, transparent); }
.sh-result-banner[data-tone="danger"] { background: color-mix(in srgb, var(--sh-danger) 9%, transparent); border-color: color-mix(in srgb, var(--sh-danger) 30%, transparent); }
.sh-result-banner[data-tone="warn"] { background: color-mix(in srgb, var(--sh-warn) 10%, transparent); border-color: color-mix(in srgb, var(--sh-warn) 32%, transparent); }
.sh-result-title { font-weight: 650; font-size: 13px; }
.sh-spinner { width: 15px; height: 15px; border-radius: 50%; border: 2px solid color-mix(in srgb, currentColor 25%, transparent); border-top-color: currentColor; animation: sh-spin 0.7s linear infinite; display: inline-block; }
@keyframes sh-spin { to { transform: rotate(360deg); } }
.sh-empty { padding: 18px 10px; text-align: center; color: var(--sh-text-3); font-size: 12.5px; }
.sh-footer { font-size: 11.5px; color: var(--sh-text-3); line-height: 1.6; margin: 0 2px; }
@media (max-width: 640px) {
  .sh-hero { padding: 18px 16px; }
  .sh-card { padding: 14px; }
  .sh-grid2 { grid-template-columns: 1fr; }
  .sh-overlay { padding: 10px; }
}
`;

export const STYLE_ID = 'dsh-sync-helper-style'

export function ensureStyles(): void {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ID)) return
  const el = document.createElement('style')
  el.id = STYLE_ID
  el.setAttribute('data-plugin', 'dsh-sync-helper')
  el.textContent = STYLES
  document.head.appendChild(el)
}
