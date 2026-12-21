const enableSearchItem = 1;
const shouldEnableSearchItem = enableSearchItem === 1 ? true : false;

if (sessionStorage.getItem('autoGoActive') !== 'true') {
    console.log('SearchItem khong chay vi Auto GO dang tat');
} else if (shouldEnableSearchItem) {
    console.log('SearchItem co hoat dong');

    const searchType = {
        back: document.querySelector('#blackoutDialog .action_buttons #back_to_safety'),
        quick: document.querySelector('#blackoutDialog .action_buttons #back_to_safety + button'),
        thorough: document.querySelector('#blackoutDialog .action_buttons #back_to_safety + button + button'),
    };

    const href = window.location.href;
    const inUnderworld = href.includes('mod=underworld')
        || href.includes('submod=underworld')
        || document.body.classList.contains('underworld')
        || Boolean(document.getElementById('wrapper_game')?.classList.contains('underworld'))
        || Boolean(document.querySelector('#underworld_intro, .underworld_box, #content .underworld, #submenu2 a[href*="mod=underworld"]'));

    if (inUnderworld) {
        if (searchType.back) {
            searchType.back.click();
        }
    } else if (searchType.thorough) {
        searchType.thorough.click();
    } else if (searchType.quick) {
        searchType.quick.click();
    } else if (searchType.back) {
        searchType.back.click();
    }
} else {
    console.log('SearchItem khong hoat dong');
}
