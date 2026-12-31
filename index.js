/* ST Line Columns: local, reversible, responsive typography. No card or chat edits. */
(() => {
    'use strict';
    const KEY = 'st-line-columns-v1';
    const ID = 'st-line-columns-settings';
    const root = document.documentElement;
    const clamp = value => {
        const n = Number(value);
        return Number.isFinite(n) && n > 0 ? Math.min(25, Math.max(10, Math.round(n))) : 16;
    };
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
    let settings = { enabled: saved.enabled !== false, columns: clamp(saved.columns), mobileOnly: saved.mobileOnly !== false };
    const modern = typeof CSS !== 'undefined' && CSS.supports('container-type: inline-size') && CSS.supports('font-size: 1cqi');
    let observer, mutations, observedChat, frame = 0;
    const observed = new Set();

    function clearFallback() {
        observer?.disconnect();
        mutations?.disconnect();
        for (const el of observed) el.style.removeProperty('--stlc-fallback-width');
        observed.clear();
        observedChat = null;
        root.classList.remove('stlc-fallback');
    }
    function startFallback() {
        if (modern || !settings.enabled || observedChat) return;
        const chat = document.getElementById('chat');
        if (!chat || typeof ResizeObserver !== 'function' || typeof MutationObserver !== 'function') return;
        observedChat = chat;
        root.classList.add('stlc-fallback');
        observer = new ResizeObserver(entries => {
            for (const entry of entries) {
                if (entry.contentRect.width > 0) entry.target.style.setProperty('--stlc-fallback-width', entry.contentRect.width + 'px');
            }
        });
        function sync() {
            frame = 0;
            if (!observedChat) return;
            const current = new Set(chat.querySelectorAll('.mes_text'));
            for (const el of observed) if (!current.has(el)) {
                observer.unobserve(el);
                el.style.removeProperty('--stlc-fallback-width');
                observed.delete(el);
            }
            for (const el of current) if (!observed.has(el)) {
                observed.add(el);
                observer.observe(el);
            }
        }
        mutations = new MutationObserver(records => {
            // Ignore text-only streaming changes.
            if (!records.some(r => [...r.addedNodes, ...r.removedNodes].some(n => n.nodeType === 1 && (n.matches('.mes_text') || n.querySelector('.mes_text'))))) return;
            if (!frame) frame = requestAnimationFrame(sync);
        });
        mutations.observe(chat, {childList:true, subtree:true});
        sync();
    }
    function apply(save = false) {
        root.classList.toggle('stlc-enabled', settings.enabled);
        root.classList.toggle('stlc-all-screens', !settings.mobileOnly);
        root.style.setProperty('--stlc-columns', String(settings.columns));
        if (settings.enabled) startFallback(); else clearFallback();
        if (save) try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch {}
    }
    function init() {
        if (document.getElementById(ID)) return true;
        const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
        if (!container) return false;
        const panel = document.createElement('div');
        panel.id = ID;
        panel.innerHTML = `
            <div class="inline-drawer">
                <div class="inline-drawer-toggle inline-drawer-header">
                    <strong>单行字数调节</strong>
                    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
                </div>
                <div class="inline-drawer-content">
                    <label class="stlc-check"><input type="checkbox" id="stlc-enabled"> 启用字数调节</label>
                    <div class="stlc-label-row"><label for="stlc-slider">每行汉字数</label><output id="stlc-value" for="stlc-slider">16 字</output></div>
                    <input type="range" id="stlc-slider" min="10" max="25" step="1" value="16">
                    <div class="stlc-range-labels"><span>10 字</span><span>25 字</span></div>
                    <label class="stlc-check"><input type="checkbox" id="stlc-mobile"> 仅移动端生效</label>
                    <p class="stlc-note">根据正文实际宽度自动调节字号，不改动状态栏、图片和代码块。</p>
                    <button class="menu_button stlc-reset" type="button">恢复默认 16 字</button>
                </div>
            </div>`;
        container.append(panel);
        const enabled = panel.querySelector('#stlc-enabled');
        const mobile = panel.querySelector('#stlc-mobile');
        const slider = panel.querySelector('#stlc-slider');
        const output = panel.querySelector('#stlc-value');
        function render() {
            enabled.checked = settings.enabled;
            mobile.checked = settings.mobileOnly;
            slider.value = String(settings.columns);
            slider.disabled = !settings.enabled;
            output.textContent = settings.columns + ' 字';
        }
        enabled.addEventListener('change', () => { settings.enabled = enabled.checked; render(); apply(true); });
        mobile.addEventListener('change', () => { settings.mobileOnly = mobile.checked; apply(true); });
        slider.addEventListener('input', () => { settings.columns = clamp(slider.value); render(); apply(true); });
        panel.querySelector('.stlc-reset').addEventListener('click', () => { settings.columns = 16; render(); apply(true); });
        render();
        apply();
        return true;
    }
    function ready() {
        if (init()) return;
        // Wait for clients which build the extensions screen after DOM ready.
        const wait = new MutationObserver(() => { if (init()) wait.disconnect(); });
        wait.observe(document.body, {childList:true, subtree:true});
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, {once:true});
    else ready();
})();
