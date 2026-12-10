// ComfyUI-Mykee-TabStyler
// Restyles the workflow tabs in the ComfyUI top bar.
// Selectors verified against ComfyUI frontend 1.61.13 and 1.62.0
// (src/components/topbar/WorkflowTab.vue). Only stable data-testid / data-slot /
// aria attributes and a few structural classes are used.
//
// Security notes:
// - Values are written only into a <style> element via textContent (no HTML parsing).
// - Every value is validated before it reaches CSS: numbers are clamped to their
//   range, combos must match a known option, colors must be strict hex, custom
//   font names are restricted to [A-Za-z0-9 _-] and re-quoted.
// - No network requests, no server routes, no storage beyond ComfyUI's own settings.

import { app } from "../../scripts/app.js";

const EXT_NAME = "Mykee.TabStyler";
const PREFIX = "MykeeTabStyler.";
const STYLE_ID = "mykee-tab-styler-style";
const CATEGORY = "Mykee Tab Styler";

const FONT_PRESETS = {
    "ComfyUI default": null,
    "System UI": 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    "Inter": "Inter, system-ui, sans-serif",
    "Segoe UI": '"Segoe UI", system-ui, sans-serif',
    "Arial": "Arial, Helvetica, sans-serif",
    "Verdana": "Verdana, Geneva, sans-serif",
    "Tahoma": "Tahoma, Verdana, sans-serif",
    "Calibri": "Calibri, Carlito, sans-serif",
    "Roboto": "Roboto, system-ui, sans-serif",
    "Consolas (monospace)": 'Consolas, "Cascadia Mono", "Courier New", monospace',
    "Custom": "custom",
};

const FONT_WEIGHTS = {
    "Light (300)": 300,
    "Normal (400)": 400,
    "Medium (500)": 500,
    "Semibold (600)": 600,
    "Bold (700)": 700,
};

const SHRINK_MODES = [
    "Shrink to minimum width, then scroll (ComfyUI default)",
    "Never shrink, scroll only",
];

const GENERIC_FAMILIES = new Set([
    "serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui",
    "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "math", "emoji",
]);

// Setting definitions. `kind` drives validation.
const DEFS = [
    { key: "Enabled", section: "General", name: "Enable tab styling", type: "boolean", kind: "bool", def: true,
      tooltip: "Turn off to restore the original ComfyUI tab look." },
    { key: "Reset", section: "General", name: "Reset all to defaults", type: "boolean", kind: "bool", def: false,
      tooltip: "Switch on to reset every Tab Styler setting to its default. It switches itself back off." },

    { key: "FontFamily", section: "Font", name: "Font family", type: "combo", kind: "combo",
      options: Object.keys(FONT_PRESETS), def: "ComfyUI default" },
    { key: "CustomFont", section: "Font", name: "Custom font family (used when 'Custom' is selected)", type: "text", kind: "font", def: "",
      tooltip: "Comma separated installed font names. Only letters, digits, spaces, '-' and '_' are accepted." },
    { key: "FontSize", section: "Font", name: "Font size (px)", type: "slider", kind: "num",
      attrs: { min: 8, max: 24, step: 1 }, def: 13 },
    { key: "FontWeight", section: "Font", name: "Font weight", type: "combo", kind: "combo",
      options: Object.keys(FONT_WEIGHTS), def: "Normal (400)" },

    { key: "ShrinkMode", section: "Sizing", name: "Tab shrinking", type: "combo", kind: "combo",
      options: SHRINK_MODES, def: SHRINK_MODES[0],
      tooltip: "How tabs behave when many workflows are open." },
    { key: "MinWidth", section: "Sizing", name: "Tab minimum width (px)", type: "slider", kind: "num",
      attrs: { min: 40, max: 400, step: 5 }, def: 90,
      tooltip: "Tabs never get narrower than this; beyond that the tab bar scrolls." },
    { key: "LabelMaxWidth", section: "Sizing", name: "Label maximum width (px, 0 = unlimited)", type: "slider", kind: "num",
      attrs: { min: 0, max: 600, step: 10 }, def: 220 },

    { key: "PadX", section: "Spacing", name: "Horizontal padding (px)", type: "slider", kind: "num",
      attrs: { min: 0, max: 24, step: 1 }, def: 6 },
    { key: "PadY", section: "Spacing", name: "Vertical padding (px)", type: "slider", kind: "num",
      attrs: { min: 0, max: 16, step: 1 }, def: 4 },
    { key: "Gap", section: "Spacing", name: "Gap between icons and label (px)", type: "slider", kind: "num",
      attrs: { min: 0, max: 12, step: 1 }, def: 4 },
    { key: "HideEmptyStatus", section: "Spacing", name: "Space saving: hide empty status icon slot", type: "boolean", kind: "bool", def: true,
      tooltip: "Removes the blank space reserved in front of the label when the tab has no status icon." },
    { key: "OverlayClose", section: "Spacing", name: "Space saving: close button overlays inactive tabs", type: "boolean", kind: "bool", def: true,
      tooltip: "Inactive tabs don't reserve space for the close button; on hover it appears over the end of the label, which fades out under it." },

    { key: "ActiveBold", section: "Colors", name: "Bold label on active tab", type: "boolean", kind: "bool", def: false },
    { key: "ActiveAccent", section: "Colors", name: "Accent underline on active tab", type: "boolean", kind: "bool", def: false },
    { key: "AccentColor", section: "Colors", name: "Accent color (hex, empty = text color)", type: "text", kind: "hex", def: "" },
    { key: "InactiveColor", section: "Colors", name: "Inactive tab text color (hex, empty = default)", type: "text", kind: "hex", def: "" },
];

// ---------- validation ----------

function toNum(value, def, attrs) {
    const n = Number(value);
    if (!Number.isFinite(n)) return def;
    const step = attrs.step || 1;
    const clamped = Math.min(attrs.max, Math.max(attrs.min, n));
    return Math.round(clamped / step) * step;
}

function toHex(value) {
    if (typeof value !== "string") return null;
    const v = value.trim();
    return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v) ? v : null;
}

function toFontStack(value) {
    if (typeof value !== "string") return null;
    const out = [];
    for (const raw of value.slice(0, 300).split(",")) {
        const name = raw.trim().replace(/^["']|["']$/g, "").trim();
        if (!name || !/^[A-Za-z0-9 _-]{1,64}$/.test(name)) continue;
        out.push(GENERIC_FAMILIES.has(name.toLowerCase()) ? name.toLowerCase() : `"${name}"`);
        if (out.length >= 8) break;
    }
    return out.length ? out.join(", ") : null;
}

function settingStore() {
    return app.extensionManager?.setting;
}

function readRaw(id) {
    try {
        const store = settingStore();
        if (store?.get) return store.get(id);
        return app.ui?.settings?.getSettingValue?.(id);
    } catch {
        return undefined;
    }
}

async function writeRaw(id, value) {
    const store = settingStore();
    if (store?.set) return store.set(id, value);
    return app.ui?.settings?.setSettingValue?.(id, value);
}

function readValues() {
    const v = {};
    for (const d of DEFS) {
        const raw = readRaw(PREFIX + d.key);
        const val = raw === undefined || raw === null ? d.def : raw;
        switch (d.kind) {
            case "bool": v[d.key] = val === true; break;
            case "num": v[d.key] = toNum(val, d.def, d.attrs); break;
            case "combo": v[d.key] = d.options.includes(val) ? val : d.def; break;
            case "hex": v[d.key] = toHex(val); break;
            case "font": v[d.key] = toFontStack(val); break;
        }
    }
    return v;
}

// ---------- CSS ----------

function buildCss(v) {
    const T = '[data-testid="workflow-tab"]';
    const TR = `${T} [data-slot="tabs-trigger"]`;
    const INNER = `${TR} > span.inline-flex`;
    const LABEL = `${T} .workflow-label`;
    const STATUS = `${T} [data-testid="workflow-tab-status-slot"]`;
    const CLOSE = `${T} [data-testid="close-workflow-button"]`;
    // Inactive tab without the unsaved-changes dot (the dot lives in the reserved close space).
    const T_FREE = `${T}:not(:has([data-testid="workflow-dirty-indicator"]))`;
    const TR_FREE_INACTIVE = `${T_FREE} [data-slot="tabs-trigger"][aria-selected="false"]`;

    let family = FONT_PRESETS[v.FontFamily];
    if (family === "custom") family = v.CustomFont;

    const rules = [];

    // Sizing
    rules.push(`${T} { min-width: ${v.MinWidth}px !important; }`);
    if (v.ShrinkMode === SHRINK_MODES[1]) {
        rules.push(`${T} { flex-shrink: 0 !important; }`);
    }

    // Spacing
    rules.push(`${TR} { padding: ${v.PadY}px ${v.PadX}px !important; }`);
    rules.push(`${INNER} { gap: ${v.Gap}px !important; }`);
    rules.push(`${CLOSE} { right: ${Math.max(2, v.PadX)}px !important; }`);

    // Font
    const labelProps = [
        `font-size: ${v.FontSize}px !important`,
        `font-weight: ${FONT_WEIGHTS[v.FontWeight]} !important`,
        "line-height: 1.25 !important",
        `max-width: ${v.LabelMaxWidth > 0 ? v.LabelMaxWidth + "px" : "none"} !important`,
    ];
    if (family) labelProps.push(`font-family: ${family} !important`);
    rules.push(`${LABEL} { ${labelProps.join("; ")}; }`);

    // Space saving
    if (v.HideEmptyStatus) {
        rules.push(`${STATUS}:empty { display: none !important; }`);
    }
    if (v.OverlayClose) {
        rules.push(`${TR_FREE_INACTIVE} > span.inline-flex > span.size-4:not([data-testid]) { display: none !important; }`);
        const fade = "linear-gradient(to right, #000 calc(100% - 22px), transparent)";
        rules.push(
            `${T_FREE}:hover [data-slot="tabs-trigger"][aria-selected="false"] .workflow-label, ` +
            `${T_FREE}:focus-within [data-slot="tabs-trigger"][aria-selected="false"] .workflow-label ` +
            `{ -webkit-mask-image: ${fade}; mask-image: ${fade}; }`
        );
    }

    // Colors
    if (v.ActiveBold) {
        rules.push(`${TR}[aria-selected="true"] .workflow-label { font-weight: 600 !important; }`);
    }
    if (v.ActiveAccent) {
        rules.push(`${TR}[aria-selected="true"] { box-shadow: inset 0 -2px 0 ${v.AccentColor || "currentColor"} !important; }`);
    }
    if (v.InactiveColor) {
        rules.push(`${TR}[aria-selected="false"] { color: ${v.InactiveColor} !important; }`);
    }

    return rules.join("\n");
}

function applyStyles() {
    const v = readValues();
    let el = document.getElementById(STYLE_ID);
    if (!v.Enabled) {
        el?.remove();
        return;
    }
    if (!el) {
        el = document.createElement("style");
        el.id = STYLE_ID;
        document.head.appendChild(el);
    }
    el.textContent = buildCss(v);
}

let pending = false;
function scheduleApply() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
        pending = false;
        applyStyles();
    });
}

// ---------- reset ----------

let resetting = false;
async function resetAll() {
    if (resetting) return;
    resetting = true;
    try {
        for (const d of DEFS) {
            if (d.key !== "Reset") await writeRaw(PREFIX + d.key, d.def);
        }
        await writeRaw(PREFIX + "Reset", false);
    } catch (e) {
        console.warn("[Mykee Tab Styler] Reset failed:", e);
    } finally {
        resetting = false;
        scheduleApply();
    }
}

// ---------- registration ----------

const settings = DEFS.map((d) => {
    const s = {
        id: PREFIX + d.key,
        category: [CATEGORY, d.section, d.name],
        name: d.name,
        type: d.type,
        defaultValue: d.def,
        onChange: d.key === "Reset"
            ? (val) => { if (val === true) resetAll(); }
            : () => scheduleApply(),
    };
    if (d.tooltip) s.tooltip = d.tooltip;
    if (d.attrs) s.attrs = d.attrs;
    if (d.options) s.options = d.options;
    return s;
});

app.registerExtension({
    name: EXT_NAME,
    settings,
    setup() {
        scheduleApply();
    },
});
