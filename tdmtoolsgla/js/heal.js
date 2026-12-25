function heal() {
    if (window.tdmScheduler && !window.tdmScheduler.isTopFrame()) {
        return;
    }

    const INVENTORY_SIZE = { width: 8, height: 5 };
    const DEFAULT_TAB_1_BAG = 512;
    const REFILL_COOLDOWN_MS = 60 * 1000;
    const REFILL_CHECKED_AT_KEY = 'tdmHealFoodRefillCheckedAt';
    const MARKET_SCAN_CHECKED_AT_KEY = 'tdmHealFoodMarketScanCheckedAt';
    const MARKET_FOOD_PRICE_MULTIPLIER = getMarketFoodPriceMultiplier();
    const MARKET_SCAN_INTERVAL_MS = getMarketScanIntervalMs();
    const MARKET_FOOD_MIN_GOLD_RESERVE = 5000;

    if (sessionStorage.getItem('autoGoActive') !== 'true') {
        return;
    }

    const enableHeal = localStorage.getItem('healEnabled') === null ? true : localStorage.getItem('healEnabled') === "true";
    const enablePackagesRefill = localStorage.getItem('tdmHealPackagesRefillEnabled') === null ? true : localStorage.getItem('tdmHealPackagesRefillEnabled') === "true";
    const enableShopBuy = localStorage.getItem('tdmHealShopBuyEnabled') === 'true';
    const enableMarketFoodBuy = localStorage.getItem('tdmHealMarketBuyEnabled') === null ? true : localStorage.getItem('tdmHealMarketBuyEnabled') === "true";
    const savedUnderHP = Number(localStorage.getItem('healUnderHP'));
    const underHP = Number.isNaN(savedUnderHP) || savedUnderHP < 1 ? 40 : Math.min(100, savedUnderHP);
    const healTabs = getHealTabs();
    const currentPlayerId = getCurrentPlayerId();
    
    const player = {
        level: Number(document.getElementById("header_values_level")?.textContent?.trim() || 0),
        hp: Number(document.getElementById("header_values_hp_percent")?.textContent?.trim()?.replace(/[^0-9]/g, '') || 100),
        gold: Number(document.getElementById("sstat_gold_val")?.textContent?.trim()?.replace(/\./g, '') || 0),
    };
    
    const mainMenu = {
        overview: document.querySelector('#mainmenu a.menuitem[title="Overview"]'),
    }

    const avatar = document.querySelector('#avatar .ui-droppable');

    async function startHealAndScan() {
        if (enableHeal && !window.location.href.includes("mod=auction") && !window.location.href.includes("mod=training")) {
            console.log('Heal đã được bật tại HP dưới: ' + underHP + ', tabs: ' + healTabs.join(', '));

            if (player.hp < underHP) {
                try {
                    await autoHealViaAjax();
                } catch (error) {
                    console.log('TDM Heal: Lỗi hồi máu qua ajax.php:', error);
                }
            }
        } else {
            console.log('Heal đang tắt');
        }

        if (enableShopBuy || enableMarketFoodBuy) {
            runFoodBuySequence();

            if (!window.tdmHealScanTimer) {
                window.tdmHealScanTimer = setInterval(runFoodBuySequence, MARKET_SCAN_INTERVAL_MS);
            }
        }
    }

    startHealAndScan();

    window.tdmTriggerHeal = async function () {
        if (!enableHeal) {
            return player.hp;
        }
        const liveHp = Number(document.getElementById("header_values_hp_percent")?.textContent?.trim()?.replace(/[^0-9]/g, '') || player.hp);
        if (!Number.isNaN(liveHp)) {
            player.hp = liveHp;
        }
        if (player.hp < underHP) {
            try {
                await autoHealViaAjax();
            } catch (error) {
                console.log('TDM Heal: Lỗi hồi máu qua ajax.php:', error);
            }
        }
        return player.hp;
    };

    function delay(ms) {
        return new Promise(function (resolve) {
            setTimeout(resolve, ms);
        });
    }

    function getBagNumberForTab(tabNumber) {
        const tabs = document.querySelectorAll('#inventory_nav .awesome-tabs[data-bag-number], #inventory_nav [data-bag-number]');
        const tabEl = tabs[tabNumber - 1];
        if (tabEl) {
            if (tabEl.getAttribute('data-available') === 'false') {
                return null;
            }
            const bag = parseInt(tabEl.getAttribute('data-bag-number'), 10);
            if (!Number.isNaN(bag) && bag > 0) {
                return bag;
            }
        }
        return 511 + tabNumber;
    }

    function updateHpFromAjaxHeader(result) {
        const health = result && result.header && result.header.health;
        if (!health) {
            return;
        }
        let nextPercent = null;
        if (health.percent !== undefined && health.percent !== null) {
            nextPercent = parseInt(String(health.percent).replace(/[^0-9]/g, ''), 10);
        } else if (health.value !== undefined && health.maxValue) {
            nextPercent = Math.floor((Number(health.value) / Number(health.maxValue)) * 100);
        }
        if (nextPercent !== null && !Number.isNaN(nextPercent)) {
            player.hp = nextPercent;
            const hpNode = document.getElementById('header_values_hp_percent');
            if (hpNode) {
                hpNode.textContent = nextPercent + '%';
            }
        }
    }

    async function eatFoodViaAjax(bag, itemEl) {
        const fromX = itemEl.dataset.positionX || String(Math.floor(parseInt(itemEl.style.left || '0', 10) / 32) + 1);
        const fromY = itemEl.dataset.positionY || String(Math.floor(parseInt(itemEl.style.top || '0', 10) / 32) + 1);
        const result = await gameMove({
            mod: 'inventory',
            submod: 'move',
            from: bag,
            fromX,
            fromY,
            to: 8,
            toX: 1,
            toY: 1,
            amount: 1,
            doll: 1,
        });

        if (!result || result.error) {
            return false;
        }

        updateHpFromAjaxHeader(result);
        console.log('✅ Đã ăn food qua ajax.php từ túi ' + bag + ', HP hiện tại: ' + player.hp + '%');
        return true;
    }

    async function tryEatFromBags(bags) {
        let ateCount = 0;

        for (const bag of bags) {
            if (!bag || player.hp >= underHP || ateCount >= 5) {
                break;
            }

            let bagState = await loadInventoryBag(bag);
            while (bagState && !bagState.isUnavailable && player.hp < underHP && ateCount < 5) {
                const foodEl = bagState.elements.find(isHealInventoryItem);
                if (!foodEl) {
                    break;
                }

                const ok = await eatFoodViaAjax(bag, foodEl);
                if (!ok) {
                    break;
                }

                ateCount += 1;
                if (player.hp >= underHP || ateCount >= 5) {
                    break;
                }

                await delay(250);
                bagState = await loadInventoryBag(bag);
            }
        }

        return ateCount;
    }

    async function autoHealViaAjax() {
        if (window.tdmHealRunning) {
            return;
        }
        if (window.tdmScheduler) {
            const waitDeadline = Date.now() + 15000;
            while (!window.tdmScheduler.acquire('heal', 60000)) {
                if (Date.now() >= waitDeadline) {
                    console.log('TDM Heal: Het thoi gian cho tac vu khac (' + (window.tdmScheduler.getActiveTask() || 'busy') + '), bo qua luot heal nay.');
                    return;
                }
                await delay(300);
            }
        }
        window.tdmHealRunning = true;

        try {
            const bags = healTabs
                .map(getBagNumberForTab)
                .filter(Boolean);

            let ate = bags.length ? await tryEatFromBags(bags) : 0;

            if (ate === 0 && player.hp < underHP) {
                if (enablePackagesRefill) {
                    console.log('❌ Không có food ở các tab đã chọn. Thử lấy food từ packages vào tab 1.');
                    const refilled = await refillFoodFromPackages();
                    if (refilled) {
                        await delay(250);
                        ate += await tryEatFromBags([getTab1BagNumber()]);
                    }
                } else {
                    console.log('TDM Heal: Tự lấy thức ăn từ Packages đang tắt.');
                }

                if (ate === 0 && player.hp < underHP && enableShopBuy) {
                    console.log('TDM Heal: Thử mua thức ăn ở cửa hàng General goods vào tab 1.');
                    const bought = await buyFoodFromShop(true);
                    if (bought) {
                        await delay(250);
                        ate += await tryEatFromBags([getTab1BagNumber()]);
                    }
                }
            }

            if (ate > 0 && window.location.href.includes('mod=overview')) {
                setTimeout(function () {
                    window.location.reload();
                }, 400);
            }
        } finally {
            window.tdmHealRunning = false;
            if (window.tdmScheduler) {
                window.tdmScheduler.release('heal');
            }
        }
    }

    function getHealTabs() {
        if (!localStorage.getItem('healTabs')) {
            return [5, 4, 1];
        }

        try {
            const savedTabs = JSON.parse(localStorage.getItem('healTabs'));

            if (!Array.isArray(savedTabs)) {
                return [5, 4, 1];
            }

            return savedTabs
                .map(function (tab) {
                    return Number(tab);
                })
                .filter(function (tab, index, tabs) {
                    return tab >= 1 && tab <= 5 && tabs.indexOf(tab) === index;
                });
        } catch (error) {
            return [5, 4, 1];
        }
    }

    function getMarketScanIntervalMs() {
        const savedInterval = Number(localStorage.getItem('tdmHealMarketScanIntervalMinutes'));
        const intervalMinutes = Number.isNaN(savedInterval) ? 10 : Math.max(1, savedInterval);

        return intervalMinutes * 60 * 1000;
    }

    function getMarketFoodPriceMultiplier() {
        const savedMultiplier = Number(localStorage.getItem('tdmHealMarketFoodPriceMultiplier'));

        return Number.isNaN(savedMultiplier) ? 1.2 : Math.max(0.1, savedMultiplier);
    }

    function getItemType(item) {
        const basis = item.dataset.basis || '';
        return basis.split('-')[0] || item.dataset.contentType || '';
    }

    function getItemTooltip(item) {
        return (item.getAttribute('data-tooltip') || '').toLowerCase();
    }

    function getCurrentPlayerId() {
        const scriptText = Array.from(document.scripts).map(function (script) {
            return script.textContent || '';
        }).join('\n');
        const playerIdMatch = scriptText.match(/\bplayerId\s*=\s*["']?(\d+)["']?/);

        return playerIdMatch ? playerIdMatch[1] : '';
    }

    function isSoulboundItem(item) {
        const soulboundTo = item.dataset.soulboundTo || '';

        if (soulboundTo) {
            return !currentPlayerId || soulboundTo !== currentPlayerId;
        }

        return getItemTooltip(item).includes('soul bound to:');
    }

    function isHealingFoodTooltip(tooltip) {
        return tooltip.includes('using: heals') ||
            tooltip.includes('heals ') ||
            tooltip.includes('healing') ||
            tooltip.includes('health') ||
            tooltip.includes('life points');
    }

    function isHealInventoryItem(item) {
        if (!item || getItemType(item) !== '7') {
            return false;
        }

        if (isSoulboundItem(item)) {
            return false;
        }

        const utilityUsables = ['7-23', '7-24', '7-25', '7-26', '7-27', '7-29', '7-31'];
        if (utilityUsables.includes(item.dataset.basis || '')) {
            return false;
        }

        return isHealingFoodTooltip(getItemTooltip(item));
    }

    function findHealItemInInventory() {
        return Array.from(document.querySelectorAll('#inv .ui-draggable.ui-droppable'))
            .find(isHealInventoryItem) || null;
    }

    function getSecureHash() {
        const queryHash = new URLSearchParams(window.location.search).get('sh');
        if (queryHash) {
            return queryHash;
        }

        const inputHash = document.querySelector('input[name="sh"]');
        if (inputHash && inputHash.value) {
            return inputHash.value;
        }

        const hashSource = document.querySelector('a[href*="sh="], form[action*="sh="]');
        const source = hashSource && (hashSource.getAttribute('href') || hashSource.getAttribute('action'));
        const hashMatch = source && source.match(/[?&]sh=([^&]+)/);

        return hashMatch ? hashMatch[1] : '';
    }

    function buildGameUrl(file, params) {
        const sh = getSecureHash();
        const query = new URLSearchParams();

        Object.keys(params).forEach(function (key) {
            if (params[key] !== undefined && params[key] !== null) {
                query.set(key, params[key]);
            }
        });

        if (sh && !query.has('sh')) {
            query.set('sh', sh);
        }

        return `${file}?${query.toString()}`;
    }

    async function gameGet(file, params) {
        const response = await fetch(buildGameUrl(file, params), {
            credentials: 'same-origin',
        });
        const text = await response.text();

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${text.slice(0, 120)}`);
        }

        return text;
    }

    async function gameMove(params) {
        const response = await fetch(buildGameUrl('ajax.php', Object.assign({
            a: Date.now(),
        }, params)), {
            credentials: 'same-origin',
            redirect: 'follow',
        });
        const text = await response.text();

        if (response.url && response.url.includes('lobby.gladiatus')) {
            throw new Error('Game redirect sang lobby. Hay reload trang roi thu lai.');
        }

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${text.slice(0, 120)}`);
        }

        try {
            return JSON.parse(text);
        } catch (error) {
            return text;
        }
    }

    function parseHtml(html) {
        return new DOMParser().parseFromString(html, 'text/html');
    }

    function getGridItems(container) {
        return Array.from(container.querySelectorAll('.ui-draggable')).map(function (item) {
            return {
                x: Math.floor(parseInt(item.style.left || item.dataset.positionX || '0', 10) / 32),
                y: Math.floor(parseInt(item.style.top || item.dataset.positionY || '0', 10) / 32),
                w: parseInt(item.dataset.measurementX || '1', 10),
                h: parseInt(item.dataset.measurementY || '1', 10),
            };
        }).filter(function (item) {
            return !Number.isNaN(item.x) && !Number.isNaN(item.y) && item.w > 0 && item.h > 0;
        });
    }

    function createGrid(width, height, items) {
        const grid = [];

        for (let y = 0; y < height; y++) {
            grid[y] = [];
            for (let x = 0; x < width; x++) {
                grid[y][x] = false;
            }
        }

        items.forEach(function (item) {
            for (let y = 0; y < item.h; y++) {
                for (let x = 0; x < item.w; x++) {
                    if (grid[item.y + y] && grid[item.y + y][item.x + x] !== undefined) {
                        grid[item.y + y][item.x + x] = true;
                    }
                }
            }
        });

        return grid;
    }

    function getGridSize(container, fallback) {
        const style = container.getAttribute('style') || '';
        const widthMatch = style.match(/width\s*:\s*(\d+)px/i);
        const heightMatch = style.match(/height\s*:\s*(\d+)px/i);
        const width = widthMatch ? Math.floor(parseInt(widthMatch[1], 10) / 32) : fallback.width;
        const height = heightMatch ? Math.floor(parseInt(heightMatch[1], 10) / 32) : fallback.height;

        return { width, height };
    }

    function findGridSpot(width, height, grid) {
        for (let y = 0; y <= grid.length - height; y++) {
            for (let x = 0; x <= grid[0].length - width; x++) {
                let fits = true;

                for (let itemY = 0; itemY < height && fits; itemY++) {
                    for (let itemX = 0; itemX < width; itemX++) {
                        if (grid[y + itemY][x + itemX]) {
                            fits = false;
                            break;
                        }
                    }
                }

                if (fits) {
                    return { x, y };
                }
            }
        }

        return null;
    }

    function getTab1BagNumber() {
        const tab = document.querySelector('#inventory_nav .awesome-tabs[data-bag-number], #inventory_nav [data-bag-number]');
        const bag = tab && parseInt(tab.getAttribute('data-bag-number'), 10);

        return Number.isNaN(bag) || !bag ? DEFAULT_TAB_1_BAG : bag;
    }

    async function loadInventoryBag(bag) {
        const html = await gameGet('ajax.php', {
            mod: 'inventory',
            submod: 'loadBag',
            bag,
            shopType: 0,
        });
        const doc = parseHtml(`<div>${html}</div>`);
        const container = doc.querySelector('#inv') || doc.body;
        const isUnavailable = container.classList.contains('unavailable');
        const size = getGridSize(container, INVENTORY_SIZE);
        const items = isUnavailable ? [] : getGridItems(container);
        const elements = isUnavailable ? [] : Array.from(container.querySelectorAll('.ui-draggable'));

        return {
            bag,
            size,
            isUnavailable,
            elements,
            grid: createGrid(size.width, size.height, items),
        };
    }

    function getPackagePageNumbers(root) {
        const pageRoot = root || document;
        const pages = Array.from(pageRoot.querySelectorAll('.pagination .paging_numbers a, .pagination .paging_numbers_current'))
            .map(function (page) {
                return parseInt(page.textContent.trim(), 10);
            })
            .filter(function (page) {
                return !Number.isNaN(page) && page > 0;
            });

        Array.from(pageRoot.querySelectorAll('.pagination a[href*="page="]')).forEach(function (link) {
            const matches = link.getAttribute('href').match(/(?:[?&])page=(\d+)/g) || [];
            matches.forEach(function (match) {
                const page = parseInt(match.replace(/^\D+/, ''), 10);
                if (!Number.isNaN(page) && page > 0) {
                    pages.push(page);
                }
            });
        });

        const maxPage = pages.length ? Math.max.apply(null, pages) : 1;
        const pageNumbers = [];
        for (let page = 1; page <= maxPage; page++) {
            pageNumbers.push(page);
        }

        return pageNumbers;
    }

    function getPackageItemData(packageItem) {
        const item = packageItem.querySelector('[data-content-type]');
        const input = packageItem.querySelector('input[value]');

        if (!item) {
            return null;
        }

        const basis = item.dataset.basis || '';
        const contentType = item.dataset.contentType || '';
        const itemType = basis.split('-')[0] || contentType;
        const inputContainerId = input && input.value;
        const dataContainerId = item.dataset.containerNumber || packageItem.dataset.containerNumber;
        const containerId = inputContainerId || dataContainerId;

        if (!containerId || !itemType) {
            return null;
        }

        return {
            containerId: String(containerId).replace(/^-/, ''),
            itemType,
            basis,
            tooltip: item.getAttribute('data-tooltip') || '',
            soulboundTo: item.dataset.soulboundTo || '',
            amount: parseInt(item.dataset.amount || '1', 10) || 1,
            width: parseInt(item.dataset.measurementX || '1', 10) || 1,
            height: parseInt(item.dataset.measurementY || '1', 10) || 1,
        };
    }

    function isFoodPackageItem(item) {
        if (!item || item.itemType !== '7') {
            return false;
        }

        if (item.soulboundTo) {
            if (!currentPlayerId || item.soulboundTo !== currentPlayerId) {
                return false;
            }
        } else if ((item.tooltip || '').toLowerCase().includes('soul bound to:')) {
            return false;
        }

        const utilityUsables = ['7-23', '7-24', '7-25', '7-26', '7-27', '7-29', '7-31'];
        if (utilityUsables.includes(item.basis)) {
            return false;
        }

        const tooltip = item.tooltip.toLowerCase();
        return isHealingFoodTooltip(tooltip);
    }

    async function findFoodPackageItem() {
        const packageParams = {
            mod: 'packages',
            page: 1,
            f: '7',
            fq: '-1',
            qry: '',
        };
        const firstPageHtml = await gameGet('index.php', packageParams);
        const firstPageDoc = parseHtml(firstPageHtml);
        const pages = getPackagePageNumbers(firstPageDoc);

        for (const page of pages) {
            let doc = firstPageDoc;

            if (page !== 1) {
                const html = await gameGet('index.php', Object.assign({}, packageParams, {
                    page,
                }));
                doc = parseHtml(html);
            }

            const food = Array.from(doc.querySelectorAll('#packages .packageItem, .packageItem'))
                .map(getPackageItemData)
                .filter(Boolean)
                .find(isFoodPackageItem);

            if (food) {
                return food;
            }
        }

        return null;
    }

    async function refillFoodFromPackages() {
        const lastCheckedAt = Number(sessionStorage.getItem(REFILL_CHECKED_AT_KEY) || '0');
        if (Date.now() - lastCheckedAt < REFILL_COOLDOWN_MS) {
            console.log('TDM Heal: Vừa kiểm tra packages, chờ thêm trước khi thử lại.');
            return;
        }

        try {
            const bag = getTab1BagNumber();
            const bagState = await loadInventoryBag(bag);

            if (bagState.isUnavailable) {
                sessionStorage.setItem(REFILL_CHECKED_AT_KEY, String(Date.now()));
                console.log('TDM Heal: Tab 1 đang bị unavailable, không thể lấy đồ ăn từ packages.');
                return;
            }

            const food = await findFoodPackageItem();

            if (!food) {
                sessionStorage.setItem(REFILL_CHECKED_AT_KEY, String(Date.now()));
                console.log('TDM Heal: Không tìm thấy food usable trong packages.');
                return;
            }

            const spot = findGridSpot(food.width, food.height, bagState.grid);
            if (!spot) {
                sessionStorage.setItem(REFILL_CHECKED_AT_KEY, String(Date.now()));
                console.log('TDM Heal: Tab 1 không có ô trống cho food ' + food.width + 'x' + food.height + '.');
                return;
            }

            const moved = await gameMove({
                mod: 'inventory',
                submod: 'move',
                from: `-${food.containerId}`,
                fromX: 1,
                fromY: 1,
                to: bag,
                toX: spot.x + 1,
                toY: spot.y + 1,
                amount: food.amount,
            });

            if (moved && moved.error) {
                console.log('TDM Heal: Lỗi lấy food từ packages:', moved);
                return;
            }

            sessionStorage.removeItem(REFILL_CHECKED_AT_KEY);
            console.log('TDM Heal: Đã lấy food từ packages vào tab 1.');
            return true;
        } catch (error) {
            console.log('TDM Heal: Lỗi refill food từ packages:', error);
            return false;
        }
    }

    function parseGoldValue(value) {
        if (value === null || value === undefined) {
            return 0;
        }

        const normalizedValue = String(value).trim().toLowerCase();
        if (!normalizedValue) {
            return 0;
        }

        const multiplier = normalizedValue.endsWith('k') ? 1000 :
            normalizedValue.endsWith('m') ? 1000000 : 1;
        const numericValue = Number(normalizedValue
            .replace(/[km]$/i, '')
            .replace(/[^\d]/g, ''));

        return Number.isFinite(numericValue) ? numericValue * multiplier : 0;
    }

    function parseHealValue(tooltip) {
        const match = String(tooltip || '').match(/heals\s+([\d.]+)\s+(?:of\s+)?life/i);
        return match ? parseGoldValue(match[1]) : 0;
    }

    function getMarketPageNumbers(root) {
        const pageRoot = root || document;
        const pages = Array.from(pageRoot.querySelectorAll('.pagination .paging_numbers a, .pagination .paging_numbers_current'))
            .map(function (page) {
                return parseInt(page.textContent.trim(), 10);
            })
            .filter(function (page) {
                return !Number.isNaN(page) && page > 0;
            });

        Array.from(pageRoot.querySelectorAll('.pagination a[href*="p="], a[href*="page="]')).forEach(function (link) {
            const href = link.getAttribute('href') || '';
            const matches = href.match(/(?:[?&])(?:p|page)=(\d+)/g) || [];
            matches.forEach(function (match) {
                const page = parseInt(match.replace(/^\D+/, ''), 10);
                if (!Number.isNaN(page) && page > 0) {
                    pages.push(page);
                }
            });
        });

        const maxPage = pages.length ? Math.max.apply(null, pages) : 1;
        const pageNumbers = [];
        for (let page = 1; page <= maxPage; page++) {
            pageNumbers.push(page);
        }

        return pageNumbers;
    }

    function getMarketItemData(row) {
        if (!row) return null;
        const prev = row.previousElementSibling;
        const item = row.querySelector('[data-content-type]');
        const buyIdInput = row.querySelector('input[name="buyid"]')
            || (prev && prev.matches('input[name="buyid"]') ? prev : null);
        const form = row.querySelector('form[name="buyForm"]')
            || (prev && prev.matches('form[name="buyForm"]') ? prev : null)
            || row;

        const buyId = (buyIdInput && buyIdInput.value) || (item && item.dataset.itemId) || '';
        if (!item || !buyId) {
            return null;
        }

        const basis = item.dataset.basis || '';
        const itemType = basis.split('-')[0] || item.dataset.contentType || '';
        const tooltip = item.getAttribute('data-tooltip') || '';
        const cells = row.querySelectorAll('td');
        const price = cells.length >= 3 ? parseGoldValue(cells[2].textContent) : 0;
        const healValue = parseHealValue(tooltip);

        const buyIdVal = (buyIdInput && buyIdInput.value) || (item && item.dataset.itemId) || '';
        return {
            form,
            buyId: buyIdVal,
            fields: getMarketBuyFields(form, buyIdVal),
            itemType,
            basis,
            tooltip,
            soulboundTo: item.dataset.soulboundTo || '',
            price,
            healValue,
            maxPrice: Math.floor(healValue * MARKET_FOOD_PRICE_MULTIPLIER),
        };
    }

    function getMarketBuyFields(form, buyId) {
        const fields = {
            buyid: buyId,
            qry: '',
            seller: '',
            f: '7',
            fl: '0',
            fq: '-1',
            s: 'p',
            p: '1',
            buy: 'Buy',
        };

        Array.from(form.querySelectorAll('input[name]')).forEach(function (input) {
            fields[input.name] = input.value || '';
        });
        if (!fields.csrf_token) {
            const csrfInput = (form.ownerDocument && form.ownerDocument.querySelector('input[name="csrf_token"]'))
                || document.querySelector('input[name="csrf_token"]');
            if (csrfInput && csrfInput.value) {
                fields.csrf_token = csrfInput.value;
            }
        }
        fields.buyid = fields.buyid || buyId;
        fields.buy = fields.buy || 'Buy';

        return fields;
    }

    function isMarketFoodItem(item) {
        if (!item || item.itemType !== '7') {
            return false;
        }

        if (item.soulboundTo || String(item.tooltip || '').toLowerCase().includes('soul bound to:')) {
            return false;
        }

        const utilityUsables = ['7-23', '7-24', '7-25', '7-26', '7-27', '7-29', '7-31'];
        if (utilityUsables.includes(item.basis)) {
            return false;
        }

        const maxGoldPerHpRaw = localStorage.getItem('tdmHealMarketMaxGoldPerHp');
        const maxGoldPerHp = maxGoldPerHpRaw !== null ? Number(maxGoldPerHpRaw) : 0.5;
        const priceMultiplierRaw = localStorage.getItem('tdmHealMarketBuyPriceMultiplier');
        const priceMultiplier = priceMultiplierRaw !== null ? Number(priceMultiplierRaw) : 1.2;

        if (item.healValue <= 0 || item.price <= 0) {
            return false;
        }

        const byMultiplier = priceMultiplier > 0 && item.price <= item.maxPrice;
        const byGoldPerHp = maxGoldPerHp > 0 && (item.price / item.healValue) <= maxGoldPerHp;
        return byMultiplier || byGoldPerHp;
    }

    function getSortedMarketFoodItems(root) {
        return Array.from(root.querySelectorAll('#market_table tr'))
            .map(getMarketItemData)
            .filter(isMarketFoodItem)
            .sort(function (left, right) {
                const leftRatio = left.price / left.healValue;
                const rightRatio = right.price / right.healValue;
                return leftRatio - rightRatio || right.healValue - left.healValue;
            });
    }

    async function loadMarketFoodPage(page, marketParams, firstPageDoc) {
        if (page === 1) {
            return firstPageDoc;
        }

        const html = await gameGet('index.php', Object.assign({}, marketParams, {
            p: page,
        }));

        return parseHtml(html);
    }

    async function buyFoodFromMarket() {
        const lastMarketScanAt = Number(localStorage.getItem(MARKET_SCAN_CHECKED_AT_KEY) || '0');
        const marketElapsed = Date.now() - lastMarketScanAt;
        if (marketElapsed < MARKET_SCAN_INTERVAL_MS) {
            const remainSec = Math.max(1, Math.ceil((MARKET_SCAN_INTERVAL_MS - marketElapsed) / 1000));
            console.log('TDM Heal: Vừa quét market tìm food, còn ' + remainSec + 's trước khi thử lại.');
            return false;
        }

        localStorage.setItem(MARKET_SCAN_CHECKED_AT_KEY, String(Date.now()));

        if (player.gold <= MARKET_FOOD_MIN_GOLD_RESERVE) {
            console.log('TDM Heal: Gold hiện tại không đủ hoặc dưới mức giữ lại ' + MARKET_FOOD_MIN_GOLD_RESERVE + '.');
            return false;
        }

        const marketParams = {
            mod: 'market',
            fl: '0',
            fq: '-1',
            f: '7',
            qry: '',
            seller: '',
            s: 'p',
            p: 1,
        };
        const firstPageHtml = await gameGet('index.php', marketParams);
        const csrfMatch = String(firstPageHtml).match(/name=["']csrf_token["'][^>]*value=["']([^"']+)["']/i)
            || String(firstPageHtml).match(/value=["']([^"']+)["'][^>]*name=["']csrf_token["']/i);
        const pageCsrfToken = csrfMatch ? csrfMatch[1] : '';
        const firstPageDoc = parseHtml(firstPageHtml);
        const pages = getMarketPageNumbers(firstPageDoc);
        let remainingGold = player.gold - MARKET_FOOD_MIN_GOLD_RESERVE;
        let bought = 0;
        let spent = 0;
        let foundValidFood = false;

        for (const page of pages) {
            if (remainingGold <= 0) {
                break;
            }

            const doc = await loadMarketFoodPage(page, marketParams, firstPageDoc);
            const foods = getSortedMarketFoodItems(doc);

            if (!foods.length) {
                const rows = Array.from(doc.querySelectorAll('#market_table tr'));
                const itemsCount = doc.querySelectorAll('#market_table [data-content-type]').length;
                const firstRowWithItem = rows.find(r => r.querySelector('[data-content-type]'));
                const sample = firstRowWithItem ? getMarketItemData(firstRowWithItem) : null;
                console.log('TDM Heal: Page market ' + page + ' không có food hợp lệ (rows=' + rows.length + ', items=' + itemsCount + ', sample=' + (sample ? `type=${sample.itemType},price=${sample.price},heal=${sample.healValue}` : 'null') + ').');
                continue;
            }

            foundValidFood = true;
            console.log('TDM Heal: Đang xử lý page market ' + page + ', tìm thấy ' + foods.length + ' food hợp lệ.');

            for (const food of foods) {
                if (food.price > remainingGold) {
                    continue;
                }

                if (!food.fields.csrf_token && pageCsrfToken) {
                    food.fields.csrf_token = pageCsrfToken;
                }
                await buyMarketItem(food);
                bought++;
                spent += food.price;

                remainingGold -= food.price;

                console.log('TDM Heal: Đã mua food market buyid ' + food.buyId + ', heal ' + food.healValue + ', giá ' + food.price + '.');

                if (remainingGold <= 0) {
                    break;
                }
            }
        }

        if (!bought) {
            if (foundValidFood) {
                console.log('TDM Heal: Có food market hợp lệ nhưng không đủ gold sau khi giữ lại ' + MARKET_FOOD_MIN_GOLD_RESERVE + '. Gold hiện tại: ' + player.gold + '.');
            } else {
                console.log('TDM Heal: Không có food market nào hợp lệ.');
            }
            return false;
        }

        console.log('TDM Heal: Đã mua ' + bought + ' food market, tổng giá ' + spent + ', gold còn lại ước tính ' + (remainingGold + MARKET_FOOD_MIN_GOLD_RESERVE) + '.');
        return true;
    }

    async function buyMarketItem(item) {
        const formData = new URLSearchParams();
        Object.keys(item.fields).forEach(function (key) {
            formData.set(key, item.fields[key]);
        });

        const action = item.form.getAttribute('action')
            || item.form.ownerDocument?.querySelector('form[name="buyForm"]')?.getAttribute('action')
            || buildGameUrl('index.php', { mod: 'market' });
        console.log('TDM Heal POST:', action, 'buyid=' + item.buyId, 'csrf=' + (item.fields.csrf_token ? 'yes' : 'no'));
        const response = await fetch(action, {
            method: 'POST',
            body: formData,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            },
            credentials: 'same-origin',
            redirect: 'follow',
        });
        const text = await response.text();

        if (response.url && response.url.includes('lobby.gladiatus')) {
            throw new Error('Game redirect sang lobby. Hay reload trang roi thu lai.');
        }

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${text.slice(0, 120)}`);
        }

        return text;
    }

    async function buyFoodFromShop(forceImmediate = false) {
        if (!forceImmediate) {
            const lastShopScanAt = Number(localStorage.getItem('tdmHealShopScanCheckedAt') || '0');
            const shopElapsed = Date.now() - lastShopScanAt;
            if (shopElapsed < MARKET_SCAN_INTERVAL_MS) {
                const remainSec = Math.max(1, Math.ceil((MARKET_SCAN_INTERVAL_MS - shopElapsed) / 1000));
                console.log('TDM Heal: Vừa quét shop tìm food, còn ' + remainSec + 's trước khi thử lại.');
                return false;
            }
        }
        console.log('TDM Heal: Bắt đầu quét cửa hàng General goods tìm food...');

        const sh = new URLSearchParams(window.location.search).get('sh') || '';
        const targetBag = getTab1BagNumber();
        const bagState = await loadInventoryBag(targetBag);
        if (!bagState || bagState.isUnavailable) {
            return false;
        }

        const grid = Array.from({ length: 8 }, function () { return Array(5).fill(false); });
        bagState.elements.forEach(function (el) {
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

        const emptySpots = [];
        for (let y = 0; y < 5; y++) {
            for (let x = 0; x < 8; x++) {
                if (!grid[x][y]) {
                    emptySpots.push({ x: x + 1, y: y + 1 });
                }
            }
        }
        if (!emptySpots.length) {
            localStorage.setItem('tdmHealShopScanCheckedAt', String(Date.now()));
            console.log('TDM Heal: Tab 1 không còn ô trống để mua food từ cửa hàng.');
            return false;
        }

        let spotIdx = 0;
        let boughtCount = 0;
        for (const subsub of ['1', '2']) {
            if (spotIdx >= emptySpots.length) break;

            const shopUrl = `${window.location.origin}/game/index.php?mod=inventory&sub=3&subsub=${subsub}&sh=${encodeURIComponent(sh)}`;
            const res = await fetch(shopUrl, { credentials: 'same-origin' });
            if (!res.ok) continue;
            const html = await res.text();
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const shopContainer = doc.querySelector('#shop');
            if (!shopContainer) continue;

            const foodEls = Array.from(shopContainer.querySelectorAll('[data-content-type="64"]')).filter(function (el) {
                const rubies = parseInt(el.getAttribute('data-price-rubies') || '0', 10);
                if (rubies > 0) return false;
                const basis = el.getAttribute('data-basis') || '';
                const utilityUsables = ['7-23', '7-24', '7-25', '7-26', '7-27', '7-29', '7-31'];
                if (basis.startsWith('7-') && !utilityUsables.includes(basis)) return true;
                const tooltip = (el.getAttribute('data-tooltip') || '').toLowerCase();
                return tooltip.includes('heals') || tooltip.includes('vitality');
            });

            for (const foodEl of foodEls) {
                if (spotIdx >= emptySpots.length) break;

                const spot = emptySpots[spotIdx];
                const fromBag = foodEl.closest('[data-container-number]')?.getAttribute('data-container-number')
                    || shopContainer.querySelector('[data-container-number]')?.getAttribute('data-container-number')
                    || '274';
                const fromX = foodEl.getAttribute('data-position-x') || '1';
                const fromY = foodEl.getAttribute('data-position-y') || '1';
                const amount = foodEl.getAttribute('data-amount') || '1';

                const result = await gameMove({
                    mod: 'inventory',
                    submod: 'move',
                    from: String(fromBag),
                    fromX: String(fromX),
                    fromY: String(fromY),
                    to: String(targetBag),
                    toX: String(spot.x),
                    toY: String(spot.y),
                    amount: String(amount)
                });
                if (result !== null && result !== undefined) {
                    boughtCount++;
                    spotIdx++;
                    await delay(200);
                }
            }
        }

        localStorage.setItem('tdmHealShopScanCheckedAt', String(Date.now()));
        if (boughtCount > 0) {
            console.log('✅ TDM Heal: Đã mua ' + boughtCount + ' thức ăn từ cửa hàng General goods vào tab 1.');
            return true;
        }
        console.log('TDM Heal: Không tìm thấy food hợp lệ trong cửa hàng General goods.');
        return false;
    }

    async function runFoodBuySequence() {
        if (window.tdmHealScanRunning) return;
        if (window.tdmScheduler && !window.tdmScheduler.acquire('healScan', 60000)) {
            return;
        }
        window.tdmHealScanRunning = true;
        try {
            if (enableShopBuy) {
                await buyFoodFromShop(false);
            }
            if (enableMarketFoodBuy) {
                await buyFoodFromMarket();
            }
        } catch (error) {
            console.log('TDM Heal: Lỗi quét mua food:', error);
        } finally {
            window.tdmHealScanRunning = false;
            if (window.tdmScheduler) {
                window.tdmScheduler.release('healScan');
            }
        }
    }
}
heal();
