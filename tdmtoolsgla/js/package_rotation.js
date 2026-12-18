(function () {
    'use strict';

    const NEXT_RUN_KEY = 'tdmPackageRotationNextRunAt';
    const DEFAULT_DAYS = 1;
    const DEFAULT_INTERVAL_MIN = 30;
    const BAG_NUMBERS = [512, 513, 514, 515, 516];
    let isRunning = false;

    function isEnabled() {
        return localStorage.getItem('tdmPackageRotationEnabled') === 'true';
    }

    function getMaxExpireDays() {
        const val = parseFloat(localStorage.getItem('tdmPackageRotationDays'));
        return !Number.isNaN(val) && val > 0 ? val : DEFAULT_DAYS;
    }

    function getIntervalMs() {
        const val = parseInt(localStorage.getItem('tdmPackageRotationInterval'), 10);
        const mins = !Number.isNaN(val) && val >= 5 ? val : DEFAULT_INTERVAL_MIN;
        return mins * 60 * 1000;
    }

    function getSecureHash() {
        const params = new URLSearchParams(window.location.search);
        if (params.get('sh')) {
            return params.get('sh');
        }
        const link = document.querySelector('a[href*="sh="]');
        if (link) {
            try {
                return new URL(link.href, window.location.origin).searchParams.get('sh') || '';
            } catch (e) {
                return '';
            }
        }
        return '';
    }

    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function buildUrl(params) {
        const url = new URL('index.php', window.location.origin + '/game/');
        Object.keys(params).forEach(k => url.searchParams.set(k, params[k]));
        const sh = getSecureHash();
        if (sh && !params.sh) {
            url.searchParams.set('sh', sh);
        }
        return url.toString();
    }

    async function fetchText(url, options) {
        const res = await fetch(url, Object.assign({ credentials: 'same-origin' }, options || {}));
        if (!res.ok) return '';
        return await res.text();
    }

    async function postForm(url, data) {
        const body = new URLSearchParams(data);
        return await fetchText(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body: body.toString()
        });
    }

    async function findEmptySpot(measX, measY) {
        for (const bag of BAG_NUMBERS) {
            const html = await fetchText(buildUrl({ mod: 'inventory', submod: 'loadBag', bag: String(bag) }));
            if (!html) continue;

            const doc = new DOMParser().parseFromString(html, 'text/html');
            const grid = Array.from({ length: 8 }, () => Array(5).fill(false));

            doc.querySelectorAll('[data-item-id]').forEach(el => {
                const x = parseInt(el.getAttribute('data-position-x') || '0', 10);
                const y = parseInt(el.getAttribute('data-position-y') || '0', 10);
                const w = parseInt(el.getAttribute('data-measurement-x') || '1', 10);
                const h = parseInt(el.getAttribute('data-measurement-y') || '1', 10);
                for (let dx = 0; dx < w; dx++) {
                    for (let dy = 0; dy < h; dy++) {
                        if (x + dx >= 1 && x + dx <= 8 && y + dy >= 1 && y + dy <= 5) {
                            grid[x + dx - 1][y + dy - 1] = true;
                        }
                    }
                }
            });

            for (let y = 0; y <= 5 - measY; y++) {
                for (let x = 0; x <= 8 - measX; x++) {
                    let fits = true;
                    for (let dx = 0; dx < measX && fits; dx++) {
                        for (let dy = 0; dy < measY && fits; dy++) {
                            if (grid[x + dx][y + dy]) fits = false;
                        }
                    }
                    if (fits) {
                        return { bag, x: x + 1, y: y + 1 };
                    }
                }
            }
        }
        return null;
    }

    function isGoldOrSkipped(pkgEl) {
        const itemEl = pkgEl.querySelector('[data-content-type]');
        if (!itemEl) return true;
        const contentType = itemEl.getAttribute('data-content-type');
        // Bo qua goi Gold (content-type 14) hoac khong co item-id
        if (contentType === '14' || !itemEl.getAttribute('data-item-id')) return true;
        // Bo qua neu la do soulbound
        if (itemEl.getAttribute('data-soulbound-to')) return true;
        return false;
    }

    function getTimeLeftDays(pkgEl) {
        const ticker = pkgEl.querySelector('[data-ticker-time-left]');
        if (!ticker) return Infinity;
        const sec = parseInt(ticker.getAttribute('data-ticker-time-left') || '0', 10);
        if (Number.isNaN(sec) || sec <= 0) return Infinity;
        return sec / 86400;
    }

    async function rotatePackageItem(pkgEl) {
        const itemEl = pkgEl.querySelector('[data-content-type]');
        const containerEl = itemEl ? itemEl.parentElement : null;
        const containerId = containerEl ? containerEl.getAttribute('data-container-number') : null;
        const itemId = itemEl ? itemEl.getAttribute('data-item-id') : null;
        if (!containerId || !itemId) return false;

        const measX = parseInt(itemEl.getAttribute('data-measurement-x') || '1', 10) || 1;
        const measY = parseInt(itemEl.getAttribute('data-measurement-y') || '1', 10) || 1;
        const amount = parseInt(itemEl.getAttribute('data-amount') || '1', 10) || 1;

        const spot = await findEmptySpot(measX, measY);
        if (!spot) {
            console.warn('[TDM PackageRotation] Khong tim thay o trong trong Inventory.');
            return false;
        }

        // 1. Chuyen item tu Package vao Inventory
        const moveUrl = buildUrl({ mod: 'inventory', submod: 'move' });
        await postForm(moveUrl, {
            from: containerId,
            fromX: '1',
            fromY: '1',
            to: String(spot.bag),
            toX: String(spot.x),
            toY: String(spot.y),
            amount: String(amount)
        });
        await delay(300);

        // 2. Dang ban len Guild Market voi gia ngau nhien nho (2..50)
        const price = Math.floor(Math.random() * 49) + 2;
        const sellUrl = buildUrl({ mod: 'guildMarket', submod: 'sell' });
        await postForm(sellUrl, {
            sell_id: String(itemId),
            preis: String(price),
            dauer: '1',
            sell: '1'
        });
        await delay(350);

        // 3. Huy ban ngay tren Guild Market de item quay ve Package voi han moi
        const gmHtml = await fetchText(buildUrl({ mod: 'guildMarket' }));
        if (gmHtml) {
            const gmDoc = new DOMParser().parseFromString(gmHtml, 'text/html');
            const cancelBtn = gmDoc.querySelector(`input[name="buyid"][value="${itemId}"], form input[value="${itemId}"]`);
            if (cancelBtn && cancelBtn.form) {
                const formData = new FormData(cancelBtn.form);
                const payload = {};
                formData.forEach((v, k) => { payload[k] = String(v); });
                await postForm(buildUrl({ mod: 'guildMarket', submod: 'cancel' }), payload);
            }
        }

        console.log('[TDM PackageRotation] Da lam moi item ID:', itemId);
        return true;
    }

    async function runPackageRotation() {
        if (isRunning || !isEnabled()) return;

        const nextRun = parseInt(localStorage.getItem(NEXT_RUN_KEY) || '0', 10);
        if (Date.now() < nextRun) return;

        isRunning = true;
        try {
            const maxDays = getMaxExpireDays();
            // Sap xep package theo thoi gian het han tang dan
            await postForm(buildUrl({ mod: 'packages', submod: 'sort', page: '1' }), { packageSorting: 'del_asc' });
            await delay(300);

            const html = await fetchText(buildUrl({ mod: 'packages', f: '0', fq: '-1', page: '1' }));
            if (!html) return;

            const doc = new DOMParser().parseFromString(html, 'text/html');
            const items = Array.from(doc.querySelectorAll('.packageItem'));
            let rotated = 0;

            for (const pkgEl of items) {
                if (isGoldOrSkipped(pkgEl)) continue;
                const daysLeft = getTimeLeftDays(pkgEl);
                if (daysLeft > maxDays) break;

                const ok = await rotatePackageItem(pkgEl);
                if (ok) {
                    rotated++;
                    await delay(500);
                }
            }

            if (rotated > 0) {
                console.log('[TDM PackageRotation] Hoan tat lam moi ' + rotated + ' vat pham.');
            }
        } catch (err) {
            console.warn('[TDM PackageRotation] Loi:', err);
        } finally {
            localStorage.setItem(NEXT_RUN_KEY, String(Date.now() + getIntervalMs()));
            isRunning = false;
        }
    }

    setTimeout(runPackageRotation, 3000);
    setInterval(runPackageRotation, 60000);
})();
