(function () {
    'use strict';

    const MAX_LOGS = 500;
    const STORAGE_KEY = 'tdmLogs';
    const originalLog = console.log.bind(console);
    let pendingLines = [];
    let flushTimer = null;

    function formatTime(date) {
        const pad = (n) => String(n).padStart(2, '0');
        return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    }

    function flushLogs() {
        flushTimer = null;
        if (!pendingLines.length || !chrome?.runtime?.id || !chrome?.storage?.local) return;

        const batch = pendingLines.slice();
        pendingLines = [];

        try {
            chrome.storage.local.get([STORAGE_KEY], function (res) {
                if (!chrome?.runtime?.id || chrome.runtime.lastError) return;
                const existing = Array.isArray(res && res[STORAGE_KEY]) ? res[STORAGE_KEY] : [];
                const merged = existing.concat(batch);
                const trimmed = merged.length > MAX_LOGS ? merged.slice(merged.length - MAX_LOGS) : merged;
                try {
                    chrome.storage.local.set({ [STORAGE_KEY]: trimmed });
                } catch (e) {
                    // ignore invalidated context
                }
            });
        } catch (e) {
            // ignore invalidated context
        }
    }

    console.log = function (...args) {
        originalLog(...args);
        try {
            const text = args.map(function (a) {
                if (typeof a === 'string') return a;
                if (a instanceof Error) return a.message || String(a);
                try { return JSON.stringify(a); } catch (e) { return String(a); }
            }).join(' ');
            pendingLines.push(`[${formatTime(new Date())}] ${text}`);
            if (!flushTimer) {
                flushTimer = setTimeout(flushLogs, 400);
            }
        } catch (e) {
            // ignore
        }
    };
})();
