(function () {
    'use strict';

    /*****************
    *     Global     *
    *****************/

    const assetsUrl = 'https://raw.githubusercontent.com/ebodziony/gladiatus-script/master/assets';
    const extensionAssetUrl = (path) => chrome.runtime.getURL(path);

    document.documentElement.style.setProperty('--tdm-icon-combat-inactive', `url("${extensionAssetUrl('images/icon_combat_inactive.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-combat-active', `url("${extensionAssetUrl('images/icon_combat_active.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-arena-inactive', `url("${extensionAssetUrl('images/icon_arena_inactive.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-arena-active', `url("${extensionAssetUrl('images/icon_arena_active.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-circus-inactive', `url("${extensionAssetUrl('images/icon_grouparena_inactive.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-circus-active', `url("${extensionAssetUrl('images/icon_grouparena_active.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-expedition-inactive', `url("${extensionAssetUrl('images/icon_expedition_inactive.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-expedition-active', `url("${extensionAssetUrl('images/icon_expedition_active.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-dungeon-inactive', `url("${extensionAssetUrl('images/icon_dungeon_inactive.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-dungeon-active', `url("${extensionAssetUrl('images/icon_dungeon_active.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-items-inactive', `url("${extensionAssetUrl('images/icon_items_inactive.jpg')}")`);
    document.documentElement.style.setProperty('--tdm-icon-items-active', `url("${extensionAssetUrl('images/icon_items_active.jpg')}")`);

    let autoGoActive = sessionStorage.getItem('autoGoActive') === "true" ? true : false;

    const serverTimeEl = $("#server-time");
    if (!serverTimeEl.length) {
        return;
    }

    const currentDate = (serverTimeEl.html() || '').split(',')[0];

    const player = {
        level: Number($("#header_values_level").first().html() || 0),
        hp: Number(($("#header_values_hp_percent").first().html() || '0').replace(/[^0-9]/gi, '')),
        gold: Number(($("#sstat_gold_val").first().html() || '0').replace(/\./g, '')),
    };

    /*****************
    *     Config     *
    *****************/

    // Mode

    let safeMode = false;
    let nextEncounterTime = Number(localStorage.getItem('nextEncounter'));

    // Quests

    let doQuests = true;
    if (localStorage.getItem('doQuests')) {
        doQuests = localStorage.getItem('doQuests') === "true" ? true : false;
    }
    let questTypes = {
        combat: true,
        arena: true,
        circus: true,
        expedition: true,
        dungeon: true,
        items: true
    };
    if (localStorage.getItem('questTypes')) {
        questTypes = JSON.parse(localStorage.getItem('questTypes'));
    }
    let nextQuestTime = 0;
    if (localStorage.getItem('nextQuestTime')) {
        nextQuestTime = Number(localStorage.getItem('nextQuestTime'));
    }

    // Expedition

    let doExpedition = true;
    if (localStorage.getItem('doExpedition')) {
        doExpedition = localStorage.getItem('doExpedition') === "true" ? true : false;
    };
    let monsterId = 0;
    if (localStorage.getItem('monsterId')) {
        monsterId = Number(localStorage.getItem('monsterId'));
    };

    // Dungeon

    let doDungeon = true;
    if (localStorage.getItem('doDungeon')) {
        doDungeon = localStorage.getItem('doDungeon') === "true" ? true : false;
    };
    if (player.level < 10) {
        doDungeon = false;
    };
    let dungeonDifficulty = localStorage.getItem('dungeonDifficulty') === 'advanced' ? 'advanced' : 'normal';
    let dungeonFightBoss = false;
    if (localStorage.getItem('dungeonFightBoss')) {
        dungeonFightBoss = localStorage.getItem('dungeonFightBoss') === "true" ? true : false;
    };

    // Arena

    let doArena = true;
    if (localStorage.getItem('doArena')) {
        doArena = localStorage.getItem('doArena') === "true" ? true : false;
    };
    if (player.level < 2) {
        doArena = false;
    };
    let arenaOpponentLevel = "min"
    if (localStorage.getItem('arenaOpponentLevel')) {
        arenaOpponentLevel = localStorage.getItem('arenaOpponentLevel');
    };

    // Circus

    let doCircus = true;
    if (localStorage.getItem('doCircus')) {
        doCircus = localStorage.getItem('doCircus') === "true" ? true : false;
    };
    if (player.level < 10) {
        doCircus = false;
    };
    let circusOpponentLevel = "min"
    if (localStorage.getItem('circusOpponentLevel')) {
        circusOpponentLevel = localStorage.getItem('circusOpponentLevel');
    };

    // Event Expedition

    let doEventExpedition = true;
    if (localStorage.getItem('doEventExpedition')) {
        doEventExpedition = localStorage.getItem('doEventExpedition') === "true" ? true : false;
    };

    const submenu2 = document.getElementById("submenu2");
    if (!submenu2 || !submenu2.getElementsByClassName("menuitem glow")[0]) {
        doEventExpedition = false;
    }

    let eventMonsterId = 0;
    if (localStorage.getItem('eventMonsterId')) {
        eventMonsterId = Number(localStorage.getItem('eventMonsterId'));
    };

    let nextEventExpeditionTime = 0;
    if (localStorage.getItem('nextEventExpeditionTime')) {
        nextEventExpeditionTime = Number(localStorage.getItem('nextEventExpeditionTime'));
    };

    let eventPoints = 16;
    if (localStorage.getItem('eventPoints')) {
        const savedEventPoints = JSON.parse(localStorage.getItem('eventPoints'));

        if (savedEventPoints.date === currentDate) {
            eventPoints = savedEventPoints.count;
        };
    };

    // Heal

    let healEnabled = true;
    if (localStorage.getItem('healEnabled')) {
        healEnabled = localStorage.getItem('healEnabled') === "true" ? true : false;
    };

    let healMarketBuyEnabled = true;
    if (localStorage.getItem('tdmHealMarketBuyEnabled')) {
        healMarketBuyEnabled = localStorage.getItem('tdmHealMarketBuyEnabled') === "true" ? true : false;
    }
    let healShopBuyEnabled = localStorage.getItem('tdmHealShopBuyEnabled') === 'true';;
    let healPackagesRefillEnabled = true;
    if (localStorage.getItem('tdmHealPackagesRefillEnabled')) {
        healPackagesRefillEnabled = localStorage.getItem('tdmHealPackagesRefillEnabled') === "true" ? true : false;
    };

    let healMarketBuyIntervalMinutes = 10;
    if (localStorage.getItem('tdmHealMarketScanIntervalMinutes')) {
        const savedHealMarketBuyIntervalMinutes = Number(localStorage.getItem('tdmHealMarketScanIntervalMinutes'));
        if (!Number.isNaN(savedHealMarketBuyIntervalMinutes)) {
            healMarketBuyIntervalMinutes = Math.max(1, savedHealMarketBuyIntervalMinutes);
        }
    };

    let healMarketFoodPriceMultiplier = 1.2;
    if (localStorage.getItem('tdmHealMarketFoodPriceMultiplier')) {
        const savedHealMarketFoodPriceMultiplier = Number(localStorage.getItem('tdmHealMarketFoodPriceMultiplier'));
        if (!Number.isNaN(savedHealMarketFoodPriceMultiplier)) {
            healMarketFoodPriceMultiplier = Math.max(0, savedHealMarketFoodPriceMultiplier);
        }
    };

    let healUnderHP = 40;
    if (localStorage.getItem('healUnderHP')) {
        const savedHealUnderHP = Number(localStorage.getItem('healUnderHP'));
        if (!Number.isNaN(savedHealUnderHP)) {
            healUnderHP = Math.min(100, Math.max(1, savedHealUnderHP));
        }
    };

    let healTabs = [5, 4, 1];
    if (localStorage.getItem('healTabs')) {
        try {
            const savedHealTabs = JSON.parse(localStorage.getItem('healTabs'));
            if (Array.isArray(savedHealTabs)) {
                healTabs = savedHealTabs
                    .map(function (tab) { return Number(tab); })
                    .filter(function (tab, index, tabs) {
                        return tab >= 1 && tab <= 5 && tabs.indexOf(tab) === index;
                    });
            }
        } catch (error) {
            healTabs = [5, 4, 1];
        }
    };

    // Auction

    let auctionEnabled = true;
    if (localStorage.getItem('auctionEnabled')) {
        auctionEnabled = localStorage.getItem('auctionEnabled') === "true" ? true : false;
    };
    let auctionMinGold = parseGoldValue(localStorage.getItem('tdmAuctionMinGold'));

    // Protect your gold (Guild Market)

    let guildMarketAutoBuyEnabled = true;
    if (localStorage.getItem('tdmGuildMarketAutoBuyEnabled')) {
        guildMarketAutoBuyEnabled = localStorage.getItem('tdmGuildMarketAutoBuyEnabled') === "true" ? true : false;
    };
    let guildMarketAutoBuyMinGold = parseGoldValue(localStorage.getItem('tdmGuildMarketAutoBuyMinGold')) || 100000;
    const DEFAULT_GUILD_MARKET_ALLOWED_NAMES = 'Malachite pendant, Triskele, Scarab, Gold symbol, Ra`s Eye, Sugilith pendant';
    let guildMarketAutoBuyMinPrice = parseGoldValue(localStorage.getItem('tdmGuildMarketAutoBuyMinPrice')) || 10000;
    let guildMarketAutoBuyMaxPrice = parseGoldValue(localStorage.getItem('tdmGuildMarketAutoBuyMaxPrice')) || 100000;
    let guildMarketCooldownMinutes = Number(localStorage.getItem('tdmGuildMarketCooldownMinutes')) || 3;
    let guildMarketAllowedNames = localStorage.getItem('tdmGuildMarketAllowedNames') !== null
        ? localStorage.getItem('tdmGuildMarketAllowedNames')
        : DEFAULT_GUILD_MARKET_ALLOWED_NAMES;
    let guildMarketItemLevel = localStorage.getItem('tdmGuildMarketItemLevel') !== null
        ? (parseInt(localStorage.getItem('tdmGuildMarketItemLevel'), 10) || 0)
        : 1;

    const auctionStatusOptions = [
        { key: 'very short', label: 'Very short' },
        { key: 'short', label: 'Short' },
        { key: 'middle', label: 'Middle' },
        { key: 'long', label: 'Long' },
        { key: 'very long', label: 'Very long' }
    ];
    const defaultAuctionBuyStatuses = ['short', 'very short'];
    let auctionBuyStatuses = defaultAuctionBuyStatuses.slice();
    if (localStorage.getItem('tdmAuctionBuyStatuses')) {
        try {
            const savedAuctionBuyStatuses = JSON.parse(localStorage.getItem('tdmAuctionBuyStatuses'));
            if (Array.isArray(savedAuctionBuyStatuses)) {
                auctionBuyStatuses = savedAuctionBuyStatuses
                    .map(function (status) { return String(status).trim().toLowerCase(); })
                    .filter(function (status, index, statuses) {
                        if (statuses.indexOf(status) !== index) {
                            return false;
                        }

                        return auctionStatusOptions.some(function (option) { return option.key === status; });
                    });
            }
        } catch (error) {
            auctionBuyStatuses = defaultAuctionBuyStatuses.slice();
        }
    };

    // GCA UI features

    const shortcutOptions = [
        { key: 'overview', label: 'Overview' },
        { key: 'packages', label: 'Packages' },
        { key: 'auction', label: 'Auction' },
        { key: 'market', label: 'Market' },
        { key: 'guildMarket', label: 'Guild Market' },
        { key: 'training', label: 'Training' },
        { key: 'forge', label: 'Forge' },
        { key: 'smeltery', label: 'Smeltery' },
        { key: 'workbench', label: 'Workbench' },
        { key: 'guildBankingHouse', label: 'Guild Bank' },
        { key: 'messages', label: 'Messages' },
        { key: 'arena', label: 'Arena' },
        { key: 'dungeon', label: 'Dungeon' },
        { key: 'quests', label: 'Quests' }
    ];
    const defaultShortcutButtons = ['overview', 'packages', 'auction', 'market', 'guildMarket', 'training', 'forge', 'smeltery', 'guildBankingHouse', 'messages'];

    let shortcutsBarEnabled = true;
    if (localStorage.getItem('tdmShortcutsBarEnabled')) {
        shortcutsBarEnabled = localStorage.getItem('tdmShortcutsBarEnabled') === "true" ? true : false;
    };

    let auctionStatusBarEnabled = true;
    if (localStorage.getItem('tdmAuctionStatusBarEnabled')) {
        auctionStatusBarEnabled = localStorage.getItem('tdmAuctionStatusBarEnabled') === "true" ? true : false;
    };

    let shortcutButtons = defaultShortcutButtons.slice();
    if (localStorage.getItem('tdmShortcutButtons')) {
        try {
            const savedShortcutButtons = JSON.parse(localStorage.getItem('tdmShortcutButtons'));
            if (Array.isArray(savedShortcutButtons)) {
                shortcutButtons = savedShortcutButtons.filter(function (shortcut, index, shortcuts) {
                    if (shortcuts.indexOf(shortcut) !== index) {
                        return false;
                    }
                    return shortcutOptions.some(function (option) { return option.key === shortcut; });
                });
                localStorage.setItem('tdmShortcutButtons', JSON.stringify(shortcutButtons));
            }
        } catch (error) {
            shortcutButtons = defaultShortcutButtons.slice();
        }
    };

    // Smelter

    let smelterEnabled = true;
    if (localStorage.getItem('smelterEnabled')) {
        smelterEnabled = localStorage.getItem('smelterEnabled') === "true" ? true : false;
    };
    let smelterBags = localStorage.getItem('tdmSmelterBags') !== null ? localStorage.getItem('tdmSmelterBags') : '';
    const defaultSmelterQualities = ['-1', '0', '1'];
    let smelterQualities = defaultSmelterQualities.slice();
    if (localStorage.getItem('tdmSmelterQualities')) {
        try {
            const savedSmelterQualities = JSON.parse(localStorage.getItem('tdmSmelterQualities'));
            if (Array.isArray(savedSmelterQualities)) {
                smelterQualities = savedSmelterQualities.map(String);
            }
        } catch (error) {
            smelterQualities = defaultSmelterQualities.slice();
        }
    };
    let smelterStoreHorreum = localStorage.getItem('tdmSmelterStoreHorreum') !== null
        ? localStorage.getItem('tdmSmelterStoreHorreum') === 'true'
        : true;
    let smelterRetrySeconds = localStorage.getItem('tdmSmelterRetrySeconds') !== null
        ? localStorage.getItem('tdmSmelterRetrySeconds')
        : '180';
    const smelterQualityOptions = [
        { key: '-1', label: 'White' },
        { key: '0', label: 'Green' },
        { key: '1', label: 'Blue' },
        { key: '2', label: 'Purple' },
        { key: '3', label: 'Orange' },
        { key: '4', label: 'Red' }
    ];

    // Package Rotation
    let packageRotationEnabled = localStorage.getItem('tdmPackageRotationEnabled') === 'true';
    let packageRotationDays = localStorage.getItem('tdmPackageRotationDays') !== null
        ? localStorage.getItem('tdmPackageRotationDays')
        : '1';
    let packageRotationInterval = localStorage.getItem('tdmPackageRotationInterval') !== null
        ? localStorage.getItem('tdmPackageRotationInterval')
        : '30';

    // Auto Sell
    let autoSellEnabled = localStorage.getItem('tdmAutoSellEnabled') === 'true';
    let autoSellBags = localStorage.getItem('tdmAutoSellBags') !== null ? localStorage.getItem('tdmAutoSellBags') : '';
    const defaultAutoSellQualities = ['-1', '0'];
    let autoSellQualities = defaultAutoSellQualities.slice();
    if (localStorage.getItem('tdmAutoSellQualities')) {
        try {
            const savedAutoSellQualities = JSON.parse(localStorage.getItem('tdmAutoSellQualities'));
            if (Array.isArray(savedAutoSellQualities)) {
                autoSellQualities = savedAutoSellQualities.map(String);
            }
        } catch (e) {
            autoSellQualities = defaultAutoSellQualities.slice();
        }
    }
    const defaultAutoSellItemTypes = ['1', '2', '3', '4', '5', '6', '8', '9'];
    let autoSellItemTypes = defaultAutoSellItemTypes.slice();
    if (localStorage.getItem('tdmAutoSellItemTypes')) {
        try {
            const savedAutoSellItemTypes = JSON.parse(localStorage.getItem('tdmAutoSellItemTypes'));
            if (Array.isArray(savedAutoSellItemTypes)) {
                autoSellItemTypes = savedAutoSellItemTypes.map(String);
            }
        } catch (e) {
            autoSellItemTypes = defaultAutoSellItemTypes.slice();
        }
    }
    const autoSellItemTypeOptions = [
        { key: '1', label: 'Weapons' },
        { key: '2', label: 'Shields' },
        { key: '3', label: 'Armour' },
        { key: '4', label: 'Helmets' },
        { key: '5', label: 'Gloves' },
        { key: '8', label: 'Shoes' },
        { key: '6', label: 'Rings' },
        { key: '9', label: 'Amulets' },
        { key: '7', label: 'Usable' },
        { key: '12', label: 'Upgrades' },
        { key: '18', label: 'Forging' }
    ];
    let autoSellMaxLevel = localStorage.getItem('tdmAutoSellMaxLevel') !== null ? localStorage.getItem('tdmAutoSellMaxLevel') : '0';
    let autoSellMaxPrice = localStorage.getItem('tdmAutoSellMaxPrice') !== null ? localStorage.getItem('tdmAutoSellMaxPrice') : '0';
    let autoSellSkipUnknownScroll = localStorage.getItem('tdmAutoSellSkipUnknownScroll') !== null
        ? localStorage.getItem('tdmAutoSellSkipUnknownScroll') === 'true'
        : true;
    let autoSellInterval = localStorage.getItem('tdmAutoSellInterval') !== null ? localStorage.getItem('tdmAutoSellInterval') : '15';

    // Search Item
    let searchItemEnabled = localStorage.getItem('tdmSearchItemEnabled') !== null
        ? localStorage.getItem('tdmSearchItemEnabled') === 'true'
        : true;
    let searchItemMode = localStorage.getItem('tdmSearchItemMode') || 'thorough';

    /*****************
    *  Translations  *
    *****************/

    const contentEN = {
        advanced: 'Advanced',
        arena: 'Arena',
        auction: 'Auction',
        circusTurma: 'Circus Turma',
        difficulty: 'Difficulty',
        dungeon: 'Dungeon',
        fightBoss: 'Fight Boss',
        eventExpedition: 'Event Expedition',
        expedition: 'Expedition',
        heal: 'Auto Heal',
        healMarketBuy: 'Auto buy market food',
        healShopBuy: 'Auto buy shop food',
        healPackagesRefill: 'Get food from packages',
        healMarketBuyInterval: 'Market scan interval (minutes)',
        healMarketBuyPriceMultiplier: 'Max price multiplier (0 = off)',
        healMarketMaxGoldPerHp: 'Max gold per HP (0 = off)',
        healHp: 'Use food under HP',
        healTabs: 'Inventory Tabs',
        highest: 'Highest',
        in: 'In',
        lastUsed: "Last Used",
        location: 'Location',
        lowest: 'Lowest',
        nextAction: 'Next action',
        no: 'No',
        normal: 'Normal',
        opponent: 'Opponent',
        opponentLevel: 'Opponent Level',
        quests: 'Quests',
        random: 'Random',
        settings: 'Settings',
        smelter: 'Smelter',
        smelterBags: 'Inventories (empty = Packages)',
        smelterQualities: 'Qualities to smelt',
        smelterStoreHorreum: 'Store resources to Horreum',
        smelterRetrySeconds: 'Retry delay (seconds)',
        packageRotation: 'Package Rotation',
        autoSell: 'Auto Sell',
        autoSellBags: 'Sell from bags (empty = Packages)',
        autoSellQualities: 'Qualities to sell',
        autoSellItemTypes: 'Item types to sell',
        autoSellMaxLevel: 'Max item level (0 = all)',
        autoSellMaxPrice: 'Max item price gold (0 = all)',
        autoSellSkipUnknownScroll: 'Skip unknown scroll',
        autoSellInterval: 'Check interval (minutes)',
        searchItem: 'Search Item (Event/Dialog)',
        searchItemMode: 'Search mode',
        underworld: 'Underworld',
        packageRotationDays: 'Expire under (days)',
        packageRotationInterval: 'Check interval (minutes)',
        shortcuts: 'Shortcuts',
        shortcutsBar: 'Shortcuts Bar',
        auctionStatusBar: 'Auction Status Bar',
        auctionBuyStatuses: 'Buy statuses',
        auctionMinGold: 'Minimum gold',
        guildMarket: 'Protect your gold',
        guildMarketAutoBuy: 'Guild Market (buy oldest & relist 24h)',
        guildMarketMinGold: 'Minimum gold to activate',
        guildMarketMinPrice: 'Minimum pack gold',
        guildMarketMaxPrice: 'Maximum pack gold',
        guildMarketItemNames: 'Allowed item names (comma separated)',
        guildMarketItemLevel: 'Item level (0 = all)',
        guildMarketCooldown: 'Disable if unavailable (minutes)',
        gcaUi: 'GCA UI',
        soon: 'Soon...',
        type: 'Type',
        yes: 'Yes'
    }

    const contentPL = {
        advanced: 'Zaawansowane',
        arena: 'Arena',
        auction: 'Aukcja',
        circusTurma: 'Circus Turma',
        difficulty: 'Trudność',
        dungeon: 'Lochy',
        fightBoss: 'Bij Bossa',
        eventExpedition: 'Wyprawa Eventowa',
        expedition: 'Wyprawa',
        heal: 'Auto Heal',
        healMarketBuy: 'Auto kupowanie jedzenia',
        healShopBuy: 'Auto kupowanie ze sklepu',
        healPackagesRefill: 'Get food from packages',
        healMarketBuyInterval: 'Interwał marketu (minuty)',
        healMarketBuyPriceMultiplier: 'Mnożnik maks. ceny',
        healHp: 'Użyj jedzenia poniżej HP',
        healTabs: 'Zakładki Ekwipunku',
        highest: 'Najwyższy',
        in: 'Za',
        lastUsed: "Ostatnio Używana",
        location: 'Lokacja',
        lowest: 'Najniższy',
        nextAction: 'Następna akcja',
        no: 'Nie',
        normal: 'Normalne',
        opponent: 'Przeciwnik',
        opponentLevel: 'Poziom Przeciwnika',
        quests: 'Zadania',
        random: 'Losowy',
        settings: 'Ustawienia',
        smelter: 'Smelter',
        smelterBags: 'Inventories (empty = Packages)',
        smelterQualities: 'Qualities to smelt',
        smelterStoreHorreum: 'Store resources to Horreum',
        smelterRetrySeconds: 'Retry delay (seconds)',
        packageRotation: 'Package Rotation',
        autoSell: 'Auto Sell',
        autoSellBags: 'Sell from bags (empty = Packages)',
        autoSellQualities: 'Qualities to sell',
        autoSellItemTypes: 'Item types to sell',
        autoSellMaxLevel: 'Max item level (0 = all)',
        autoSellMaxPrice: 'Max item price gold (0 = all)',
        autoSellSkipUnknownScroll: 'Skip unknown scroll',
        autoSellInterval: 'Check interval (minutes)',
        searchItem: 'Search Item (Event/Dialog)',
        searchItemMode: 'Search mode',
        underworld: 'Underworld',
        packageRotationDays: 'Expire under (days)',
        packageRotationInterval: 'Check interval (minutes)',
        shortcuts: 'Shortcuts',
        shortcutsBar: 'Shortcuts Bar',
        auctionStatusBar: 'Auction Status Bar',
        auctionBuyStatuses: 'Buy statuses',
        auctionMinGold: 'Minimum gold',
        guildMarket: 'Protect your gold',
        guildMarketAutoBuy: 'Guild Market (buy oldest & relist 24h)',
        guildMarketMinGold: 'Minimum gold to activate',
        guildMarketMinPrice: 'Minimum pack gold',
        guildMarketMaxPrice: 'Maximum pack gold',
        guildMarketItemNames: 'Allowed item names (comma separated)',
        guildMarketItemLevel: 'Item level (0 = all)',
        guildMarketCooldown: 'Disable if unavailable (minutes)',
        gcaUi: 'GCA UI',
        soon: 'Wkrótce...',
        type: 'Rodzaj',
        yes: 'Tak'
    }

    const contentES = {
        advanced: 'Avanzado',
        arena: 'Arena',
        auction: 'Subasta',
        circusTurma: 'Circus Turma',
        difficulty: 'Dificultad',
        dungeon: 'Mazmorra',
        fightBoss: 'Atacar jefe',
        eventExpedition: 'Expedición de Evento',
        expedition: 'Expedición',
        heal: 'Auto Heal',
        healMarketBuy: 'Auto comprar comida',
        healShopBuy: 'Auto comprar en tienda',
        healPackagesRefill: 'Get food from packages',
        healMarketBuyInterval: 'Intervalo de mercado (minutos)',
        healMarketBuyPriceMultiplier: 'Multiplicador de precio máximo',
        healHp: 'Usar comida bajo HP',
        healTabs: 'Pestañas de Inventario',
        highest: 'Más alto',
        in: 'En',
        lastUsed: "Último visitado",
        location: 'Localización',
        lowest: 'Más bajo',
        nextAction: 'Próxima Acción',
        no: 'No',
        normal: 'Normal',
        opponent: 'Oponente',
        opponentLevel: 'Nivel de oponente',
        quests: 'Misiones',
        random: 'Aleatorio',
        settings: 'Configuración',
        smelter: 'Smelter',
        smelterBags: 'Inventories (empty = Packages)',
        smelterQualities: 'Qualities to smelt',
        smelterStoreHorreum: 'Store resources to Horreum',
        smelterRetrySeconds: 'Retry delay (seconds)',
        packageRotation: 'Package Rotation',
        autoSell: 'Auto Sell',
        autoSellBags: 'Sell from bags (empty = Packages)',
        autoSellQualities: 'Qualities to sell',
        autoSellItemTypes: 'Item types to sell',
        autoSellMaxLevel: 'Max item level (0 = all)',
        autoSellMaxPrice: 'Max item price gold (0 = all)',
        autoSellSkipUnknownScroll: 'Skip unknown scroll',
        autoSellInterval: 'Check interval (minutes)',
        searchItem: 'Search Item (Event/Dialog)',
        searchItemMode: 'Search mode',
        underworld: 'Underworld',
        packageRotationDays: 'Expire under (days)',
        packageRotationInterval: 'Check interval (minutes)',
        shortcuts: 'Shortcuts',
        shortcutsBar: 'Shortcuts Bar',
        auctionStatusBar: 'Auction Status Bar',
        auctionBuyStatuses: 'Buy statuses',
        auctionMinGold: 'Minimum gold',
        guildMarket: 'Protect your gold',
        guildMarketAutoBuy: 'Guild Market (buy oldest & relist 24h)',
        guildMarketMinGold: 'Minimum gold to activate',
        guildMarketMinPrice: 'Minimum pack gold',
        guildMarketMaxPrice: 'Maximum pack gold',
        guildMarketItemNames: 'Allowed item names (comma separated)',
        guildMarketItemLevel: 'Item level (0 = all)',
        guildMarketCooldown: 'Disable if unavailable (minutes)',
        gcaUi: 'GCA UI',
        soon: 'Próximamente...',
        type: 'Tipo',
        yes: 'Si'
    }

    const contentVI = {
        advanced: 'Nâng cao',
        arena: 'Đấu trường',
        auction: 'Đấu giá',
        circusTurma: 'Circus Turma',
        difficulty: 'Độ khó',
        dungeon: 'Phụ bản',
        fightBoss: 'Đánh Boss',
        eventExpedition: 'Thám hiểm sự kiện',
        expedition: 'Thám hiểm',
        heal: 'Tự động hồi máu',
        healMarketBuy: 'Tự động mua thức ăn',
        healShopBuy: 'Tự mua thức ăn cửa hàng',
        healPackagesRefill: 'Lấy thức ăn từ Packages',
        healMarketBuyInterval: 'Thời gian quét chợ (phút)',
        healMarketBuyPriceMultiplier: 'Hệ số giá tối đa (0 = tắt)',
        healMarketMaxGoldPerHp: 'Vàng tối đa / 1 HP (0 = tắt)',
        healHp: 'Dùng thức ăn khi HP dưới',
        healTabs: 'Tab túi đồ',
        highest: 'Cao nhất',
        in: 'Trong',
        lastUsed: "Dùng gần nhất",
        location: 'Địa điểm',
        lowest: 'Thấp nhất',
        nextAction: 'Hành động tiếp theo',
        no: 'Không',
        normal: 'Thường',
        opponent: 'Đối thủ',
        opponentLevel: 'Cấp đối thủ',
        quests: 'Nhiệm vụ',
        random: 'Ngẫu nhiên',
        settings: 'Cài đặt',
        smelter: 'Luyện kim',
        smelterBags: 'Túi đồ nấu (trống = quét Packages)',
        smelterQualities: 'Phẩm chất đồ nấu',
        smelterStoreHorreum: 'Tự cất nguyên liệu vào Horreum',
        smelterRetrySeconds: 'Thời gian chờ quét lại (giây)',
        packageRotation: 'Làm mới Package',
        autoSell: 'Tự bán đồ (Shop)',
        autoSellBags: 'Bán từ túi (trống = Packages)',
        autoSellQualities: 'Phẩm chất cần bán',
        autoSellItemTypes: 'Loại đồ cần bán',
        autoSellMaxLevel: 'Level tối đa (0 = tất cả)',
        autoSellMaxPrice: 'Giá vàng tối đa (0 = tất cả)',
        autoSellSkipUnknownScroll: 'Bỏ qua đồ chưa học Scroll',
        autoSellInterval: 'Chu kỳ kiểm tra (phút)',
        searchItem: 'Tìm kiếm (Dialog Expedition)',
        searchItemMode: 'Chế độ chọn nút',
        underworld: 'Underworld',
        packageRotationDays: 'Hết hạn dưới (ngày)',
        packageRotationInterval: 'Chu kỳ kiểm tra (phút)',
        shortcuts: 'Phím tắt',
        shortcutsBar: 'Thanh phím tắt',
        auctionStatusBar: 'Thanh trạng thái đấu giá',
        auctionBuyStatuses: 'Trạng thái mua',
        auctionMinGold: 'Vàng tối thiểu',
        guildMarket: 'Protect your gold',
        guildMarketAutoBuy: 'Chợ bang (mua cũ nhất & đăng lại 24h)',
        guildMarketMinGold: 'Vàng tối thiểu để kích hoạt',
        guildMarketMinPrice: 'Giá gói tối thiểu (Min pack)',
        guildMarketMaxPrice: 'Giá gói tối đa (Max pack)',
        guildMarketItemNames: 'Tên vật phẩm (cách nhau dấu phẩy)',
        guildMarketItemLevel: 'Cấp độ vật phẩm (0 = tất cả)',
        guildMarketCooldown: 'Tạm nghỉ nếu hết đồ/đầy (phút)',
        gcaUi: 'GCA UI',
        soon: 'Sắp có...',
        type: 'Loại',
        yes: 'Có'
    }

    let content;

    const language = localStorage.getItem('settings.language')

    switch (language) {
        case 'EN':
            content = { ...contentEN }
            break;
        case 'PL':
            content = { ...contentPL }
            break;
        case 'ES':
            content = { ...contentES }
            break;
        case 'VI':
            content = { ...contentVI }
            break;
        default:
            content = { ...contentEN }
    }

    /****************
    *   Interface   *
    ****************/

    // Set Auto Go Active
    function setAutoGoActive() {
        sessionStorage.setItem('autoGoActive', true);
        document.getElementById("autoGoButton").innerHTML = 'STOP'
        document.getElementById("autoGoButton").removeEventListener("click", setAutoGoActive);
        document.getElementById("autoGoButton").addEventListener("click", setAutoGoInactive);
        autoGo();
    };

    // Set Auto Go Inactive
    function setAutoGoInactive() {
        sessionStorage.setItem('autoGoActive', false);
        document.getElementById("autoGoButton").innerHTML = 'Auto GO'
        document.getElementById("autoGoButton").addEventListener("click", setAutoGoActive);
        document.getElementById("autoGoButton").removeEventListener("click", setAutoGoInactive);

        clearTimeout(setTimeout);

        if (document.getElementById("nextActionWindow")) {
            document.getElementById("nextActionWindow").remove();
        };

        if (document.getElementById("lowHealth")) {
            document.getElementById("lowHealth").remove();
        };
    };

    // Open Settings
    function openSettings(scrollTop = 0) {

        function closeSettings() {
            document.getElementById("settingsWindow").remove();
            document.getElementById("overlayBack").remove();
        };

        var settingsWindow = document.createElement("div");
        settingsWindow.setAttribute("id", "settingsWindow")
        settingsWindow.style.backgroundImage = `url("${extensionAssetUrl('images/settings.png')}")`;
        settingsWindow.innerHTML = `
                <span id="settingsLanguage">
                    <img id="languageEN" src="${extensionAssetUrl('images/GB.png')}">
                    <img id="languagePL" src="${extensionAssetUrl('images/PL.png')}">
                    <img id="languageES" src="${extensionAssetUrl('images/ES.png')}">
                    <img id="languageVI" src="${extensionAssetUrl('images/VI.png')}">
                </span>
                <span id="settingsHeader">${content.settings}</span>
                <div id="settingsContent" style=" row-gap: 30px; ">
                    <div
                        id="expedition_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.expedition}</div>
                        <div class="settingsSubcontent">
                            <div id="do_expedition_true" class="settingsButton">${content.yes}</div>
                            <div id="do_expedition_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.opponent}</div>
                        <div class="settingsSubcontent">
                            <div id="set_monster_id_0" class="settingsButton">1</div>
                            <div id="set_monster_id_1" class="settingsButton">2</div>
                            <div id="set_monster_id_2" class="settingsButton">3</div>
                            <div id="set_monster_id_3" class="settingsButton">Boss</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.location}</div>
                        <div class="settingsSubcontent">
                            <div id="set_expedition_location" class="settingsButton">${content.lastUsed}</div>
                        </div>
                    </div>

                    <div
                        id="dungeon_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.dungeon}</div>
                        <div class="settingsSubcontent">
                            <div id="do_dungeon_true" class="settingsButton">${content.yes}</div>
                            <div id="do_dungeon_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.difficulty}</div>
                        <div class="settingsSubcontent">
                            <div id="set_dungeon_difficulty_normal" class="settingsButton">${content.normal}</div>
                            <div id="set_dungeon_difficulty_advanced" class="settingsButton">${content.advanced}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.fightBoss}</div>
                        <div class="settingsSubcontent">
                            <div id="set_dungeon_fight_boss_true" class="settingsButton">${content.yes}</div>
                            <div id="set_dungeon_fight_boss_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.location}</div>
                        <div class="settingsSubcontent">
                            <div id="set_dungeon_location" class="settingsButton">${content.lastUsed}</div>
                        </div>
                    </div>

                    <div
                        id="arena_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.arena}</div>
                        <div class="settingsSubcontent">
                            <div id="do_arena_true" class="settingsButton">${content.yes}</div>
                            <div id="do_arena_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.opponentLevel}</div>
                        <div class="settingsSubcontent">
                            <div id="set_arena_opponent_level_min" class="settingsButton">${content.lowest}</div>
                            <div id="set_arena_opponent_level_max" class="settingsButton">${content.highest}</div>
                            <div id="set_arena_opponent_level_random" class="settingsButton">${content.random}</div>
                        </div>
                    </div>

                    <div
                        id="circus_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.circusTurma}</div>
                        <div class="settingsSubcontent">
                            <div id="do_circus_true" class="settingsButton">${content.yes}</div>
                            <div id="do_circus_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.opponentLevel}</div>
                        <div class="settingsSubcontent">
                            <div id="set_circus_opponent_level_min" class="settingsButton">${content.lowest}</div>
                            <div id="set_circus_opponent_level_max" class="settingsButton">${content.highest}</div>
                            <div id="set_circus_opponent_level_random" class="settingsButton">${content.random}</div>
                        </div>
                    </div>

                    <div
                        id="quests_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.quests}</div>
                        <div class="settingsSubcontent">
                            <div id="do_quests_true" class="settingsButton">${content.yes}</div>
                            <div id="do_quests_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.type}</div>
                        <div class="settingsSubcontent">
                            <div id="do_combat_quests" class="settingsButton quest-type combat"></div>
                            <div id="do_arena_quests" class="settingsButton quest-type arena"></div>
                            <div id="do_circus_quests" class="settingsButton quest-type circus"></div>
                            <div id="do_expedition_quests" class="settingsButton quest-type expedition"></div>
                            <div id="do_dungeon_quests" class="settingsButton quest-type dungeon"></div>
                            <div id="do_items_quests" class="settingsButton quest-type items"></div>
                        </div>
                    </div>

                    <div
                        id="event_expedition_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.eventExpedition}</div>
                        <div class="settingsSubcontent">
                            <div id="do_event_expedition_true" class="settingsButton">${content.yes}</div>
                            <div id="do_event_expedition_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.opponent}</div>
                        <div class="settingsSubcontent">
                            <div id="set_event_monster_id_0" class="settingsButton">1</div>
                            <div id="set_event_monster_id_1" class="settingsButton">2</div>
                            <div id="set_event_monster_id_2" class="settingsButton">3</div>
                            <div id="set_event_monster_id_3" class="settingsButton">Boss</div>
                        </div>
                    </div>

                    <div
                        id="heal_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.heal}</div>
                        <div class="settingsSubcontent">
                            <div id="do_heal_true" class="settingsButton">${content.yes}</div>
                            <div id="do_heal_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.healPackagesRefill}</div>
                        <div class="settingsSubcontent">
                            <div id="do_heal_packages_true" class="settingsButton">${content.yes}</div>
                            <div id="do_heal_packages_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.healMarketBuy}</div>
                        <div class="settingsSubcontent">
                            <div id="do_heal_market_buy_true" class="settingsButton">${content.yes}</div>
                            <div id="do_heal_market_buy_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.healShopBuy}</div>
                        <div class="settingsSubcontent">
                            <div id="do_heal_shop_buy_true" class="settingsButton">${content.yes}</div>
                            <div id="do_heal_shop_buy_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.healMarketBuyInterval}</div>
                        <div class="settingsSubcontent">
                            <input id="set_heal_market_buy_interval" class="settingsInput" type="number" min="1" value="${healMarketBuyIntervalMinutes}">
                        </div>
                        <div class="settingsHeaderSmall">${content.healMarketBuyPriceMultiplier}</div>
                        <div class="settingsSubcontent">
                            <input id="set_heal_market_buy_price_multiplier" class="settingsInput" type="number" min="0" step="0.1" value="${healMarketFoodPriceMultiplier}">
                        </div>
                        <div class="settingsHeaderSmall">${content.healMarketMaxGoldPerHp}</div>
                        <div class="settingsSubcontent">
                            <input id="set_heal_market_max_gold_per_hp" class="settingsInput" type="number" min="0" step="0.1" value="${localStorage.getItem('tdmHealMarketMaxGoldPerHp') !== null ? localStorage.getItem('tdmHealMarketMaxGoldPerHp') : '0.5'}">
                        </div>
                        <div class="settingsHeaderSmall">${content.healHp}</div>
                        <div class="settingsSubcontent">
                            <input id="set_heal_under_hp" class="settingsInput" type="number" min="1" max="100" value="${healUnderHP}">
                        </div>
                        <div class="settingsHeaderSmall">${content.healTabs}</div>
                        <div class="settingsSubcontent">
                            <div id="set_heal_tab_1" class="settingsButton">1</div>
                            <div id="set_heal_tab_2" class="settingsButton">2</div>
                            <div id="set_heal_tab_3" class="settingsButton">3</div>
                            <div id="set_heal_tab_4" class="settingsButton">4</div>
                            <div id="set_heal_tab_5" class="settingsButton">5</div>
                        </div>
                    </div>

                    <div
                        id="auction_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.auction}</div>
                        <div class="settingsSubcontent">
                            <div id="do_auction_true" class="settingsButton">${content.yes}</div>
                            <div id="do_auction_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.auctionMinGold}</div>
                        <div class="settingsSubcontent">
                            <input id="set_auction_min_gold" class="settingsInput" type="text" placeholder="10k" value="${auctionMinGold > 0 ? formatGoldValue(auctionMinGold) : ''}">
                        </div>
                        <div class="settingsHeaderSmall">${content.auctionStatusBar}</div>
                        <div class="settingsSubcontent">
                            <div id="do_auction_status_bar_true" class="settingsButton">${content.yes}</div>
                            <div id="do_auction_status_bar_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.auctionBuyStatuses}</div>
                        <div class="settingsSubcontent auction-status-settings-list">
                            ${auctionStatusOptions.map(function (option) {
                                return `<div id="set_auction_buy_status_${option.key.replace(/\s/g, '_')}" class="settingsButton auction-status-setting-button">${option.label}</div>`;
                            }).join('')}
                        </div>
                    </div>

                    <div
                        id="guild_market_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.guildMarket}</div>
                        <div class="settingsHeaderSmall">${content.guildMarketAutoBuy}</div>
                        <div class="settingsSubcontent">
                            <div id="do_guild_market_auto_buy_true" class="settingsButton">${content.yes}</div>
                            <div id="do_guild_market_auto_buy_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.guildMarketMinGold}</div>
                        <div class="settingsSubcontent">
                            <input id="set_guild_market_auto_buy_min_gold" class="settingsInput" type="text" placeholder="100k" value="${formatGoldValue(guildMarketAutoBuyMinGold)}">
                        </div>
                        <div class="settingsHeaderSmall">${content.guildMarketMinPrice}</div>
                        <div class="settingsSubcontent">
                            <input id="set_guild_market_auto_buy_min_price" class="settingsInput" type="text" placeholder="10k" value="${formatGoldValue(guildMarketAutoBuyMinPrice)}">
                        </div>
                        <div class="settingsHeaderSmall">${content.guildMarketMaxPrice}</div>
                        <div class="settingsSubcontent">
                            <input id="set_guild_market_auto_buy_max_price" class="settingsInput" type="text" placeholder="100k" value="${formatGoldValue(guildMarketAutoBuyMaxPrice)}">
                        </div>
                        <div class="settingsHeaderSmall">${content.guildMarketItemNames}</div>
                        <div class="settingsSubcontent">
                            <input id="set_guild_market_item_names" class="settingsInput" type="text" placeholder="Malachite pendant, Triskele" value="${guildMarketAllowedNames.replace(/"/g, '&quot;')}">
                        </div>
                        <div class="settingsHeaderSmall">${content.guildMarketItemLevel}</div>
                        <div class="settingsSubcontent">
                            <input id="set_guild_market_item_level" class="settingsInput" type="number" min="0" max="999" value="${guildMarketItemLevel}">
                        </div>
                        <div class="settingsHeaderSmall">${content.guildMarketCooldown}</div>
                        <div class="settingsSubcontent">
                            <input id="set_guild_market_cooldown" class="settingsInput" type="number" min="1" max="120" value="${guildMarketCooldownMinutes}">
                        </div>
                    </div>

                    <div
                        id="gca_ui_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.gcaUi}</div>
                        <div class="settingsHeaderSmall">${content.shortcutsBar}</div>
                        <div class="settingsSubcontent">
                            <div id="do_shortcuts_bar_true" class="settingsButton">${content.yes}</div>
                            <div id="do_shortcuts_bar_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.shortcuts}</div>
                        <div class="settingsSubcontent shortcut-settings-list">
                            ${shortcutOptions.map(function (option) {
                                return `<div id="set_shortcut_${option.key}" class="settingsButton shortcut-setting-button">${option.label}</div>`;
                            }).join('')}
                        </div>
                    </div>

                    <div
                        id="smelter_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.smelter}</div>
                        <div class="settingsSubcontent">
                            <div id="do_smelter_true" class="settingsButton">${content.yes}</div>
                            <div id="do_smelter_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.smelterBags}</div>
                        <div class="settingsSubcontent">
                            <input id="set_smelter_bags" class="settingsInput" type="text" placeholder="1,2,3 (trong = Packages)" value="${smelterBags.replace(/"/g, '&quot;')}">
                        </div>
                        <div class="settingsHeaderSmall">${content.smelterQualities}</div>
                        <div class="settingsSubcontent auction-status-settings-list">
                            ${smelterQualityOptions.map(function (option) {
                                return `<div id="set_smelter_quality_${option.key}" class="settingsButton auction-status-setting-button">${option.label}</div>`;
                            }).join('')}
                        </div>
                        <div class="settingsHeaderSmall">${content.smelterStoreHorreum}</div>
                        <div class="settingsSubcontent">
                            <div id="do_smelter_horreum_true" class="settingsButton">${content.yes}</div>
                            <div id="do_smelter_horreum_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.smelterRetrySeconds}</div>
                        <div class="settingsSubcontent">
                            <input id="set_smelter_retry_seconds" class="settingsInput" type="number" min="15" step="5" value="${smelterRetrySeconds}">
                        </div>
                    </div>

                    <div
                        id="underworld_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.underworld}</div>
                        <div class="settingsSubcontent">
                            <div id="do_underworld_true" class="settingsButton">${content.yes}</div>
                            <div id="do_underworld_false" class="settingsButton">${content.no}</div>
                        </div>
                    </div>

                    <div
                        id="package_rotation_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.packageRotation}</div>
                        <div class="settingsSubcontent">
                            <div id="do_package_rotation_true" class="settingsButton">${content.yes}</div>
                            <div id="do_package_rotation_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.packageRotationDays}</div>
                        <div class="settingsSubcontent">
                            <input id="set_package_rotation_days" class="settingsInput" type="number" min="0.1" step="0.1" value="${packageRotationDays}">
                        </div>
                        <div class="settingsHeaderSmall">${content.packageRotationInterval}</div>
                        <div class="settingsSubcontent">
                            <input id="set_package_rotation_interval" class="settingsInput" type="number" min="1" step="1" value="${packageRotationInterval}">
                        </div>
                    </div>

                    <div
                        id="auto_sell_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.autoSell || 'Auto Sell'}</div>
                        <div class="settingsSubcontent">
                            <div id="do_auto_sell_true" class="settingsButton">${content.yes}</div>
                            <div id="do_auto_sell_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.autoSellBags || 'Sell from bags (empty = Packages)'}</div>
                        <div class="settingsSubcontent">
                            <input id="set_auto_sell_bags" class="settingsInput" type="text" placeholder="1,2,3 (trong = Packages)" value="${autoSellBags.replace(/"/g, '&quot;')}">
                        </div>
                        <div class="settingsHeaderSmall">${content.autoSellQualities || 'Qualities to sell'}</div>
                        <div class="settingsSubcontent auction-status-settings-list">
                            ${smelterQualityOptions.map(function (option) {
                                return `<div id="set_auto_sell_quality_${option.key}" class="settingsButton auction-status-setting-button">${option.label}</div>`;
                            }).join('')}
                        </div>
                        <div class="settingsHeaderSmall">${content.autoSellItemTypes || 'Item types to sell'}</div>
                        <div class="settingsSubcontent auction-status-settings-list">
                            ${autoSellItemTypeOptions.map(function (option) {
                                return `<div id="set_auto_sell_type_${option.key}" class="settingsButton auction-status-setting-button">${option.label}</div>`;
                            }).join('')}
                        </div>
                        <div class="settingsHeaderSmall">${content.autoSellMaxLevel || 'Max item level (0 = all)'}</div>
                        <div class="settingsSubcontent">
                            <input id="set_auto_sell_max_level" class="settingsInput" type="number" min="0" step="1" value="${autoSellMaxLevel}">
                        </div>
                        <div class="settingsHeaderSmall">${content.autoSellMaxPrice || 'Max item price gold (0 = all)'}</div>
                        <div class="settingsSubcontent">
                            <input id="set_auto_sell_max_price" class="settingsInput" type="number" min="0" step="1" value="${autoSellMaxPrice}">
                        </div>
                        <div class="settingsHeaderSmall">${content.autoSellSkipUnknownScroll || 'Skip unknown scroll'}</div>
                        <div class="settingsSubcontent">
                            <div id="do_auto_sell_skip_scroll_true" class="settingsButton">${content.yes}</div>
                            <div id="do_auto_sell_skip_scroll_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.autoSellInterval || 'Check interval (minutes)'}</div>
                        <div class="settingsSubcontent">
                            <input id="set_auto_sell_interval" class="settingsInput" type="number" min="1" step="1" value="${autoSellInterval}">
                        </div>
                    </div>

                    <div
                        id="search_item_settings"
                        class="settings_box"
                    >
                        <div class="settingsHeaderBig">${content.searchItem || 'Search Item'}</div>
                        <div class="settingsSubcontent">
                            <div id="do_search_item_true" class="settingsButton">${content.yes}</div>
                            <div id="do_search_item_false" class="settingsButton">${content.no}</div>
                        </div>
                        <div class="settingsHeaderSmall">${content.searchItemMode || 'Search mode'}</div>
                        <div class="settingsSubcontent">
                            <div id="set_search_item_mode_thorough" class="settingsButton">Thorough</div>
                            <div id="set_search_item_mode_quick" class="settingsButton">Quick</div>
                            <div id="set_search_item_mode_back" class="settingsButton">Back</div>
                        </div>
                    </div>
                </div>`;
        document.getElementById("header_game").insertBefore(settingsWindow, document.getElementById("header_game").children[0]);

        var overlayBack = document.createElement("div");
        const wrapperHeight = document.getElementById("wrapper_game").clientHeight;
        overlayBack.setAttribute("id", "overlayBack");
        overlayBack.setAttribute("style", `height: ${wrapperHeight}px;`);
        overlayBack.addEventListener("click", closeSettings);
        document.getElementsByTagName("body")[0].appendChild(overlayBack);

        // Set Language

        function setLanguage(language) {
            localStorage.setItem('settings.language', language)

            switch (language) {
                case 'EN':
                    content = { ...contentEN }
                    break;
                case 'PL':
                    content = { ...contentPL }
                    break;
                case 'ES':
                    content = { ...contentES }
                    break;
                case 'VI':
                    content = { ...contentVI }
                    break;
                default:
                    content = { ...contentEN }
            };

            reloadSettings();
        };

        $("#languageEN").click(function () { setLanguage('EN') });
        $("#languagePL").click(function () { setLanguage('PL') });
        $("#languageES").click(function () { setLanguage('ES') });
        $("#languageVI").click(function () { setLanguage('VI') });

        // Change Settings

        function setDoExpedition(bool) {
            doExpedition = bool;
            localStorage.setItem('doExpedition', bool);
            reloadSettings();
        };

        $("#do_expedition_true").click(function () { setDoExpedition(true) });
        $("#do_expedition_false").click(function () { setDoExpedition(false) });

        function setMonster(id) {
            monsterId = id;
            localStorage.setItem('monsterId', id);
            reloadSettings();
        };

        $("#set_monster_id_0").click(function () { setMonster('0') });
        $("#set_monster_id_1").click(function () { setMonster('1') });
        $("#set_monster_id_2").click(function () { setMonster('2') });
        $("#set_monster_id_3").click(function () { setMonster('3') });

        function setDoDungeon(bool) {
            doDungeon = bool;
            localStorage.setItem('doDungeon', bool);
            reloadSettings();
        };

        $("#do_dungeon_true").click(function () { setDoDungeon(true) });
        $("#do_dungeon_false").click(function () { setDoDungeon(false) });

        function setDungeonDifficulty(difficulty) {
            dungeonDifficulty = difficulty;
            localStorage.setItem('dungeonDifficulty', difficulty);
            reloadSettings();
        };

        $("#set_dungeon_difficulty_normal").click(function () { setDungeonDifficulty("normal") });
        $("#set_dungeon_difficulty_advanced").click(function () { setDungeonDifficulty("advanced") });

        function setDungeonFightBoss(bool) {
            dungeonFightBoss = bool;
            localStorage.setItem('dungeonFightBoss', bool);
            reloadSettings();
        };

        $("#set_dungeon_fight_boss_true").click(function () { setDungeonFightBoss(true) });
        $("#set_dungeon_fight_boss_false").click(function () { setDungeonFightBoss(false) });

        function setDoArena(bool) {
            doArena = bool;
            localStorage.setItem('doArena', bool);
            reloadSettings();
        };

        $("#do_arena_true").click(function () { setDoArena(true) });
        $("#do_arena_false").click(function () { setDoArena(false) });

        function setArenaOpponentLevel(level) {
            arenaOpponentLevel = level;
            localStorage.setItem('arenaOpponentLevel', level);
            reloadSettings();
        };

        $("#set_arena_opponent_level_min").click(function () { setArenaOpponentLevel('min') });
        $("#set_arena_opponent_level_max").click(function () { setArenaOpponentLevel('max') });
        $("#set_arena_opponent_level_random").click(function () { setArenaOpponentLevel('random') });

        function setDoCircus(bool) {
            doCircus = bool;
            localStorage.setItem('doCircus', bool);
            reloadSettings();
        };

        $("#do_circus_true").click(function () { setDoCircus(true) });
        $("#do_circus_false").click(function () { setDoCircus(false) });

        function setCircusOpponentLevel(level) {
            circusOpponentLevel = level;
            localStorage.setItem('circusOpponentLevel', level);
            reloadSettings();
        };

        $("#set_circus_opponent_level_min").click(function () { setCircusOpponentLevel('min') });
        $("#set_circus_opponent_level_max").click(function () { setCircusOpponentLevel('max') });
        $("#set_circus_opponent_level_random").click(function () { setCircusOpponentLevel('random') });

        function setDoQuests(bool) {
            doQuests = bool;
            localStorage.setItem('doQuests', bool);
            reloadSettings();
        };

        $("#do_quests_true").click(function () { setDoQuests(true) });
        $("#do_quests_false").click(function () { setDoQuests(false) });

        function setQuestTypes(type) {
            questTypes[type] = !questTypes[type];
            localStorage.setItem('questTypes', JSON.stringify(questTypes));
            reloadSettings();
        };

        $("#do_combat_quests").click(function () { setQuestTypes('combat') });
        $("#do_arena_quests").click(function () { setQuestTypes('arena') });
        $("#do_circus_quests").click(function () { setQuestTypes('circus') });
        $("#do_expedition_quests").click(function () { setQuestTypes('expedition') });
        $("#do_dungeon_quests").click(function () { setQuestTypes('dungeon') });
        $("#do_items_quests").click(function () { setQuestTypes('items') });

        function setDoEventExpedition(bool) {
            doEventExpedition = bool;
            localStorage.setItem('doEventExpedition', bool);
            reloadSettings();
        };

        $("#do_event_expedition_true").click(function () { setDoEventExpedition(true) });
        $("#do_event_expedition_false").click(function () { setDoEventExpedition(false) });

        function setEventMonster(id) {
            eventMonsterId = id;
            localStorage.setItem('eventMonsterId', id);
            reloadSettings();
        };

        $("#set_event_monster_id_0").click(function () { setEventMonster('0') });
        $("#set_event_monster_id_1").click(function () { setEventMonster('1') });
        $("#set_event_monster_id_2").click(function () { setEventMonster('2') });
        $("#set_event_monster_id_3").click(function () { setEventMonster('3') });

        function setHealEnabled(bool) {
            healEnabled = bool;
            localStorage.setItem('healEnabled', bool);
            reloadSettings();
        };

        $("#do_heal_true").click(function () { setHealEnabled(true) });
        $("#do_heal_false").click(function () { setHealEnabled(false) });

        function setHealMarketBuyEnabled(bool) {
            healMarketBuyEnabled = bool;
            localStorage.setItem('tdmHealMarketBuyEnabled', bool);
            reloadSettings();
        };

        $("#do_heal_market_buy_true").click(function () { setHealMarketBuyEnabled(true) });
        $("#do_heal_market_buy_false").click(function () { setHealMarketBuyEnabled(false) });

        $("#do_heal_shop_buy_true").click(function () {
            healShopBuyEnabled = true;
            localStorage.setItem('tdmHealShopBuyEnabled', 'true');
            reloadSettings();
        });
        $("#do_heal_shop_buy_false").click(function () {
            healShopBuyEnabled = false;
            localStorage.setItem('tdmHealShopBuyEnabled', 'false');
            reloadSettings();
        });
        $("#set_heal_market_max_gold_per_hp").on("change", function () {
            const val = Number($(this).val());
            const nextVal = !Number.isNaN(val) && val >= 0 ? val : 0.5;
            $(this).val(nextVal);
            localStorage.setItem('tdmHealMarketMaxGoldPerHp', String(nextVal));
        });

        function setHealPackagesRefillEnabled(bool) {
            healPackagesRefillEnabled = bool;
            localStorage.setItem('tdmHealPackagesRefillEnabled', bool);
            reloadSettings();
        };

        $("#do_heal_packages_true").click(function () { setHealPackagesRefillEnabled(true) });
        $("#do_heal_packages_false").click(function () { setHealPackagesRefillEnabled(false) });

        function setHealMarketBuyIntervalMinutes(value) {
            const nextValue = Math.max(1, Number(value) || 10);
            healMarketBuyIntervalMinutes = nextValue;
            localStorage.setItem('tdmHealMarketScanIntervalMinutes', nextValue);
            reloadSettings();
        };

        $("#set_heal_market_buy_interval").change(function () { setHealMarketBuyIntervalMinutes(this.value) });

        function setHealMarketFoodPriceMultiplier(value) {
            const parsed = Number(value);
            const nextValue = !Number.isNaN(parsed) && parsed >= 0 ? parsed : 1.2;
            healMarketFoodPriceMultiplier = nextValue;
            localStorage.setItem('tdmHealMarketFoodPriceMultiplier', nextValue);
            reloadSettings();
        };

        $("#set_heal_market_buy_price_multiplier").change(function () { setHealMarketFoodPriceMultiplier(this.value) });

        function setHealUnderHP(value) {
            const nextValue = Math.min(100, Math.max(1, Number(value) || 40));
            healUnderHP = nextValue;
            localStorage.setItem('healUnderHP', nextValue);
            reloadSettings();
        };

        $("#set_heal_under_hp").change(function () { setHealUnderHP(this.value) });

        function setHealTab(tab) {
            if (healTabs.includes(tab)) {
                healTabs = healTabs.filter(function (savedTab) {
                    return savedTab !== tab;
                });
            } else {
                healTabs.push(tab);
            }

            localStorage.setItem('healTabs', JSON.stringify(healTabs));
            reloadSettings();
        };

        $("#set_heal_tab_1").click(function () { setHealTab(1) });
        $("#set_heal_tab_2").click(function () { setHealTab(2) });
        $("#set_heal_tab_3").click(function () { setHealTab(3) });
        $("#set_heal_tab_4").click(function () { setHealTab(4) });
        $("#set_heal_tab_5").click(function () { setHealTab(5) });

        function setAuctionEnabled(bool) {
            auctionEnabled = bool;
            localStorage.setItem('auctionEnabled', bool);
            reloadSettings();
        };

        $("#do_auction_true").click(function () { setAuctionEnabled(true) });
        $("#do_auction_false").click(function () { setAuctionEnabled(false) });

        function setAuctionMinGold(value) {
            auctionMinGold = parseGoldValue(value);

            if (auctionMinGold > 0) {
                localStorage.setItem('tdmAuctionMinGold', String(auctionMinGold));
            } else {
                localStorage.removeItem('tdmAuctionMinGold');
            }

            reloadSettings();
        };

        $("#set_auction_min_gold").change(function () { setAuctionMinGold(this.value) });

        function setAuctionBuyStatus(status) {
            if (auctionBuyStatuses.includes(status)) {
                auctionBuyStatuses = auctionBuyStatuses.filter(function (savedStatus) {
                    return savedStatus !== status;
                });
            } else {
                auctionBuyStatuses.push(status);
            }

            localStorage.setItem('tdmAuctionBuyStatuses', JSON.stringify(auctionBuyStatuses));
            reloadSettings();
        };

        auctionStatusOptions.forEach(function (option) {
            $(`#set_auction_buy_status_${option.key.replace(/\s/g, '_')}`).click(function () { setAuctionBuyStatus(option.key) });
        });

        function clearGuildMarketCooldown() {
            sessionStorage.removeItem('tdmGuildMarketCooldownUntil');
        };

        function setGuildMarketAutoBuyEnabled(bool) {
            guildMarketAutoBuyEnabled = bool;
            localStorage.setItem('tdmGuildMarketAutoBuyEnabled', bool);
            clearGuildMarketCooldown();
            reloadSettings();
        };

        $("#do_guild_market_auto_buy_true").click(function () { setGuildMarketAutoBuyEnabled(true) });
        $("#do_guild_market_auto_buy_false").click(function () { setGuildMarketAutoBuyEnabled(false) });

        function setGuildMarketAutoBuyMinGold(value) {
            guildMarketAutoBuyMinGold = parseGoldValue(value) || 100000;
            localStorage.setItem('tdmGuildMarketAutoBuyMinGold', String(guildMarketAutoBuyMinGold));
            clearGuildMarketCooldown();
            reloadSettings();
        };

        $("#set_guild_market_auto_buy_min_gold").change(function () { setGuildMarketAutoBuyMinGold(this.value) });

        function setGuildMarketAutoBuyMinPrice(value) {
            guildMarketAutoBuyMinPrice = Math.max(0, parseGoldValue(value));
            localStorage.setItem('tdmGuildMarketAutoBuyMinPrice', String(guildMarketAutoBuyMinPrice));
            clearGuildMarketCooldown();
            reloadSettings();
        };

        $("#set_guild_market_auto_buy_min_price").change(function () { setGuildMarketAutoBuyMinPrice(this.value) });

        function setGuildMarketAutoBuyMaxPrice(value) {
            guildMarketAutoBuyMaxPrice = parseGoldValue(value) || 100000;
            localStorage.setItem('tdmGuildMarketAutoBuyMaxPrice', String(guildMarketAutoBuyMaxPrice));
            clearGuildMarketCooldown();
            reloadSettings();
        };

        $("#set_guild_market_auto_buy_max_price").change(function () { setGuildMarketAutoBuyMaxPrice(this.value) });

        function setGuildMarketCooldownMinutes(value) {
            guildMarketCooldownMinutes = Math.max(1, parseInt(value, 10) || 3);
            localStorage.setItem('tdmGuildMarketCooldownMinutes', String(guildMarketCooldownMinutes));
            clearGuildMarketCooldown();
            reloadSettings();
        };

        $("#set_guild_market_cooldown").change(function () { setGuildMarketCooldownMinutes(this.value) });

        function setGuildMarketAllowedNames(value) {
            guildMarketAllowedNames = String(value || '').trim();
            localStorage.setItem('tdmGuildMarketAllowedNames', guildMarketAllowedNames);
            clearGuildMarketCooldown();
            reloadSettings();
        };

        $("#set_guild_market_item_names").change(function () { setGuildMarketAllowedNames(this.value) });

        function setGuildMarketItemLevel(value) {
            guildMarketItemLevel = Math.max(0, parseInt(value, 10) || 0);
            localStorage.setItem('tdmGuildMarketItemLevel', String(guildMarketItemLevel));
            clearGuildMarketCooldown();
            reloadSettings();
        };

        $("#set_guild_market_item_level").change(function () { setGuildMarketItemLevel(this.value) });

        function notifyGcaFeaturesChanged() {
            window.dispatchEvent(new CustomEvent('tdmGcaFeaturesChanged'));
        };

        function setShortcutsBarEnabled(bool) {
            shortcutsBarEnabled = bool;
            localStorage.setItem('tdmShortcutsBarEnabled', bool);
            notifyGcaFeaturesChanged();
            reloadSettings();
        };

        $("#do_shortcuts_bar_true").click(function () { setShortcutsBarEnabled(true) });
        $("#do_shortcuts_bar_false").click(function () { setShortcutsBarEnabled(false) });

        function setAuctionStatusBarEnabled(bool) {
            auctionStatusBarEnabled = bool;
            localStorage.setItem('tdmAuctionStatusBarEnabled', bool);
            notifyGcaFeaturesChanged();
            reloadSettings();
        };

        $("#do_auction_status_bar_true").click(function () { setAuctionStatusBarEnabled(true) });
        $("#do_auction_status_bar_false").click(function () { setAuctionStatusBarEnabled(false) });

        function setShortcutButton(shortcut) {
            if (shortcutButtons.includes(shortcut)) {
                shortcutButtons = shortcutButtons.filter(function (savedShortcut) {
                    return savedShortcut !== shortcut;
                });
            } else {
                shortcutButtons.push(shortcut);
            }

            localStorage.setItem('tdmShortcutButtons', JSON.stringify(shortcutButtons));
            notifyGcaFeaturesChanged();
            reloadSettings();
        };

        shortcutOptions.forEach(function (option) {
            $(`#set_shortcut_${option.key}`).click(function () { setShortcutButton(option.key) });
        });

        function setSmelterEnabled(bool) {
            smelterEnabled = bool;
            localStorage.setItem('smelterEnabled', bool);
            sessionStorage.removeItem('tdmSmelterNextTryAt');
            reloadSettings();
        };

        $("#do_smelter_true").click(function () { setSmelterEnabled(true) });
        $("#do_smelter_false").click(function () { setSmelterEnabled(false) });

        function setSmelterBags(value) {
            smelterBags = String(value || '').trim();
            localStorage.setItem('tdmSmelterBags', smelterBags);
            sessionStorage.removeItem('tdmSmelterNextTryAt');
            reloadSettings();
        };

        $("#set_smelter_bags").change(function () { setSmelterBags(this.value) });

        function toggleSmelterQuality(quality) {
            if (smelterQualities.includes(quality)) {
                smelterQualities = smelterQualities.filter(function (q) { return q !== quality; });
            } else {
                smelterQualities.push(quality);
            }
            localStorage.setItem('tdmSmelterQualities', JSON.stringify(smelterQualities));
            sessionStorage.removeItem('tdmSmelterNextTryAt');
            reloadSettings();
        };

        smelterQualityOptions.forEach(function (option) {
            $(`#set_smelter_quality_${option.key}`).click(function () { toggleSmelterQuality(option.key) });
        });

        function setSmelterStoreHorreum(bool) {
            smelterStoreHorreum = bool;
            localStorage.setItem('tdmSmelterStoreHorreum', bool);
            reloadSettings();
        };

        $("#do_smelter_horreum_true").click(function () { setSmelterStoreHorreum(true) });
        $("#do_smelter_horreum_false").click(function () { setSmelterStoreHorreum(false) });
        $("#set_smelter_retry_seconds").on("change", function () {
            const val = parseInt($(this).val(), 10);
            smelterRetrySeconds = !Number.isNaN(val) && val >= 15 ? String(val) : '180';
            $(this).val(smelterRetrySeconds);
            localStorage.setItem('tdmSmelterRetrySeconds', smelterRetrySeconds);
        });

        function reloadSettings() {
            const settingsContent = document.getElementById("settingsContent");
            const currentScrollTop = settingsContent ? settingsContent.scrollTop : 0;
            closeSettings();
            openSettings(currentScrollTop);
        }

        function setActiveButtons() {
            $('#expedition_settings').addClass(doExpedition ? 'active' : 'inactive');
            $(`#do_expedition_${doExpedition}`).addClass('active');
            $(`#set_monster_id_${monsterId}`).addClass('active');

            $('#dungeon_settings').addClass(doDungeon ? 'active' : 'inactive');
            $(`#do_dungeon_${doDungeon}`).addClass('active');
            $(`#set_dungeon_difficulty_${dungeonDifficulty}`).addClass('active');
            $(`#set_dungeon_fight_boss_${dungeonFightBoss}`).addClass('active');

            $('#arena_settings').addClass(doArena ? 'active' : 'inactive');
            $(`#do_arena_${doArena}`).addClass('active');
            $(`#set_arena_opponent_level_${arenaOpponentLevel}`).addClass('active');

            $('#circus_settings').addClass(doCircus ? 'active' : 'inactive');
            $(`#do_circus_${doCircus}`).addClass('active');
            $(`#set_circus_opponent_level_${circusOpponentLevel}`).addClass('active');

            $('#quests_settings').addClass(doQuests ? 'active' : 'inactive');
            $(`#do_quests_${doQuests}`).addClass('active');

            for (const type in questTypes) {
                if (questTypes[type]) {
                    $(`#do_${type}_quests`).addClass('active');
                }
            }

            $('#event_expedition_settings').addClass(doEventExpedition ? 'active' : 'inactive');
            $(`#do_event_expedition_${doEventExpedition}`).addClass('active');
            $(`#set_event_monster_id_${eventMonsterId}`).addClass('active');

        $('#heal_settings').addClass((healEnabled || healMarketBuyEnabled || healShopBuyEnabled) ? 'active' : 'inactive');
        $(`#do_heal_${healEnabled}`).addClass('active');
        $(`#do_heal_market_buy_${healMarketBuyEnabled}`).addClass('active');
        $(`#do_heal_shop_buy_${healShopBuyEnabled}`).addClass('active');
            $(`#do_heal_packages_${healPackagesRefillEnabled}`).addClass('active');
            healTabs.forEach(function (tab) {
                $(`#set_heal_tab_${tab}`).addClass('active');
            });

            $('#auction_settings').addClass((auctionEnabled || auctionStatusBarEnabled) ? 'active' : 'inactive');
            $(`#do_auction_${auctionEnabled}`).addClass('active');
            $(`#do_auction_status_bar_${auctionStatusBarEnabled}`).addClass('active');
            auctionBuyStatuses.forEach(function (status) {
                $(`#set_auction_buy_status_${status.replace(/\s/g, '_')}`).addClass('active');
            });

            $('#guild_market_settings').addClass(guildMarketAutoBuyEnabled ? 'active' : 'inactive');
            $(`#do_guild_market_auto_buy_${guildMarketAutoBuyEnabled}`).addClass('active');

            $('#gca_ui_settings').addClass(shortcutsBarEnabled ? 'active' : 'inactive');
            $(`#do_shortcuts_bar_${shortcutsBarEnabled}`).addClass('active');
            shortcutButtons.forEach(function (shortcut) {
                $(`#set_shortcut_${shortcut}`).addClass('active');
            });

            $('#smelter_settings').addClass(smelterEnabled ? 'active' : 'inactive');
            $(`#do_smelter_${smelterEnabled}`).addClass('active');
            smelterQualities.forEach(function (quality) {
                $(`#set_smelter_quality_${quality}`).addClass('active');
            });
            $(`#do_smelter_horreum_${smelterStoreHorreum}`).addClass('active');

            $('#package_rotation_settings').addClass(packageRotationEnabled ? 'active' : 'inactive');
            $(`#do_package_rotation_${packageRotationEnabled}`).addClass('active');

            $('#auto_sell_settings').addClass(autoSellEnabled ? 'active' : 'inactive');
            $(`#do_auto_sell_${autoSellEnabled}`).addClass('active');
            autoSellQualities.forEach(function (quality) {
                $(`#set_auto_sell_quality_${quality}`).addClass('active');
            });
            autoSellItemTypes.forEach(function (itemType) {
                $(`#set_auto_sell_type_${itemType}`).addClass('active');
            });
            $(`#do_auto_sell_skip_scroll_${autoSellSkipUnknownScroll}`).addClass('active');

            $('#search_item_settings').addClass(searchItemEnabled ? 'active' : 'inactive');
            $(`#do_search_item_${searchItemEnabled}`).addClass('active');
            $(`#set_search_item_mode_${searchItemMode}`).addClass('active');

            const underworldEnabled = localStorage.getItem('tdmUnderworldEnabled') === 'true';
            $('#underworld_settings').addClass(underworldEnabled ? 'active' : 'inactive');
            $(`#do_underworld_${underworldEnabled}`).addClass('active');
        };

        $('#do_package_rotation_true').click(function () {
            packageRotationEnabled = true;
            localStorage.setItem('tdmPackageRotationEnabled', 'true');
            localStorage.removeItem('tdmPackageRotationNextRunAt');
            reloadSettings();
        });
        $('#do_package_rotation_false').click(function () {
            packageRotationEnabled = false;
            localStorage.setItem('tdmPackageRotationEnabled', 'false');
            reloadSettings();
        });

        $('#do_auto_sell_true').click(function () {
            autoSellEnabled = true;
            localStorage.setItem('tdmAutoSellEnabled', 'true');
            localStorage.removeItem('tdmAutoSellNextRunAt');
            reloadSettings();
        });
        $('#do_auto_sell_false').click(function () {
            autoSellEnabled = false;
            localStorage.setItem('tdmAutoSellEnabled', 'false');
            reloadSettings();
        });
        $('#set_auto_sell_bags').change(function () {
            autoSellBags = String(this.value || '').trim();
            localStorage.setItem('tdmAutoSellBags', autoSellBags);
            localStorage.removeItem('tdmAutoSellNextRunAt');
            reloadSettings();
        });
        smelterQualityOptions.forEach(function (option) {
            $(`#set_auto_sell_quality_${option.key}`).click(function () {
                if (autoSellQualities.includes(option.key)) {
                    autoSellQualities = autoSellQualities.filter(function (q) { return q !== option.key; });
                } else {
                    autoSellQualities.push(option.key);
                }
                localStorage.setItem('tdmAutoSellQualities', JSON.stringify(autoSellQualities));
                localStorage.removeItem('tdmAutoSellNextRunAt');
                reloadSettings();
            });
        });
        autoSellItemTypeOptions.forEach(function (option) {
            $(`#set_auto_sell_type_${option.key}`).click(function () {
                if (autoSellItemTypes.includes(option.key)) {
                    autoSellItemTypes = autoSellItemTypes.filter(function (t) { return t !== option.key; });
                } else {
                    autoSellItemTypes.push(option.key);
                }
                localStorage.setItem('tdmAutoSellItemTypes', JSON.stringify(autoSellItemTypes));
                localStorage.removeItem('tdmAutoSellNextRunAt');
                reloadSettings();
            });
        });
        $('#set_auto_sell_max_level').change(function () {
            const parsed = Math.max(0, parseInt(this.value, 10) || 0);
            autoSellMaxLevel = String(parsed);
            localStorage.setItem('tdmAutoSellMaxLevel', autoSellMaxLevel);
            localStorage.removeItem('tdmAutoSellNextRunAt');
            reloadSettings();
        });
        $('#set_auto_sell_max_price').change(function () {
            const parsed = Math.max(0, parseInt(this.value, 10) || 0);
            autoSellMaxPrice = String(parsed);
            localStorage.setItem('tdmAutoSellMaxPrice', autoSellMaxPrice);
            localStorage.removeItem('tdmAutoSellNextRunAt');
            reloadSettings();
        });
        $('#do_auto_sell_skip_scroll_true').click(function () {
            autoSellSkipUnknownScroll = true;
            localStorage.setItem('tdmAutoSellSkipUnknownScroll', 'true');
            localStorage.removeItem('tdmAutoSellNextRunAt');
            reloadSettings();
        });
        $('#do_auto_sell_skip_scroll_false').click(function () {
            autoSellSkipUnknownScroll = false;
            localStorage.setItem('tdmAutoSellSkipUnknownScroll', 'false');
            localStorage.removeItem('tdmAutoSellNextRunAt');
            reloadSettings();
        });
        $('#set_auto_sell_interval').change(function () {
            const parsed = Math.max(1, parseInt(this.value, 10) || 15);
            autoSellInterval = String(parsed);
            localStorage.setItem('tdmAutoSellInterval', autoSellInterval);
            localStorage.removeItem('tdmAutoSellNextRunAt');
            reloadSettings();
        });

        $('#do_search_item_true').click(function () {
            searchItemEnabled = true;
            localStorage.setItem('tdmSearchItemEnabled', 'true');
            reloadSettings();
        });
        $('#do_search_item_false').click(function () {
            searchItemEnabled = false;
            localStorage.setItem('tdmSearchItemEnabled', 'false');
            reloadSettings();
        });
        ['thorough', 'quick', 'back'].forEach(function (mode) {
            $(`#set_search_item_mode_${mode}`).click(function () {
                searchItemMode = mode;
                localStorage.setItem('tdmSearchItemMode', mode);
                reloadSettings();
            });
        });
        $('#do_underworld_true').click(function () {
            localStorage.setItem('tdmUnderworldEnabled', 'true');
            reloadSettings();
        });
        $('#do_underworld_false').click(function () {
            localStorage.setItem('tdmUnderworldEnabled', 'false');
            reloadSettings();
        });
        $('#set_package_rotation_days').on('change', function () {
            const val = parseFloat($(this).val());
            packageRotationDays = !Number.isNaN(val) && val > 0 ? String(val) : '1';
            $(this).val(packageRotationDays);
            localStorage.setItem('tdmPackageRotationDays', packageRotationDays);
        });
        $('#set_package_rotation_interval').on('change', function () {
            const val = parseInt($(this).val(), 10);
            packageRotationInterval = !Number.isNaN(val) && val >= 1 ? String(val) : '30';
            $(this).val(packageRotationInterval);
            localStorage.setItem('tdmPackageRotationInterval', packageRotationInterval);
            localStorage.removeItem('tdmPackageRotationNextRunAt');
        });

        setActiveButtons();

        if (scrollTop > 0) {
            requestAnimationFrame(function () {
                const settingsContent = document.getElementById("settingsContent");

                if (settingsContent) {
                    settingsContent.scrollTop = scrollTop;
                }
            });
        }
    };

    // Auto GO button

    var autoGoButton = document.createElement("button");
    autoGoButton.setAttribute("id", "autoGoButton")
    autoGoButton.className = 'menuitem';

    if (autoGoActive == false) {
        autoGoButton.innerHTML = 'Auto GO';
        autoGoButton.addEventListener("click", setAutoGoActive);
    } else {
        autoGoButton.innerHTML = 'STOP';
        autoGoButton.addEventListener("click", setAutoGoInactive);
    };

    document.getElementById("mainmenu").insertBefore(autoGoButton, document.getElementById("mainmenu").children[0]);

    // Settings button

    var settingsButton = document.createElement("button");
    settingsButton.className = 'menuitem';
    settingsButton.setAttribute("title", "Ustawienia");
    settingsButton.setAttribute("aria-label", "Ustawienia");
    settingsButton.innerHTML = `<span style="font-size: 20px; line-height: 1; z-index: 999;">&#9881;</span>`;
    settingsButton.setAttribute("style", "display: flex; justify-content: center; align-items: center; height: 27px; width: 27px; cursor: pointer; border: none; color: #5dce5d; padding: 0; background-image: url('https://i.imgur.com/jf7BXTX.png')");
    settingsButton.addEventListener("click", openSettings);
    document.getElementById("mainmenu").insertBefore(settingsButton, document.getElementById("mainmenu").children[1]);

    /****************
    *    Helpers    *
    ****************/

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

    function formatGoldValue(value) {
        return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    function getRandomInt(min, max) {
        min = Math.ceil(min);
        max = Math.floor(max);

        return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    function getSmallestIntIndex(values) {
        let index = 0;
        let minValue = values[0];

        for (let i = 1; i < values.length; i++) {
            if (values[i] < minValue) {
                minValue = values[i];
                index = i;
            }
        };
        return index;
    };

    function getLargestIntIndex(values) {
        let index = 0;
        let maxValue = values[0];

        for (let i = 1; i < values.length; i++) {
            if (values[i] > maxValue) {
                maxValue = values[i];
                index = i;
            }
        };
        return index;
    };

    function getRandomIntIndex(values) {
        const index = Math.floor(Math.random() * values.length);

        return index;
    };

    function convertTimeToMs(t) {
        if (!t || typeof t !== 'string') {
            return 0;
        }

        const clean = t.replace(/[()]/g, '').trim();
        const parts = clean.split(':').map(Number);
        if (parts.some(p => !Number.isFinite(p))) {
            return 0;
        }

        if (parts.length === 3) {
            return (parts[0] * 3600 + parts[1] * 60 + parts[2]) * 1000;
        } else if (parts.length === 2) {
            return (parts[0] * 60 + parts[1]) * 1000;
        } else if (parts.length === 1) {
            return parts[0] * 1000;
        }

        return 0;
    };

    function readQuestCooldownTime() {
        // 1. Kiem tra tren trang quests (#quest_header_cooldown)
        const ticker = document.querySelector("#quest_header_cooldown span.ticker");
        if (ticker) {
            const rawTimeLeft = Number(ticker.getAttribute('data-ticker-time-left'));
            if (Number.isFinite(rawTimeLeft) && rawTimeLeft > 0) {
                return rawTimeLeft;
            }

            const tickerText = ticker.textContent.trim();
            const cooldown = tickerText ? convertTimeToMs(tickerText) : 0;
            if (Number.isFinite(cooldown) && cooldown > 0) {
                return cooldown;
            }
        }

        // 2. Kiem tra tren menu Pantheon (GCA chen vao <font id="QuestTime">(00:06)</font>)
        const questTimeFont = document.querySelector('#QuestTime') || document.querySelector('a[href*="mod=quests"] #QuestTime');
        if (questTimeFont) {
            const text = questTimeFont.textContent.trim();
            const cooldown = convertTimeToMs(text);
            if (Number.isFinite(cooldown) && cooldown > 0) {
                return cooldown;
            }
        }

        return null;
    }

    function goToQuestsPage() {
        const questLink = document.querySelector('a[href*="mod=quests"]');
        if (questLink) {
            questLink.click();
            return;
        }

        const url = new URL('/game/index.php', window.location.origin);
        url.searchParams.set('mod', 'quests');

        const hash = getSecureHash();
        if (hash) {
            url.searchParams.set('sh', hash);
        }

        window.location.href = url.toString();
    }

    function getSecureHash() {
        const queryHash = new URLSearchParams(window.location.search).get('sh');
        if (queryHash) {
            return queryHash;
        }

        if (typeof secureHash !== 'undefined' && secureHash) {
            return secureHash;
        }

        const hashInput = document.querySelector('input[name="sh"], input[name="secureHash"]');
        return hashInput ? hashInput.value : '';
    }

    function buildGuildMarketUrl() {
        const url = new URL('/game/index.php', window.location.origin);
        url.searchParams.set('mod', 'guildMarket');
        url.searchParams.set('fl', '0');
        url.searchParams.set('fq', '-1');
        url.searchParams.set('f', '0');
        url.searchParams.set('qry', '');
        url.searchParams.set('seller', '');
        url.searchParams.set('s', 'd');
        url.searchParams.set('p', '1');

        const hash = getSecureHash();
        if (hash) {
            url.searchParams.set('sh', hash);
        }

        return url.toString();
    }

    function hasPendingGuildMarketPacks() {
        try {
            const parsed = JSON.parse(localStorage.getItem('tdmGuildMarketPendingPacks') || '[]');
            return Array.isArray(parsed) && parsed.length > 0;
        } catch (error) {
            return false;
        }
    }

    function shouldPauseForGuildMarket() {
        if (!guildMarketAutoBuyEnabled) {
            return false;
        }

        if (!hasPendingGuildMarketPacks() && player.gold < guildMarketAutoBuyMinGold) {
            return false;
        }

        const cooldownUntil = Number(sessionStorage.getItem('tdmGuildMarketCooldownUntil') || '0');
        if (cooldownUntil > Date.now()) {
            return false;
        }

        const currentMod = new URL(window.location.href).searchParams.get('mod');
        if (currentMod === 'guildMarket') {
            console.log('TDM Protect Gold: pause Auto Go tren guildMarket de mua/ban.');
            return true;
        }

        window.location.href = buildGuildMarketUrl();
        return true;
    }

    /****************
    *    Auto Go    *
    ****************/

    function autoGo() {

        // Variables

        const currentTime = new Date().getTime();
        const clickDelay = getRandomInt(900, 2400);

        const liveHpRaw = ($("#header_values_hp_percent").first().text() || '').replace(/[^0-9]/gi, '');
        if (liveHpRaw !== '') {
            player.hp = Number(liveHpRaw);
        }
        if (player.hp >= 10) {
            document.getElementById("lowHealth")?.remove();
        }

        if (localStorage.getItem('tdmUnderworldEnabled') === 'true' && (window.location.href.includes('mod=underworld') || document.body.classList.contains('underworld') || document.querySelector('#submenu2 a[href*="mod=underworld"]'))) {
            return;
        }

        if (window.tdmHealRunning || window.tdmHealScanRunning || (window.tdmScheduler && window.tdmScheduler.isLocalBusy())) {
            const now = Date.now();
            if (!window._tdmAutoGoWaitLogAt || now - window._tdmAutoGoWaitLogAt > 5000) {
                window._tdmAutoGoWaitLogAt = now;
                console.log('[TDM AutoGo] Dang cho tac vu trong tab (' + (window.tdmScheduler?.getActiveTask() || 'heal') + ') hoan tat...');
            }
            setTimeout(autoGo, 500);
            return;
        }

        if (shouldPauseForGuildMarket()) {
            return;
        }

        // Cap nhat cooldown quest tu live DOM (menu Pantheon hoac trang Quest) neu co
        const liveQuestCooldown = readQuestCooldownTime();
        if (liveQuestCooldown && liveQuestCooldown > 0) {
            nextQuestTime = currentTime + liveQuestCooldown;
            localStorage.setItem('nextQuestTime', nextQuestTime);
        }

        // Claim Daily Reward

        if (document.getElementById("blackoutDialogLoginBonus") !== null) {
            setTimeout(function () {
                document.getElementById("blackoutDialogLoginBonus").getElementsByTagName("input")[0].click();
            }, clickDelay);
        };

        // Close Notifications

        const dialog = document.getElementById("blackoutDialognotification");

        if (
            dialog &&
            dialog.offsetParent !== null
        ) {
            setTimeout(function () {
                dialog.getElementsByTagName("input")[0]?.click();
            }, clickDelay);
        }

        /***************
        *   Use Food   *
        ***************/

        if (player.hp < 10) {
            const now = Date.now();
            if (typeof window.tdmTriggerHeal === 'function' && now - (window._tdmLowHpHealTriedAt || 0) > 10000) {
                window._tdmLowHpHealTriedAt = now;
                console.log("Low health (<10%), đang thử tự ăn food...");
                window.tdmTriggerHeal().finally(function () {
                    setTimeout(autoGo, 800);
                });
                return;
            }

            console.log("Low health");

            function showLowHealthAlert() {
                if (document.getElementById("lowHealth")) {
                    return;
                }
                var lowHealthAlert = document.createElement("div");
                lowHealthAlert.setAttribute("id", "lowHealth")
                lowHealthAlert.setAttribute("style", `
                    display: block;
                    position: absolute;
                    top: 120px;
                    left: 506px;
                    width: 365px;
                    padding: 20px 0;
                    color: #ea1414;
                    background-color: #000000db;
                    font-size: 20px;
                    border-radius: 25px;
                    border-left: 10px solid #ea1414;
                    border-right: 10px solid #ea1414;
                    z-index: 999;
                `);
                lowHealthAlert.innerHTML = '<span>Low Health!</span>';
                document.getElementById("header_game").insertBefore(lowHealthAlert, document.getElementById("header_game").children[0]);
            };
            showLowHealthAlert();
            setTimeout(autoGo, 30000);
        }

        /****************
        * Handle Quests *
        ****************/

        else if (doQuests === true && nextQuestTime < currentTime) {
            function setNextQuestTime(delayMs) {
                nextQuestTime = Date.now() + delayMs;
                localStorage.setItem('nextQuestTime', nextQuestTime);
            }

            function continueAfterQuestAction() {
                setNextQuestTime(10 * 1000);
                setTimeout(function () {
                    autoGo();
                }, getRandomInt(1600, 2600));
            }

            function completeQuests() {
                const inPanteonPage = $("body").first().attr("id") === "questsPage";

                if (!inPanteonPage) {
                    goToQuestsPage();
                } else {
                    const completedQuests = $("#content .contentboard_slot a.quest_slot_button_finish");

                    if (completedQuests.length) {
                        completedQuests[0].click();
                        continueAfterQuestAction();
                    } else {
                        repeatQuests();
                    }
                }
            };

            function repeatQuests() {
                const failedQuests = $("#content .contentboard_slot a.quest_slot_button_restart");

                if (failedQuests.length) {
                    failedQuests[0].click();
                    continueAfterQuestAction();
                } else {
                    takeQuest();
                }
            }

            // Start Fix custom
            function rerollQuests() {
                const rerollButton = document.querySelector('#quest_footer_reroll input');
                if (!rerollButton || rerollButton.disabled || rerollButton.classList.contains('disabled')) {
                    checkNextQuestTime();
                    return;
                }

                // Tranh loop reroll lien tuc
                const lastReroll = Number(sessionStorage.getItem('tdmLastQuestReroll') || 0);
                if (Date.now() - lastReroll < 10 * 1000) {
                    console.log('TDM quest: vua reroll cach day duoi 10s, tranh loop.');
                    checkNextQuestTime();
                    return;
                }
                sessionStorage.setItem('tdmLastQuestReroll', Date.now());

                const onclick = rerollButton.getAttribute('onclick') || '';
                const urlMatch = onclick.match(/document\.location\.href\s*=\s*['"]([^'"]+)['"]/);
                if (urlMatch) {
                    window.location.href = urlMatch[1].replace(/&amp;/g, '&');
                    return;
                }

                rerollButton.click();
                continueAfterQuestAction();
            }

            function takeQuest() {
                const liveQuestCooldown = readQuestCooldownTime();
                if (liveQuestCooldown && liveQuestCooldown > 0) {
                    setNextQuestTime(liveQuestCooldown + 1500);
                    setTimeout(function () {
                        autoGo();
                    }, getRandomInt(1000, 2000));
                    return;
                }

                const canTakeQuest = $("#content .contentboard_slot a.quest_slot_button_accept");

                if (canTakeQuest.length) {
                    function getIconName(url, title = "", timeDiv = null) {
                        const normalizedTitle = String(title || '').trim();

                        if (/\bsuccession\b/i.test(normalizedTitle)) {
                            return { type: null, reason: 'succession' };
                        }

                        if (timeDiv) {
                            return { type: null, reason: 'time limit' };
                        }

                        if (url.includes('icon_combat_')) {
                            return { type: 'combat' };
                        }

                        if (url.includes('icon_arena_')) {
                            return { type: 'arena' };
                        }

                        if (url.includes('icon_grouparena_')) {
                            return { type: 'circus' };
                        }

                        if (url.includes('icon_expedition_')) {
                            return { type: 'expedition' };
                        }

                        if (url.includes('icon_dungeon_')) {
                            return { type: 'dungeon' };
                        }

                        if (url.includes('icon_items_')) {
                            return { type: 'items' };
                        }

                        return { type: null, reason: 'unknown icon' };
                    }

                    const availableQuests = $("#content .contentboard_slot_inactive");

                    for (const quest of availableQuests) {
                        const iconDiv = quest.getElementsByClassName("quest_slot_icon")[0];
                        const titleDiv = quest.getElementsByClassName("quest_slot_title")[0];
                        const timeDiv = quest.getElementsByClassName("quest_slot_time")[0];

                        const questType = getIconName(
                            iconDiv?.style.backgroundImage || '',
                            titleDiv?.innerText || '',
                            timeDiv
                        );

                        if (!questType.type) {
                            console.log(`TDM quest skip (${questType.reason}): ${titleDiv?.innerText || ''}`);
                            continue;
                        }

                        if (questTypes[questType.type]) {
                            const acceptButton = quest.getElementsByClassName("quest_slot_button_accept")[0];
                            if (acceptButton) {
                                acceptButton.click();
                                continueAfterQuestAction();
                            } else {
                                checkNextQuestTime();
                            }
                            return;
                        }

                        console.log(`TDM quest skip (${questType.type} disabled): ${titleDiv?.innerText || ''}`);
                    }

                    console.log('TDM quest: khong co quest phu hop voi settings, reroll.');
                    rerollQuests();
                    return;
                } else {
                    // Khong con slot nao de nhan quest
                    checkNextQuestTime();
                }
            }
            // End fix custom

            function checkNextQuestTime() {
                const cd = readQuestCooldownTime();
                const delay = (cd && cd > 0) ? cd + 1500 : 3 * 60 * 1000;
                setNextQuestTime(delay);
                setTimeout(function () {
                    autoGo();
                }, getRandomInt(1000, 2000));
            }

            setTimeout(function () {
                completeQuests();
            }, clickDelay);
        }

        /****************
        * Go Expedition *
        ****************/

        else if (doExpedition === true && document.getElementById("cooldown_bar_fill_expedition").classList.contains("cooldown_bar_fill_ready") === true) {
            function goExpedition() {
                const inExpeditionPage = document.body.id === "locationPage"; // không cần jQuery nếu bạn muốn nhẹ

                const content = document.getElementById("content");
                const imgs = content?.getElementsByTagName('img');
                const secondImg = imgs?.[1];
                const src = secondImg?.getAttribute('src');
                const inEventExpeditionPage = src === 'img/ui/expedition_points2.png';

                if (!inExpeditionPage || inEventExpeditionPage) {
                    document.getElementsByClassName("cooldown_bar_link")?.[0]?.click();
                } else {
                    document.getElementsByClassName("expedition_button")?.[monsterId]?.click();
                }
            }

            setTimeout(function () {
                goExpedition();
            }, clickDelay);

        }

        /**************
        * Go Dungeon  *
        **************/

        else if (window.tdmDungeon?.isReady()) {
            window.tdmDungeon.go(clickDelay);
        }

        /************************
        * Go Arena Provinciarum *
        ************************/

        else if (doArena === true && document.getElementById("cooldown_bar_fill_arena").classList.contains("cooldown_bar_fill_ready") === true) {
            function goArena(retryCount = 0) {
                const inArenaPage = document.getElementsByTagName("body")[0].id === "arenaPage";

                if (!inArenaPage && player.level < 10) {
                    document.getElementsByClassName("cooldown_bar_link")[1].click();
                } else if (!inArenaPage) {
                    document.getElementsByClassName("cooldown_bar_link")[2].click();
                } else {
                    const inArenaProvPage = document.getElementById("mainnav")?.getElementsByTagName("td")[1]?.firstElementChild?.classList.contains("awesome-tabs") && document.getElementById("mainnav")?.getElementsByTagName("td")[1]?.firstElementChild?.classList.contains("current");

                    if (!inArenaProvPage) {
                        document.getElementById("mainnav").getElementsByTagName("td")[1].firstElementChild.click();
                    } else {
                        const own2 = document.getElementById("own2");
                        if (!own2) {
                            if (retryCount < 4) {
                                setTimeout(function () {
                                    goArena(retryCount + 1);
                                }, 1200);
                            } else {
                                setTimeout(autoGo, 2500);
                            }
                            return;
                        }
                        const tds = own2.getElementsByTagName("td");
                        const levels = [];
                        [1, 5, 9, 13, 17].forEach(function (idx) {
                            levels.push(Number(tds[idx]?.firstChild?.nodeValue || 0));
                        });

                        let opponentIndex;

                        if (arenaOpponentLevel === "min") {
                            opponentIndex = getSmallestIntIndex(levels)
                        } else if (arenaOpponentLevel === "max") {
                            opponentIndex = getLargestIntIndex(levels)
                        } else {
                            opponentIndex = getRandomIntIndex(levels)
                        }

                        const attackBtn = own2.getElementsByClassName("attack")[opponentIndex]
                            || document.getElementsByClassName("attack")[opponentIndex];
                        if (attackBtn) {
                            attackBtn.click();
                            setTimeout(autoGo, 5000);
                        } else {
                            setTimeout(autoGo, 2500);
                        }
                    }
                }
            };

            setTimeout(function () {
                goArena();
            }, clickDelay + 600);

        }

        /*************************
        * Go Circus Provinciarum *
        *************************/

        else if (doCircus === true && document.getElementById("cooldown_bar_fill_ct").classList.contains("cooldown_bar_fill_ready") === true) {
            function goCircus(retryCount = 0) {
                const inArenaPage = document.getElementsByTagName("body")[0].id === "arenaPage";

                if (!inArenaPage) {
                    document.getElementsByClassName("cooldown_bar_link")[3].click();
                } else {
                    const inCircusProvPage = document.getElementById("mainnav")?.getElementsByTagName("td")[3]?.firstElementChild?.classList.contains("awesome-tabs") && document.getElementById("mainnav")?.getElementsByTagName("td")[3]?.firstElementChild?.classList.contains("current");

                    if (!inCircusProvPage) {
                        document.getElementById("mainnav").getElementsByTagName("td")[3].firstElementChild.click();
                    } else {
                        const own3 = document.getElementById("own3");
                        if (!own3) {
                            if (retryCount < 4) {
                                setTimeout(function () {
                                    goCircus(retryCount + 1);
                                }, 1200);
                            } else {
                                setTimeout(autoGo, 2500);
                            }
                            return;
                        }
                        const tds = own3.getElementsByTagName("td");
                        const levels = [];
                        [1, 5, 9, 13, 17].forEach(function (idx) {
                            levels.push(Number(tds[idx]?.firstChild?.nodeValue || 0));
                        });

                        let opponentIndex;

                        if (circusOpponentLevel === "min") {
                            opponentIndex = getSmallestIntIndex(levels)
                        } else if (circusOpponentLevel === "max") {
                            opponentIndex = getLargestIntIndex(levels)
                        } else {
                            opponentIndex = getRandomIntIndex(levels)
                        }

                        const attackBtn = own3.getElementsByClassName("attack")[opponentIndex]
                            || document.getElementsByClassName("attack")[opponentIndex];
                        if (attackBtn) {
                            attackBtn.click();
                            setTimeout(autoGo, 5000);
                        } else {
                            setTimeout(autoGo, 2500);
                        }
                    };
                };
            };

            setTimeout(function () {
                goCircus();
            }, clickDelay + 600);

        }

        /************************
        *  Go Event Expedition  *
        ************************/

        else if (doEventExpedition === true && nextEventExpeditionTime < currentTime && eventPoints > 0) {
            function goEventExpedition() {
                const inEventExpeditionPage = document.getElementById("submenu2").getElementsByClassName("menuitem active glow")[0];

                if (!inEventExpeditionPage) {
                    document.getElementById("submenu2").getElementsByClassName("menuitem glow")[0].click();
                } else {
                    eventPoints = document.getElementById("content").getElementsByClassName("section-header")[0].getElementsByTagName("p")[1].firstChild.nodeValue.replace(/[^0-9]/gi, '')
                    localStorage.setItem('eventPoints', JSON.stringify({ count: eventPoints, date: currentDate }));

                    const isTimer = $('#content .ticker').first()

                    if (isTimer.length) {
                        nextEventExpeditionTime = currentTime + Number($('#content .ticker').first().attr('data-ticker-time-left'));
                        localStorage.setItem('nextEventExpeditionTime', nextEventExpeditionTime);

                        location.reload();
                    } else if (eventPoints == 0) {
                        location.reload();
                    } else if (eventPoints == 1 && eventMonsterId == 3) {
                        localStorage.setItem('eventPoints', JSON.stringify({ count: 0, date: currentDate }));

                        document.getElementsByClassName("expedition_button")[2].click();
                    } else {
                        if (eventMonsterId == 3) {
                            localStorage.setItem('eventPoints', JSON.stringify({ count: eventPoints - 2, date: currentDate }));
                        } else {
                            localStorage.setItem('eventPoints', JSON.stringify({ count: eventPoints - 1, date: currentDate }));
                        }

                        nextEventExpeditionTime = currentTime + 303000;
                        localStorage.setItem('nextEventExpeditionTime', nextEventExpeditionTime);

                        document.getElementsByClassName("expedition_button")[eventMonsterId].click();
                    }
                }
            };

            setTimeout(function () {
                goEventExpedition();
            }, clickDelay);

        }

        /***********************
        * Wait for Next Action *
        ***********************/

        else {

            /******************
            *    Fast Mode    *
            ******************/

            if (safeMode === false) {
                const actions = [];
                const liveQuestCooldown = readQuestCooldownTime();
                if (liveQuestCooldown) {
                    nextQuestTime = currentTime + liveQuestCooldown;
                    localStorage.setItem('nextQuestTime', nextQuestTime);
                }

                if (doExpedition === true) {
                    const timeTo = convertTimeToMs(document.getElementById("cooldown_bar_text_expedition")?.innerText || "");

                    actions.push({
                        name: 'expedition',
                        time: timeTo,
                        index: 0
                    });
                };

                if (doDungeon === true) {
                    const timeTo = convertTimeToMs(document.getElementById("cooldown_bar_text_dungeon")?.innerText || "");

                    actions.push({
                        name: 'dungeon',
                        time: timeTo,
                        index: 1
                    });
                };

                if (doArena === true) {
                    const timeTo = convertTimeToMs(document.getElementById("cooldown_bar_text_arena")?.innerText || "");

                    actions.push({
                        name: 'arena',
                        time: timeTo,
                        index: 2,
                    });
                };

                if (doCircus === true) {
                    const timeTo = convertTimeToMs(document.getElementById("cooldown_bar_text_ct")?.innerText || "");

                    actions.push({
                        name: 'circusTurma',
                        time: timeTo,
                        index: 3,
                    });
                };

                if (doEventExpedition === true && eventPoints > 0) {
                    const timeTo = localStorage.getItem('nextEventExpeditionTime') - currentTime;

                    actions.push({
                        name: 'eventExpedition',
                        time: timeTo,
                        index: 4,
                    });
                };

                if (doQuests === true && nextQuestTime > currentTime) {
                    actions.push({
                        name: 'quests',
                        time: nextQuestTime - currentTime,
                        index: 5,
                    });
                };

                function getNextAction(actions) {
                    if (!actions.length) {
                        return null;
                    }

                    let index = 0;
                    let minValue = actions[0].time;

                    for (let i = 1; i < actions.length; i++) {
                        if (actions[i].time < minValue) {
                            minValue = actions[i].time;
                            index = i;
                        }
                    };
                    return actions[index]
                };

                const nextAction = getNextAction(actions);

                if (!nextAction) {
                    return;
                }

                function formatTime(timeInMs) {
                    if (timeInMs < 1000) {
                        return "0:00:00"
                    };

                    let timeInSecs = timeInMs / 1000;
                    timeInSecs = Math.round(timeInSecs);
                    let secs = timeInSecs % 60;
                    if (secs < 10) {
                        secs = "0" + secs;
                    };
                    timeInSecs = (timeInSecs - secs) / 60;
                    let mins = timeInSecs % 60;
                    if (mins < 10) {
                        mins = "0" + mins;
                    };
                    let hrs = (timeInSecs - mins) / 60;

                    return hrs + ':' + mins + ':' + secs;
                };

                var nextActionWindow = document.createElement("div");

                const getRunningTaskLabel = () => {
                    const task = window.tdmScheduler ? window.tdmScheduler.getActiveTask() : null;
                    if (task === 'heal' || window.tdmHealRunning) return 'Auto Heal';
                    if (task === 'healScan' || window.tdmHealScanRunning) return 'Heal Scan';
                    if (task === 'packageRotation' || window.tdmPackageRotationRunning) return 'Package Rotation';
                    if (task === 'smelter') return 'Smelter';
                    if (task === 'guildMarket') return 'Guild Market';
                    return task || '';
                };

                function showNextActionWindow() {
                    nextActionWindow.setAttribute("id", "nextActionWindow")
                    nextActionWindow.setAttribute("style", `
                        display: block;
                        position: absolute;
                        top: 120px;
                        left: 506px;
                        height: 72px;
                        width: 365px;
                        padding-top: 13px;
                        color: #58ffbb;
                        background-color: #000000db;
                        font-size: 20px;
                        border-radius: 20px;
                        border-left: 10px solid #58ffbb;
                        border-right: 10px solid #58ffbb;
                        z-index: 999;
                    `);
                    const runningLabel = getRunningTaskLabel();
                    nextActionWindow.innerHTML = `
                        <span style="color: #fff;">${content.nextAction}: </span>
                        <span>${content[nextAction.name]}</span></br>
                        <span style="color: #fff;">${content.in}: </span>
                        <span>${formatTime(nextAction.time)}</span>`
                        + (runningLabel ? `</br><span style="color: #ffd700; font-size: 12px;">Running: ${runningLabel}...</span>` : '');
                    document.getElementById("header_game").insertBefore(nextActionWindow, document.getElementById("header_game").children[0]);
                };
                showNextActionWindow();

                let nextActionCounter;

                nextActionCounter = setInterval(function () {
                    nextAction.time = nextAction.time - 1000;

                    const runningLabel = getRunningTaskLabel();
                    nextActionWindow.innerHTML = `
                        <span style="color: #fff;">${content.nextAction}: </span>
                        <span>${content[nextAction.name]}</span></br>
                        <span style="color: #fff;">${content.in}: </span>
                        <span>${formatTime(nextAction.time)}</span>`
                        + (runningLabel ? `</br><span style="color: #ffd700; font-size: 12px;">Running: ${runningLabel}...</span>` : '');

                    if (nextAction.time <= 0) {
                        clearInterval(nextActionCounter);

                        if (nextAction.index === 4) {
                            document.getElementById("submenu2").getElementsByClassName("menuitem glow")[0].click();
                        }
                        else if (nextAction.index === 5) {
                            goToQuestsPage();
                        }
                        else {
                            setTimeout(function () {
                                document.getElementsByClassName("cooldown_bar_link")[nextAction.index].click();
                            }, clickDelay);
                        };
                    };
                }, 1000);
            }

            /******************
            *    Safe Mode    *
            ******************/

            else {
                //TODO
                console.log("No safe mode yet")
            };
        };
    };

    if (autoGoActive) {
        setTimeout(autoGo, 600);
    };

    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
        chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
            if (!request || request.type !== 'TDM_GET_CHAR_STATS') return;
            try {
                const num = (sel) => {
                    const el = document.querySelector(sel);
                    if (!el) return null;
                    const m = (el.textContent || '').replace(/[.,\s]/g, '').match(/\d+/);
                    return m ? parseInt(m[0], 10) : null;
                };
                const range = (sel) => {
                    const el = document.querySelector(sel);
                    if (!el) return [null, null];
                    const m = (el.textContent || '').replace(/[.,]/g, '').match(/(\d+)\s*-\s*(\d+)/);
                    return m ? [parseInt(m[1], 10), parseInt(m[2], 10)] : [null, null];
                };
                const parseMaxHp = () => {
                    const el = document.querySelector('#char_leben_tt');
                    if (el && el.dataset && el.dataset.tooltip) {
                        const m = el.dataset.tooltip.replace(/\\\//g, '/').match(/(\d+)\s*\/\s*(\d+)/);
                        if (m) return parseInt(m[2], 10);
                    }
                    return num('#char_leben');
                };
                const parseBasic = (sel) => {
                    const el = document.querySelector(sel);
                    if (el && el.dataset && el.dataset.tooltip) {
                        const m = el.dataset.tooltip.match(/Basic:"\s*,\s*(\d+)/);
                        if (m) return parseInt(m[1], 10);
                    }
                    return null;
                };
                const level = num('#header_values_level') || num('#char_level');
                const [dmgMin, dmgMax] = range('#char_schaden');
                const armour = num('#char_panzer');
                const hp = parseMaxHp();
                const stats = {
                    level: level,
                    hp: hp,
                    dmgMin: dmgMin,
                    dmgMax: dmgMax,
                    armour: armour,
                    str: num('#char_f0'),
                    dex: num('#char_f1'),
                    agi: num('#char_f2'),
                    con: num('#char_f3'),
                    cha: num('#char_f4'),
                    int: num('#char_f5'),
                    basicStr: parseBasic('#char_f0_tt'),
                    basicDex: parseBasic('#char_f1_tt'),
                    basicAgi: parseBasic('#char_f2_tt'),
                    basicCon: parseBasic('#char_f3_tt'),
                    basicCha: parseBasic('#char_f4_tt'),
                    basicInt: parseBasic('#char_f5_tt'),
                    url: window.location.href
                };
                sendResponse({ ok: true, stats: stats });
            } catch (e) {
                sendResponse({ ok: false, error: String(e) });
            }
            return true;
        });
    }

})();
