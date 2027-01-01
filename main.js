const { Plugin, PluginSettingTab, Setting, Notice, setIcon } = require("obsidian");

const SIDES = ["left", "right"];
const TARGETS = ["left", "right", "status"];
const HOVER_CLASS = { left: "hsf-left-hover", right: "hsf-right-hover", status: "hsf-status-hover" };
const BODY_FLAGS = ["hsf-hover-enabled", "hsf-hide-tab-bar", "hsf-hide-status-bar", "hsf-hover-breadcrumbs"];
const ACTIVE_FLAGS = ["hsf-both-collapsed", "hsf-hide-tab-bar-active", "hsf-hide-status-bar-active"];

// Single source of truth for toggles, sliders, bounds, CSS vars, and UI copy.
const SETTING_SPECS = [
  { key: "hideTabBar", type: "toggle", default: true, cls: "hsf-hide-tab-bar", name: "Hide tab bar", desc: "Collapses the top tab bar and mounts sidebar toggles in the active workspace header." },
  { key: "hideStatusBar", type: "toggle", default: true, cls: "hsf-hide-status-bar", name: "Hide status bar", desc: "Collapses the bottom status bar; hover the bottom edge to peek." },
  { key: "hoverBreadcrumbs", type: "toggle", default: true, cls: "hsf-hover-breadcrumbs", name: "Hover reveal breadcrumbs", desc: "Hides note breadcrumbs and the header title until hovered, without resizing the header or moving toggle buttons." },
  { key: "hoverEnabled", type: "toggle", default: true, cls: "hsf-hover-enabled", name: "Enable sidebar hover", desc: "Temporarily reveals collapsed sidebars as flush edge overlays on hover." },
  { key: "hoverRange", type: "slider", default: 20, min: 4, max: 80, step: 2, unit: "px", cssVar: "--hsf-hover-range", name: "Hover edge trigger range (px)" },
  { key: "hoverOpenDelay", type: "slider", default: 0, min: 0, max: 1000, step: 25, unit: "ms", cssVar: "--hsf-hover-open-delay", name: "Hover invoke delay (ms)", desc: "Minimum time the cursor must remain in the edge range before opening." },
  { key: "hoverLinger", type: "slider", default: 50, min: 0, max: 1500, step: 50, unit: "ms", cssVar: "--hsf-hover-linger", name: "Linger duration before closing (ms)" },
  { key: "hoverSpeed", type: "slider", default: 240, min: 0, max: 800, step: 20, unit: "ms", cssVar: "--hsf-hover-speed", name: "Animation speed (ms)" },
  { key: "leftWidth", type: "slider", default: 280, min: 180, max: 500, step: 10, unit: "px", cssVar: "--hsf-left-width", name: "Left hover sidebar width (px)" },
  { key: "rightWidth", type: "slider", default: 280, min: 180, max: 500, step: 10, unit: "px", cssVar: "--hsf-right-width", name: "Right hover sidebar width (px)" },
];

const DEFAULT_SETTINGS = Object.fromEntries(SETTING_SPECS.map((s) => [s.key, s.default]));
const clamp = (v, spec) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(spec.max, Math.max(spec.min, n)) : spec.default;
};

class HoverSidebarController {
  constructor(app, getSettings, onSync) {
    this.app = app;
    this.getSettings = getSettings;
    this.onSync = onSync;
    this.timers = { open: { left: null, right: null, status: null }, close: { left: null, right: null, status: null } };
    this.hovering = { left: false, right: false, status: false };
    this.rafId = null;
    this.splitObserver = null;
    this.onMouseMove = this.handleMouseMove.bind(this);
    this.onWindowBlur = this.handleWindowBlur.bind(this);
  }

  start() {
    this.setupSplitObserver();
    document.addEventListener("mousemove", this.onMouseMove, { passive: true });
    window.addEventListener("blur", this.onWindowBlur);
    this.scheduleSync();
  }

  stop() {
    for (const kind of ["open", "close"]) {
      for (const t of TARGETS) this.clearTimer(kind, t);
    }
    this.hovering = { left: false, right: false, status: false };
    if (this.rafId !== null) { cancelAnimationFrame(this.rafId); this.rafId = null; }
    this.splitObserver?.disconnect();
    this.splitObserver = null;
    document.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("blur", this.onWindowBlur);
    document.body.classList.remove(...Object.values(HOVER_CLASS), ...BODY_FLAGS, ...ACTIVE_FLAGS);
    for (const s of SETTING_SPECS) {
      if (s.cssVar) document.body.style.removeProperty(s.cssVar);
    }
  }

  clearTimer(kind, target) {
    if (this.timers[kind][target] !== null) { clearTimeout(this.timers[kind][target]); this.timers[kind][target] = null; }
  }

  setHovering(target, active) {
    this.clearTimer("open", target);
    this.clearTimer("close", target);
    this.hovering[target] = active;
    document.body.classList.toggle(HOVER_CLASS[target], active);
  }

  handleWindowBlur() {
    const hadHover = TARGETS.some((t) => this.hovering[t]);
    for (const t of TARGETS) this.setHovering(t, false);
    if (hadHover) this.onSync?.();
  }

  setupSplitObserver() {
    this.splitObserver?.disconnect();
    const els = SIDES.map((s) => this.getSplitEl(s)).filter(Boolean);
    if (!els.length) return;
    this.splitObserver = new MutationObserver(() => this.scheduleSync());
    for (const el of els) this.splitObserver.observe(el, { attributes: true, attributeFilter: ["class"] });
  }

  getSplit(side) { return side === "left" ? this.app.workspace.leftSplit : this.app.workspace.rightSplit; }
  getSplitEl(side) { return this.getSplit(side)?.containerEl || document.querySelector(`.workspace-split.mod-${side}-split`); }

  getSplitStates() {
    const states = {};
    for (const side of SIDES) {
      const split = this.getSplit(side);
      const el = this.getSplitEl(side);
      states[side] = Boolean(split?.collapsed || el?.classList.contains("is-sidedock-collapsed"));
    }
    return states;
  }

  toggleBothSidebars() {
    const states = this.getSplitStates();
    const anyOpen = !states.left || !states.right;
    for (const t of TARGETS) this.setHovering(t, false);
    for (const side of SIDES) {
      const split = this.getSplit(side);
      if (!split) continue;
      if (anyOpen) split.collapse?.();
      else split.expand?.();
    }
    this.scheduleSync();
  }

  scheduleSync() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(() => { this.rafId = null; this.syncLayoutState(); });
  }

  syncLayoutState() {
    const settings = this.getSettings();
    const enabled = Boolean(settings.hoverEnabled);
    const states = this.getSplitStates();
    const bothCollapsed = states.left && states.right;
    const hideTabBar = bothCollapsed && Boolean(settings.hideTabBar);
    const statusBarHidden = bothCollapsed && Boolean(settings.hideStatusBar);

    for (const side of SIDES) {
      if (!enabled || !states[side]) this.setHovering(side, false);
    }
    if (!statusBarHidden) this.setHovering("status", false);

    const body = document.body;
    body.classList.toggle("hsf-both-collapsed", bothCollapsed);
    body.classList.toggle(HOVER_CLASS.left, enabled && states.left && this.hovering.left);
    body.classList.toggle(HOVER_CLASS.right, enabled && states.right && this.hovering.right);
    body.classList.toggle("hsf-hide-tab-bar-active", hideTabBar);
    body.classList.toggle("hsf-hide-status-bar-active", statusBarHidden);
    body.classList.toggle(HOVER_CLASS.status, statusBarHidden && this.hovering.status);
    this.onSync?.();
  }

  scheduleEdge(kind, target, delay, active) {
    const other = kind === "open" ? "close" : "open";
    this.clearTimer(other, target);
    if (this.hovering[target] === active || this.timers[kind][target] !== null) return;
    if (delay === 0) { this.hovering[target] = active; this.scheduleSync(); return; }
    this.timers[kind][target] = setTimeout(() => {
      this.timers[kind][target] = null;
      this.hovering[target] = active;
      this.scheduleSync();
    }, delay);
  }

  handleMouseMove(e) {
    if (document.hidden) return;
    const s = this.getSettings();
    const states = this.getSplitStates();
    const { innerWidth: w, innerHeight: h } = window;
    const range = s.hoverRange;

    if (s.hoverEnabled) {
      for (const [side, collapsed, inEdge, inOverlay] of [
        ["left", states.left, e.clientX <= range, this.hovering.left && e.clientX <= s.leftWidth + 16],
        ["right", states.right, e.clientX >= w - range, this.hovering.right && e.clientX >= w - s.rightWidth - 16],
      ]) {
        if (!collapsed) { if (this.hovering[side]) { this.hovering[side] = false; this.scheduleSync(); } continue; }
        const hit = inEdge || inOverlay;
        this.scheduleEdge(hit ? "open" : "close", side, hit ? s.hoverOpenDelay : s.hoverLinger, hit);
      }
    }

    if (document.body.classList.contains("hsf-hide-status-bar-active")) {
      const hit = e.clientY >= h - range || (this.hovering.status && e.clientY >= h - 44);
      this.scheduleEdge(hit ? "open" : "close", "status", hit ? s.hoverOpenDelay : s.hoverLinger, hit);
    }
  }
}

class HoverSidebarFocusSettingTab extends PluginSettingTab {
  display() {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Visibility options")
      .setDesc(
        "All visibility options below only take effect when both sidebars are collapsed. Pop-out windows are unaffected."
      )
      .setHeading();

    let hoverSectionStarted = false;
    for (const spec of SETTING_SPECS) {
      if (spec.key === "hoverEnabled" && !hoverSectionStarted) {
        new Setting(containerEl).setName("Sidebar hover").setHeading();
        hoverSectionStarted = true;
      }
      const row = new Setting(containerEl).setName(spec.name);
      if (spec.desc) row.setDesc(spec.desc);

      if (spec.type === "toggle") {
        row.addToggle((t) => t.setValue(this.plugin.settings[spec.key]).onChange(async (v) => {
          this.plugin.settings[spec.key] = v;
          await this.plugin.saveSettings();
        }));
      } else {
        row.addSlider((sl) => sl.setLimits(spec.min, spec.max, spec.step).setValue(this.plugin.settings[spec.key]).setDynamicTooltip()
          .onChange(async (v) => { this.plugin.settings[spec.key] = v; await this.plugin.saveSettings(); }));
        row.addExtraButton((btn) => btn.setIcon("rotate-ccw").setTooltip(`Reset to ${spec.default}${spec.unit}`)
          .onClick(async () => { this.plugin.settings[spec.key] = spec.default; await this.plugin.saveSettings(); this.display(); }));
      }
    }

    new Setting(containerEl)
      .setName("Reset to defaults")
      .setDesc("Restore all visibility and hover settings to their initial values.")
      .addButton((btn) => btn.setButtonText("Reset").onClick(async () => {
        this.plugin.settings = { ...DEFAULT_SETTINGS };
        await this.plugin.saveSettings();
        this.display();
      }));
  }
}

module.exports = class HoverSidebarFocusPlugin extends Plugin {
  async onload() {
    this.settings = await this.loadSettings();
    this.hoverController = new HoverSidebarController(this.app, () => this.settings, () => this.syncWorkspaceButtons());
    this.addSettingTab(new HoverSidebarFocusSettingTab(this.app, this));
    this.addCommand({ id: "expand-collapse-both-sidebars", name: "Expand/Collapse both sidebars", callback: () => this.hoverController.toggleBothSidebars() });
    this.addCommand({
      id: "toggle-hide-tab-bar",
      name: "Toggle hide tab bar",
      callback: async () => {
        this.settings.hideTabBar = !this.settings.hideTabBar;
        await this.saveSettings();
        new Notice(`Hide tab bar: ${this.settings.hideTabBar ? "on" : "off"}`);
      },
    });

    const sync = () => { this.syncWorkspaceButtons(); this.hoverController?.setupSplitObserver(); this.hoverController?.scheduleSync(); };
    this.registerEvent(this.app.workspace.on("layout-change", sync));
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => this.syncWorkspaceButtons()));

    this.app.workspace.onLayoutReady(() => {
      this.applySettings();
      this.hoverController.start();
      this.syncWorkspaceButtons();
    });
  }

  async loadSettings() {
    const saved = await this.loadData();
    const out = { ...DEFAULT_SETTINGS };
    for (const spec of SETTING_SPECS) {
      if (!(spec.key in (saved || {}))) continue;
      out[spec.key] = spec.type === "toggle" ? Boolean(saved[spec.key]) : clamp(saved[spec.key], spec);
    }
    return out;
  }

  async saveSettings() { await this.saveData(this.settings); this.applySettings(); }

  applySettings() {
    const body = document.body;
    for (const spec of SETTING_SPECS) {
      if (spec.cls) body.classList.toggle(spec.cls, Boolean(this.settings[spec.key]));
      if (spec.cssVar) body.style.setProperty(spec.cssVar, `${this.settings[spec.key]}${spec.unit}`);
    }
    this.hoverController?.scheduleSync();
  }

  onunload() {
    this.hoverController?.stop();
    this.hoverController = null;
    document.querySelectorAll(".hsf-sidebar-btn").forEach((el) => el.remove());
  }

  isPopoutLeaf(leaf) {
    const el = leaf?.view?.containerEl;
    if (!el) return true;
    const win = el.ownerDocument?.defaultView;
    return (win && win !== window) || Boolean(el.closest(".workspace-floating"));
  }

  syncWorkspaceButtons() {
    if (!document.body.classList.contains("hsf-hide-tab-bar-active")) {
      document.querySelectorAll(".hsf-sidebar-btn").forEach((el) => el.remove());
      return;
    }
    const active = this.app.workspace.activeLeaf;
    const leaf = active && !this.isPopoutLeaf(active) ? active : this.app.workspace.getLeavesOfType("markdown").find((l) => !this.isPopoutLeaf(l));
    const header = leaf?.view?.containerEl?.querySelector(".view-header");

    document.querySelectorAll(".hsf-sidebar-btn").forEach((btn) => { if (!header?.contains(btn)) btn.remove(); });
    if (!header) return;

    this.injectButton(header, ".view-header-nav-buttons", "hsf-btn-left", "hsf-sidebar-btn-left", "sidebar-left", "Toggle left sidebar", "app:toggle-left-sidebar", "afterend");
    this.injectButton(header, ".view-actions", "hsf-btn-right", "hsf-sidebar-btn-right", "sidebar-right", "Toggle right sidebar", "app:toggle-right-sidebar", "firstChild");
  }

  injectButton(header, selector, cls, sideCls, icon, label, cmdId, pos) {
    if (header.querySelector(`.${cls}`)) return;
    const anchor = header.querySelector(selector);
    if (!anchor) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `clickable-icon hsf-sidebar-btn ${sideCls} ${cls}`;
    btn.setAttribute("aria-label", label);
    setIcon(btn, icon);
    btn.addEventListener("click", (e) => { e.stopPropagation(); this.app.commands.executeCommandById(cmdId); });
    if (pos === "afterend") anchor.insertAdjacentElement("afterend", btn);
    else anchor.insertBefore(btn, anchor.firstChild);
  }
};
/* nosourcemap */