(function () {
    'use strict';

    if (window.tdmScheduler) return;

    const LOCK_KEY = 'tdmActiveTaskLock';
    const OWNER_ID = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    let localTask = null;

    function readRemoteLock() {
        try {
            const raw = localStorage.getItem(LOCK_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.expiresAt || parsed.expiresAt <= Date.now()) {
                localStorage.removeItem(LOCK_KEY);
                return null;
            }
            return parsed;
        } catch (e) {
            return null;
        }
    }

    function isTopFrame() {
        try {
            return window.top === window.self;
        } catch (e) {
            return false;
        }
    }

    function getActiveTask() {
        if (localTask) return localTask.name;
        if (window.tdmHealRunning) return 'heal';
        if (window.tdmHealScanRunning) return 'healScan';
        if (window.tdmPackageRotationRunning) return 'packageRotation';
        if (window.tdmAutoSellRunning) return 'autoSell';
        const remote = readRemoteLock();
        return remote ? remote.name : null;
    }

    function isLocalBusy(excludeName) {
        if (localTask && localTask.name !== excludeName) {
            if (localTask.expiresAt <= Date.now()) {
                localTask = null;
            } else {
                return true;
            }
        }
        if (excludeName !== 'heal' && window.tdmHealRunning) return true;
        if (excludeName !== 'healScan' && window.tdmHealScanRunning) return true;
        if (excludeName !== 'packageRotation' && window.tdmPackageRotationRunning) return true;
        if (excludeName !== 'autoSell' && window.tdmAutoSellRunning) return true;
        return false;
    }

    function isBusy(excludeName) {
        if (isLocalBusy(excludeName)) return true;

        const remote = readRemoteLock();
        if (remote && remote.owner !== OWNER_ID && remote.name !== excludeName) {
            return true;
        }
        return false;
    }

    function acquire(name, ttlMs) {
        if (!isTopFrame()) return false;
        if (isBusy(name)) return false;

        const expiresAt = Date.now() + (ttlMs || 90000);
        localTask = { name, expiresAt };
        try {
            localStorage.setItem(LOCK_KEY, JSON.stringify({
                name,
                owner: OWNER_ID,
                expiresAt
            }));
        } catch (e) {
            // ignore storage errors
        }
        return true;
    }

    function release(name) {
        if (localTask && (!name || localTask.name === name)) {
            localTask = null;
        }
        try {
            const raw = localStorage.getItem(LOCK_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.owner === OWNER_ID && (!name || parsed.name === name)) {
                localStorage.removeItem(LOCK_KEY);
            }
        } catch (e) {
            // ignore
        }
    }

    window.addEventListener('beforeunload', function () {
        if (localTask) {
            release(localTask.name);
        }
    });

    window.tdmScheduler = {
        isTopFrame,
        isLocalBusy,
        isBusy,
        getActiveTask,
        acquire,
        release
    };
})();
