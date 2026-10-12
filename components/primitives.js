// Split out of components.js: string/markup primitives with no dependency on
// app data (taskChips/operators/etc.) — safe to load first. Loaded as a plain
// classic script (not a module) so execution stays synchronous and in the
// same document order as every other script here; it contributes to the same
// window.SkillNestComponents object the rest of components.js builds on.
window.SkillNestComponents = window.SkillNestComponents || {};
Object.assign(window.SkillNestComponents, (() => {
  function escapeHtml(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function tag(text, variant = "") {
    return `<span class="tag ${variant}">${escapeHtml(text)}</span>`;
  }

  // ── Icons ────────────────────────────────────────────────────────────────
  // One small inline-SVG set (20px grid, 1.6px strokes, currentColor) in place
  // of emoji, so icons match each other and the type. The Hatch stages reuse
  // the logo's motif: egg -> cracked egg -> opening egg -> chick in its shell.
  const ICON_PATHS = {
    egg: '<path d="M10 2.75c-3.1 0-5.5 4.4-5.5 8.1a5.5 5.5 0 0 0 11 0c0-3.7-2.4-8.1-5.5-8.1Z"/>',
    "egg-crack": '<path d="M10 2.75c-3.1 0-5.5 4.4-5.5 8.1a5.5 5.5 0 0 0 11 0c0-3.7-2.4-8.1-5.5-8.1Z"/><path d="m4.6 10.4 2.4 1.6 2-1.9 2 1.9 2-1.9 2.4 1.6"/>',
    "egg-open": '<path d="m4.5 11.2 2.3 1.5 2-1.8 2.2 1.8 2-1.8 2.5 1.5A5.5 5.5 0 0 1 4.5 11.2Z"/><path d="M6 7.6c.5-2.6 2.1-4.6 4-4.6s3.5 2 4 4.6l-2-1-2 1.2-2-1.2Z"/>',
    globe: '<circle cx="10" cy="10" r="7.25"/><path d="M2.75 10h14.5M10 2.75c2 2 3 4.4 3 7.25s-1 5.25-3 7.25c-2-2-3-4.4-3-7.25s1-5.25 3-7.25Z"/>',
    mail: '<rect x="3" y="4.75" width="14" height="10.5" rx="2"/><path d="m3.5 6 6.5 5 6.5-5"/>',
    settings: '<path d="M4 6h7M15 6h1M4 14h1M9 14h7"/><circle cx="13" cy="6" r="2"/><circle cx="7" cy="14" r="2"/>',
    sun: '<circle cx="10" cy="10" r="3.25"/><path d="M10 2.5V4M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.06 1.06M14.24 14.24l1.06 1.06M4.7 15.3l1.06-1.06M14.24 5.76l1.06-1.06"/>',
    moon: '<path d="M16 12.3A6.5 6.5 0 0 1 7.7 4a6.5 6.5 0 1 0 8.3 8.3Z"/>',
    "sign-out": '<path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12 6.5 15.5 10 12 13.5M15.5 10H8"/>',
  };

  // The chick is the logo mark in miniature, so it keeps the logo's colors
  // (yellow head; shell in the ink color, which flips cream in dark mode).
  const CHICK_SVG = '<circle cx="10" cy="8.4" r="4.6" fill="#FFCD1C"/><circle cx="11.7" cy="7.4" r="0.8" fill="#1f2128"/><path d="M3.4 10.6 6 12.4l2.2-2 2.2 2 2.2-2 2.4 1.8 1.6-1.6A6.6 6.6 0 0 1 3.4 10.6Z" style="fill: var(--ink)"/>';

  function icon(name, className = "") {
    const classes = `icon icon-${name}${className ? ` ${className}` : ""}`;
    if (name === "chick") {
      return `<svg class="${classes}" viewBox="0 0 20 20" aria-hidden="true" focusable="false">${CHICK_SVG}</svg>`;
    }
    const paths = ICON_PATHS[name];
    if (!paths) return "";
    return `<svg class="${classes}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
  }

  // ── Avatars ──────────────────────────────────────────────────────────────
  // Every user gets a picture: their uploaded avatar when they set one, and a
  // deterministic initials-on-color circle otherwise. System messages from
  // Hatch itself use the hatchling mark so they read as platform, not person.

  const AVATAR_COLORS = ["#0d8e5b", "#7c3aed", "#b45309", "#0369a1", "#be185d", "#4d7c0f", "#b91c1c", "#475569"];

  function avatarColor(seed = "") {
    let hash = 0;
    const text = String(seed);
    for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
  }

  function avatarInitials(user = {}) {
    const source = String(user.name || user.username || "?").trim();
    const words = source.split(/\s+/).filter(Boolean);
    const initials = words.length >= 2 ? `${words[0][0]}${words[1][0]}` : source.slice(0, 2);
    return initials.toUpperCase();
  }

  function userAvatar(user = {}, className = "avatar-md") {
    if (user.avatar && String(user.avatar).startsWith("data:image/")) {
      return `<img class="user-avatar ${className}" src="${escapeHtml(user.avatar)}" alt="" />`;
    }
    const seed = user.username || user.email || user.name || "?";
    return `<span class="user-avatar initials-avatar ${className}" style="background:${avatarColor(seed)}" aria-hidden="true">${escapeHtml(avatarInitials(user))}</span>`;
  }

  function systemAvatar(className = "avatar-md") {
    return `<span class="user-avatar system-avatar ${className}" aria-hidden="true">${icon("chick")}</span>`;
  }

  function statusInfo(status = "") {
    const normalized = {
      Open: "New Hatch",
      Submitted: "New Hatch",
      Accepted: "Incubating",
      "In progress": "Incubating",
      Completed: "Hatched",
    }[status] || status || "New Hatch";

    const icons = {
      "New Hatch": icon("egg"),
      Incubating: icon("egg-crack"),
      "In review": icon("egg-open"),
      Hatched: icon("chick"),
    };

    return {
      label: normalized,
      icon: icons[normalized] || "",
      className: normalized.toLowerCase().replaceAll(" ", "-"),
    };
  }

  function statusBadge(status) {
    const info = statusInfo(status);
    return `<span class="status-pill hatch-status status-${info.className}">${info.icon}<span>${escapeHtml(info.label)}</span></span>`;
  }

  function field(label, id, placeholder, type = "text", options = {}) {
    const value = options.value ? ` value="${escapeHtml(options.value)}"` : "";
    const readonly = options.readonly ? " readonly" : "";
    return `
      <label class="field">
        <span>${label}</span>
        <input id="${id}" type="${type}" placeholder="${placeholder}"${value}${readonly} required />
      </label>
    `;
  }

  function selectField(label, id, options, selected = "") {
    return `
      <label class="field">
        <span>${label}</span>
        <select id="${id}" required>
          <option value="">Select</option>
          ${options.map((option) => `<option${option === selected ? " selected" : ""}>${option}</option>`).join("")}
        </select>
      </label>
    `;
  }

  function textAreaField(label, id, placeholder, value = "") {
    return `
      <label class="field full-field">
        <span>${label}</span>
        <textarea id="${id}" rows="5" placeholder="${placeholder}" required>${escapeHtml(value)}</textarea>
      </label>
    `;
  }

  function choiceField(label, name, options, otherPlaceholder, selected = []) {
    const customChoices = selected.filter((value) => !options.includes(value));
    return `
      <fieldset class="choice-field">
        <legend>${label}</legend>
        <div class="choice-options">
          ${options.map((option) => {
            const isSelected = selected.includes(option);
            return `
            <button class="choice-pill${isSelected ? " selected" : ""}" type="button" name="${name}" value="${escapeHtml(option)}" aria-pressed="${isSelected}" onclick="SkillNestApp.toggleChoice(event, this)">${option}</button>
          `;
          }).join("")}
          ${customChoices.map((value) => `
            <button class="choice-pill custom-choice selected" type="button" name="${name}" value="${escapeHtml(value)}" aria-pressed="true" onclick="SkillNestApp.toggleChoice(event, this)">${escapeHtml(value)} <span class="remove-choice" onclick="SkillNestApp.removeCustomChoice(event, this)">x</span></button>
          `).join("")}
        </div>
        <div class="choice-other-row">
          <input class="choice-other" name="${name}Other" type="text" placeholder="${otherPlaceholder}" />
          <button class="btn secondary small" type="button" onclick="SkillNestApp.addCustomChoice(event, '${name}')">Add</button>
        </div>
      </fieldset>
    `;
  }

  function sentenceTitle(text, fallback) {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean) return fallback;
    const firstSentence = clean.split(/[.!?]/)[0].trim();
    return firstSentence.length > 76 ? `${firstSentence.slice(0, 73)}...` : firstSentence;
  }

  function cleanSentence(text = "") {
    const cleaned = String(text || "")
      .trim()
      .replace(/\s+/g, " ")
      .replace(/^(i\s+want\s+to|i\s+need\s+to|i\s+need|can\s+you|please)\s+/i, "")
      .replace(/\.$/, "");
    if (!cleaned) return "";
    return `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}.`;
  }

  function normalizeTaskText(text = "") {
    return String(text || "")
      .replace(/\bcafé\b/gi, "cafe")
      .replace(/\binstragram\b/gi, "instagram")
      .replace(/\binsta\b/gi, "instagram");
  }

  return {
    escapeHtml,
    tag,
    icon,
    avatarInitials,
    userAvatar,
    systemAvatar,
    statusInfo,
    statusBadge,
    field,
    selectField,
    textAreaField,
    choiceField,
    sentenceTitle,
    cleanSentence,
    normalizeTaskText,
  };
})());
