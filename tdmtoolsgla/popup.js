(function () {
    'use strict';

    const STORAGE_KEY = 'tdmLogs';
    const logBox = document.getElementById('logBox');
    const refreshBtn = document.getElementById('refreshBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const clearBtn = document.getElementById('clearBtn');
    const simulatorBtn = document.getElementById('simulatorBtn');

    if (simulatorBtn) {
        simulatorBtn.addEventListener('click', function () {
            chrome.tabs.create({ url: chrome.runtime.getURL('simulator.html') });
        });
    }

    function renderLogs() {
        chrome.storage.local.get([STORAGE_KEY], function (res) {
            const logs = Array.isArray(res && res[STORAGE_KEY]) ? res[STORAGE_KEY] : [];
            if (!logs.length) {
                logBox.textContent = '(Chưa có log nào)';
                return;
            }
            logBox.textContent = logs.join('\n');
            logBox.scrollTop = logBox.scrollHeight;
        });
    }

    refreshBtn.addEventListener('click', renderLogs);

    downloadBtn.addEventListener('click', function () {
        chrome.storage.local.get([STORAGE_KEY], function (res) {
            const logs = Array.isArray(res && res[STORAGE_KEY]) ? res[STORAGE_KEY] : [];
            const blob = new Blob([logs.join('\n')], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'tdm-log.txt';
            a.click();
            URL.revokeObjectURL(url);
        });
    });

    clearBtn.addEventListener('click', function () {
        chrome.storage.local.set({ [STORAGE_KEY]: [] }, renderLogs);
    });

    renderLogs();
})();
