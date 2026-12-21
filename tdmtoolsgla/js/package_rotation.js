(function () {
    'use strict';

    if (window.tdmScheduler && !window.tdmScheduler.isTopFrame()) {
        return;
    }

    const NEXT_RUN_KEY = 'tdmPackageRotationNextRunAt';
    const DEFAULT_DAYS = 1;
    const DEFAULT_INTERVAL_MIN = 30;
    const FALLBACK_BAGS = [512];
    const MAX_RUN_MS = 2 * 60 * 1000;
    const failedContainers = new Set();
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
        const mins = !Number.isNaN(val) && val >= 1 ? val : DEFAULT_INTERVAL_MIN;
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
                const sh = new URL(link.href, window.location.origin).searchParams.get('sh');
                if (sh) return sh;
            } catch (e) {
                // ignore
            }
        }
        const hashInput = document.querySelector('input[name="sh"], input[name="secureHash"]');
        return hashInput ? hashInput.value : '';
    }

    function getCsrfToken(root) {
        const scope = root || document;
        const meta = scope.querySelector('meta[name="csrf-token"]') || document.querySelector('meta[name="csrf-token"]');
        if (meta && meta.getAttribute('content')) {
            return meta.getAttribute('content');
        }
        const input = scope.querySelector('input[name="csrf_token"]') || document.querySelector('input[name="csrf_token"]');
        return (input && input.value) || '';
    }

    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function buildUrl(script, params) {
        const url = new URL('/game/' + script, window.location.origin);
        Object.keys(params || {}).forEach(k => {
            if (params[k] !== undefined && params[k] !== null) {
                url.searchParams.set(k, String(params[k]));
            }
        });
        const sh = getSecureHash();
        if (sh && (!params || !params.sh)) {
            url.searchParams.set('sh', sh);
        }
        return url.toString();
    }

    async function fetchText(url, options) {
        const res = await fetch(url, Object.assign({ credentials: 'same-origin', redirect: 'follow' }, options || {}));
        if (res.url && res.url.includes('lobby.gladiatus')) {
            throw new Error('Session redirected to lobby.');
        }
        if (!res.ok) return '';
        return await res.text();
    }

    async function postForm(url, data, rootForCsrf) {
        const body = new URLSearchParams();
        Object.keys(data || {}).forEach(k => {
            if (data[k] !== undefined && data[k] !== null) {
                body.set(k, String(data[k]));
            }
        });
        const csrfToken = body.get('csrf_token') || getCsrfToken(rootForCsrf);
        const headers = {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'X-Requested-With': 'XMLHttpRequest'
        };
        if (csrfToken) {
            headers['x-csrf-token'] = csrfToken;
            if (!body.get('csrf_token')) {
                body.set('csrf_token', csrfToken);
            }
        }
        return await fetchText(url, {
            method: 'POST',
            headers,
            body: body.toString()
        });
    }

    function parseHtml(html) {
        return new DOMParser().parseFromString(html, 'text/html');
    }

    function parseGold(text) {
        return parseInt(String(text || '').replace(/\D/g, ''), 10) || 0;
    }

    async function getAvailableBags() {
        const extractBags = (doc) => {
            return Array.from(doc.querySelectorAll('#inventory_nav [data-bag-number]'))
                .filter(el => el.getAttribute('data-available') === 'true')
                .map(el => parseInt(el.getAttribute('data-bag-number'), 10))
                .filter(n => !Number.isNaN(n))
                .sort((a, b) => a - b);
        };

        let bags = extractBags(document);
        if (bags.length) return bags;

        const html = await fetchText(buildUrl('index.php', { mod: 'overview' }));
        if (html) {
            bags = extractBags(parseHtml(html));
            if (bags.length) return bags;
        }

        return FALLBACK_BAGS;
    }

    async function findEmptySpot(measX, measY) {
        const bags = await getAvailableBags();
        for (const bag of bags) {
            const html = await fetchText(buildUrl('ajax.php', {
                mod: 'inventory',
                submod: 'loadBag',
                bag: String(bag),
                shopType: '0'
            }));
            if (!html) continue;

            const doc = parseHtml(html);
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
        if (pkgEl.classList.contains('smelting')) return true;
        const itemEl = pkgEl.querySelector('[data-content-type]');
        if (!itemEl) return true;
        const containerEl = itemEl.parentElement;
        const containerId = containerEl ? containerEl.getAttribute('data-container-number') : null;
        if (!containerId) return true;
        const contentType = itemEl.getAttribute('data-content-type') || '';
        const basis = itemEl.getAttribute('data-basis') || '';
        // Bo qua goi Gold (basis 14-* / content-type 14) hoac item da loi truoc do
        if (contentType === '14' || basis === '14' || basis.startsWith('14-')) return true;
        if (failedContainers.has(String(containerId))) return true;
        return false;
    }

    function getTimeLeftDays(pkgEl) {
        const ticker = pkgEl.querySelector('[data-ticker-time-left]');
        if (!ticker) return Infinity;
        // data-ticker-time-left trong Gladiatus tinh bang milliseconds
        const ms = parseInt(ticker.getAttribute('data-ticker-time-left') || '0', 10);
        if (Number.isNaN(ms) || ms <= 0) return Infinity;
        return ms / 86400000;
    }

    function extractMovedItemId(moveText, fallbackSpot, bagHtml) {
        if (moveText) {
            try {
                const json = JSON.parse(moveText);
                if (json && (json.error || json.needsReload)) {
                    return { error: json.error || 'needsReload', itemId: null };
                }
                const id = json?.to?.data?.itemId || json?.itemId || json?.data?.itemId;
                if (id) return { error: null, itemId: String(id) };
            } catch (e) {
                const match = String(moveText).match(/itemId["\s:=]+(-?\d+)/i);
                if (match && match[1]) {
                    return { error: null, itemId: String(match[1]) };
                }
            }
        }
        if (bagHtml && fallbackSpot) {
            const doc = parseHtml(bagHtml);
            const el = doc.querySelector(`[data-item-id][data-position-x="${fallbackSpot.x}"][data-position-y="${fallbackSpot.y}"]`);
            if (el) {
                const id = el.getAttribute('data-item-id');
                if (id) return { error: null, itemId: String(id) };
            }
        }
        return { error: null, itemId: null };
    }

    async function cancelFromMarketDoc(doc, price, itemBasis) {
        if (!doc) return false;
        const table = doc.querySelector('#market_table');
        if (!table) return false;

        const container = table.parentNode || doc;
        const buyIds = Array.from(container.querySelectorAll('input[name="buyid"]'));
        const rows = Array.from(table.querySelectorAll('tr')).filter(tr => tr.querySelector('[data-content-type]'));

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            if (!row.querySelector('[name="cancel"]')) continue;

            const tds = row.querySelectorAll('td');
            const rowPrice = parseGold(tds[2]?.textContent || '0');
            if (rowPrice !== price) continue;

            const rowBasis = row.querySelector('[data-content-type]')?.getAttribute('data-basis') || '';
            if (itemBasis && rowBasis && rowBasis !== itemBasis) continue;

            const buyInput = row.querySelector('input[name="buyid"]') || buyIds[i];
            const buyId = buyInput ? buyInput.getAttribute('value') : '';
            if (!buyId) continue;

            const payload = { buyid: buyId, cancel: 'Cancel' };
            if (buyInput && buyInput.form) {
                new FormData(buyInput.form).forEach((v, k) => {
                    if (k && payload[k] === undefined) {
                        payload[k] = String(v);
                    }
                });
            }

            const cancelRes = await postForm(buildUrl('index.php', { mod: 'guildMarket' }), payload, doc);
            if (!cancelRes) return false;

            const cancelDoc = parseHtml(cancelRes);
            const errBox = cancelDoc.querySelector('#container_infobox, .container_infobox, .error-box');
            if (errBox && errBox.textContent && errBox.textContent.trim().length > 0) {
                console.log('[TDM PackageRotation] Loi khi huy ban:', errBox.textContent.trim().slice(0, 150));
                return false;
            }
            return true;
        }
        return false;
    }

    async function rotatePackageItem(pkgEl) {
        const itemEl = pkgEl.querySelector('[data-content-type]');
        const containerEl = itemEl ? itemEl.parentElement : null;
        const containerId = containerEl ? containerEl.getAttribute('data-container-number') : null;
        const itemBasis = itemEl ? (itemEl.getAttribute('data-basis') || '') : '';
        if (!containerId) return false;

        const negContainerId = '-' + String(Math.abs(parseInt(containerId, 10)));
        const measX = parseInt(itemEl.getAttribute('data-measurement-x') || '1', 10) || 1;
        const measY = parseInt(itemEl.getAttribute('data-measurement-y') || '1', 10) || 1;
        const amount = parseInt(pkgEl.getAttribute('data-amount') || itemEl.getAttribute('data-amount') || '1', 10) || 1;

        const spot = await findEmptySpot(measX, measY);
        if (!spot) {
            console.log('[TDM PackageRotation] Khong tim thay o trong trong Inventory.');
            return false;
        }

        // 1. Chuyen item tu Package vao Inventory qua ajax.php (from la so am)
        const moveRes = await postForm(buildUrl('ajax.php', {
            mod: 'inventory',
            submod: 'move',
            from: negContainerId,
            fromX: '1',
            fromY: '1',
            to: String(spot.bag),
            toX: String(spot.x),
            toY: String(spot.y),
            amount: String(amount),
            a: String(Date.now())
        }), {});
        await delay(300);

        let moved = extractMovedItemId(moveRes, null, null);
        if (moved.error) {
            console.log('[TDM PackageRotation] Loi move tu Package vao Inventory:', moved.error);
            return false;
        }
        if (!moved.itemId) {
            const bagHtml = await fetchText(buildUrl('ajax.php', {
                mod: 'inventory',
                submod: 'loadBag',
                bag: String(spot.bag),
                shopType: '0'
            }));
            moved = extractMovedItemId(null, spot, bagHtml);
        }

        const sellItemId = moved.itemId;
        if (!sellItemId) {
            console.log('[TDM PackageRotation] Khong lay duoc itemId moi sau khi move vao Inventory.');
            return false;
        }

        // 2. Dang ban len Guild Market voi gia ngau nhien nho (2..50)
        const price = Math.floor(Math.random() * 49) + 2;
        const sellHtml = await postForm(buildUrl('index.php', {
            mod: 'guildMarket',
            s: 'p',
            a: String(Date.now())
        }), {
            sellid: String(sellItemId),
            preis: String(price),
            dauer: '1',
            sell_mode: '1',
            anbieten: 'Offer'
        });

        let sellFailed = !sellHtml || sellHtml.length < 100;
        let sellDoc = null;
        if (!sellFailed) {
            sellDoc = parseHtml(sellHtml);
            const infoBox = sellDoc.querySelector('#container_infobox, .container_infobox, .error-box');
            if (infoBox && infoBox.textContent && infoBox.textContent.trim().length > 0) {
                console.log('[TDM PackageRotation] Loi dang ban Guild Market:', infoBox.textContent.trim().slice(0, 150));
                sellFailed = true;
            }
        }

        if (sellFailed) {
            // Thu tra item ve lai Package neu dang ban that bai
            try {
                await postForm(buildUrl('ajax.php', {
                    mod: 'inventory',
                    submod: 'move',
                    from: String(spot.bag),
                    fromX: String(spot.x),
                    fromY: String(spot.y),
                    to: negContainerId,
                    toX: '1',
                    toY: '1',
                    amount: String(amount),
                    a: String(Date.now())
                }), {});
            } catch (e) {
                // ignore
            }
            failedContainers.add(String(containerId));
            return false;
        }

        await delay(300);

        // 3. Huy ban ngay tren Guild Market de item quay ve Package voi han moi
        let canceled = await cancelFromMarketDoc(sellDoc, price, itemBasis);
        if (!canceled) {
            for (let p = 1; p <= 2 && !canceled; p++) {
                const gmHtml = await fetchText(buildUrl('index.php', {
                    mod: 'guildMarket',
                    p: String(p),
                    s: 'p'
                }));
                if (gmHtml) {
                    canceled = await cancelFromMarketDoc(parseHtml(gmHtml), price, itemBasis);
                }
            }
        }

        if (!canceled) {
            console.log('[TDM PackageRotation] Da dang ban nhung chua huy duoc item ID:', sellItemId, 'gia:', price);
            return false;
        }

        console.log('[TDM PackageRotation] Da lam moi item ID:', sellItemId);
        return true;
    }

    function getTotalPackagePages(doc) {
        const paging = doc.querySelector('.paging_numbers');
        if (!paging) return 1;
        const last = Array.from(paging.children).pop();
        return (last && parseInt(last.textContent, 10)) || 1;
    }

    async function runPackageRotation() {
        if (isRunning) return;
        if (!isEnabled()) {
            console.log('[TDM PackageRotation] Dang tat.');
            return;
        }

        const intervalMs = getIntervalMs();
        const nextRun = parseInt(localStorage.getItem(NEXT_RUN_KEY) || '0', 10);
        const waitMs = nextRun - Date.now();
        if (waitMs > 0 && waitMs <= intervalMs) {
            console.log('[TDM PackageRotation] Dang tam nghi, con ' + Math.ceil(waitMs / 1000) + 's.');
            return;
        }

        if (window.tdmScheduler && !window.tdmScheduler.acquire('packageRotation', MAX_RUN_MS + 15000)) {
            console.log('[TDM PackageRotation] Dang cho tac vu khac (' + (window.tdmScheduler.getActiveTask() || 'busy') + ') hoan tat.');
            return;
        }

        isRunning = true;
        window.tdmPackageRotationRunning = true;
        localStorage.setItem(NEXT_RUN_KEY, String(Date.now() + intervalMs));
        const deadline = Date.now() + MAX_RUN_MS;

        try {
            const maxDays = getMaxExpireDays();
            console.log('[TDM PackageRotation] Bat dau quet package (het han <= ' + maxDays + ' ngay)...');
            // Sap xep package theo thoi gian het han tang dan
            await postForm(buildUrl('index.php', { mod: 'packages', submod: 'sort', page: '1' }), {
                packageSorting: 'del_asc'
            });
            await delay(300);

            let totalPages = 1;
            let rotated = 0;

            for (let page = 1; page <= totalPages && Date.now() < deadline; page++) {
                const html = await fetchText(buildUrl('index.php', {
                    mod: 'packages',
                    f: '0',
                    fq: '-1',
                    qry: '',
                    page: String(page),
                    so: 'del_asc'
                }));
                if (!html) break;

                const doc = parseHtml(html);
                if (page === 1) {
                    totalPages = getTotalPackagePages(doc);
                }

                const items = Array.from(doc.querySelectorAll('.packageItem'));
                if (!items.length) break;

                let reachedBeyondMax = false;
                for (const pkgEl of items) {
                    if (Date.now() >= deadline) break;
                    const daysLeft = getTimeLeftDays(pkgEl);
                    if (daysLeft > maxDays) {
                        reachedBeyondMax = true;
                        break;
                    }
                    if (isGoldOrSkipped(pkgEl)) continue;

                    const ok = await rotatePackageItem(pkgEl);
                    if (ok) {
                        rotated++;
                        await delay(400);
                    }
                }

                if (reachedBeyondMax) break;
            }

            if (rotated > 0) {
                console.log('[TDM PackageRotation] Hoan tat lam moi ' + rotated + ' vat pham.');
            } else {
                console.log('[TDM PackageRotation] Khong co vat pham nao can lam moi.');
            }
        } catch (err) {
            console.log('[TDM PackageRotation] Loi:', err && err.message ? err.message : err);
        } finally {
            localStorage.setItem(NEXT_RUN_KEY, String(Date.now() + getIntervalMs()));
            window.tdmPackageRotationRunning = false;
            isRunning = false;
            if (window.tdmScheduler) {
                window.tdmScheduler.release('packageRotation');
            }
        }
    }

    console.log('[TDM PackageRotation] init');
    setTimeout(runPackageRotation, 3000);
    setInterval(runPackageRotation, 60000);
})();
