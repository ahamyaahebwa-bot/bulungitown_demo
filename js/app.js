/* =====================================================================
   BULUNGI TOWN | app.js
   One file shared by all three pages (Home, Tokens, Restaurant).

   CONTENTS
     1. Helpers .................. small tools used everywhere
     2. Splash screen ............ logo shown on the first visit
     3. Bottom navigation ........ sliding highlight + footer colour change
     4. Pop-ups .................. toast message and modal window
     5. Token balance ............ saved in the browser (demo only)
     6. HOME page ................ games list + party booking form
     7. TOKENS page .............. token packages + mock purchase
     8. RESTAURANT page .......... menu, search, cart, mock order
   ===================================================================== */

(function () {
    'use strict';


    /* =================================================================
       1. HELPERS
       ================================================================= */

    // Short names for finding elements on the page
    const $  = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

    // Which page we are on (set in each HTML file: <body data-page="...">)
    const page = document.body.dataset.page;

    // 50000 -> "UGX 50,000"
    const money = (amount) => 'UGX ' + amount.toLocaleString();

    // Safe wrapper around localStorage (the demo's "database")
    const store = {
        get(key, fallback) {
            try {
                const value = JSON.parse(localStorage.getItem(key));
                return value === null ? fallback : value;
            } catch (error) {
                return fallback;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (error) {
                /* storage blocked: the demo still works, it just forgets */
            }
        }
    };


    /* =================================================================
       2. SPLASH SCREEN
       The splash markup is already in the HTML. A tiny script in the
       <head> adds the class "splash-on" on the first visit of a tab,
       so the logo covers the page from the very first frame.
       ================================================================= */

    const splash = $('.splash');

    if (document.documentElement.classList.contains('splash-on')) {
        sessionStorage.setItem('btSplash', '1');          // remember: already shown

        setTimeout(() => {
            splash.classList.add('off');                  // fade out
            setTimeout(() => splash.remove(), 800);       // then delete it
        }, 2200);
    }


    /* =================================================================
       3. BOTTOM NAVIGATION
       ================================================================= */

    const nav       = $('.nav');
    const navLinks  = $$('a', nav);
    const indicator = $('i', nav);                        // the yellow sliding pill

    // The tab for this page, and the tab we just came from
    const currentTab  = navLinks.find(a => a.dataset.p === page) || navLinks[0];
    const previousTab = navLinks.find(a => a.getAttribute('href') === sessionStorage.getItem('btPrev'));
    sessionStorage.removeItem('btPrev');

    // Colour the chosen tab
    function setActive(link) {
        navLinks.forEach(a => a.classList.toggle('on', a === link));
    }

    // Put the yellow pill under a tab (animate = slide, otherwise jump)
    function moveIndicator(link, animate) {
        indicator.style.transition = animate ? '' : 'none';
        indicator.style.width = link.offsetWidth + 'px';
        indicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    }

    // Runs once the nav has a size. If we came from another tab, start the
    // pill there and slide it across to this page's tab.
    let navReady = false;

    new ResizeObserver(() => {
        if (!nav.offsetWidth) return;

        if (!navReady) {
            navReady = true;

            if (previousTab && previousTab !== currentTab) {
                setActive(previousTab);
                moveIndicator(previousTab, false);
                nav.classList.add('js');                  // hand over from CSS to JS
                indicator.offsetWidth;                    // force the browser to register the start
                requestAnimationFrame(() => {
                    setActive(currentTab);
                    moveIndicator(currentTab, true);
                });
                return;
            }

            nav.classList.add('js');
        }

        setActive(currentTab);
        moveIndicator(currentTab, false);
    }).observe(nav);

    // Remember which tab we are leaving, so the next page can slide from it
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            sessionStorage.setItem('btPrev', currentTab.getAttribute('href'));
        });
    });

    // Turn the nav navy while the footer is on screen (same size, only colour)
    new IntersectionObserver(([entry]) => {
        nav.classList.toggle('ftm', entry.isIntersecting);
    }, { threshold: 0.05 }).observe($('.foot'));


    /* =================================================================
       4. POP-UPS
       ================================================================= */

    // Small message at the top of the screen
    function toast(message) {
        const box = $('#toast');
        box.textContent = message;
        box.classList.add('show');
        setTimeout(() => box.classList.remove('show'), 2200);
    }

    // Window in the middle of the screen. Pass any HTML to show inside it.
    function openModal(html) {
        $('#mb').innerHTML = html;
        $('#modal').classList.add('show');
    }

    function closeModal() {
        $('#modal').classList.remove('show');
    }

    // Close when the dark background or any button marked data-x is tapped
    $('#modal').addEventListener('click', (event) => {
        if (event.target.id === 'modal' || event.target.dataset.x !== undefined) {
            closeModal();
        }
    });


    /* =================================================================
       5. TOKEN BALANCE
       Saved under "btBal". Shown in the top bar (#balTop) and, on the
       Tokens page, in the big balance card (#balBig).
       ================================================================= */

    const getBalance = () => store.get('btBal', 0);

    function setBalance(amount) {
        store.set('btBal', amount);
        $$('#balTop, #balBig').forEach(el => { el.textContent = amount; });
    }

    $('#balTop').textContent = getBalance();              // show the saved balance


    /* =================================================================
       6. HOME PAGE
       ================================================================= */

    if (page === 'home') {

        // ---- 6a. Games list ------------------------------------------
        // tokens = cost per play (sample values for the demo)
        const games = [
            { name: 'Crazy Guitar',        image: 'guitar',  type: 'Music · All ages',    tokens: 10, available: true  },
            { name: 'Air Hockey',          image: 'hockey',  type: 'Sports · 2 players',  tokens: 8,  available: true  },
            { name: 'Operation Firestorm', image: 'storm',   type: 'Shooter · 2 players', tokens: 12, available: true  },
            { name: '3D Moto Racer',       image: 'moto',    type: 'Racing · Solo',       tokens: 12, available: true  },
            { name: 'Speed Racing',        image: 'race',    type: 'Racing · Solo',       tokens: 10, available: true  },
            { name: 'Blazing Shooter',     image: 'blaze',   type: 'Skill · Win prizes',  tokens: 8,  available: true  },
            { name: 'Pirate Treasure',     image: 'pirate',  type: 'Kids & family',       tokens: 6,  available: true  },
            { name: 'Dream Ball',          image: 'dream',   type: 'Skill · Win tickets', tokens: 6,  available: true  },
            { name: 'Fun Claw',            image: 'claw',    type: 'Prizes · All ages',   tokens: 5,  available: true  },
            { name: 'Football Zone',       image: 'soccer',  type: 'Sports · Youth',      tokens: 10, available: false }
        ];

        // Turn each game into a card
        $('#glist').innerHTML = games.map(game => `
            <article class="card game">
                <img src="images/${game.image}.jpg" alt="${game.name}" loading="lazy">
                <div>
                    <span class="tag">🪙 ${game.tokens}</span>
                    <h3>${game.name}</h3>
                    <p>${game.type}</p>
                    <span class="st ${game.available ? '' : 'm'}">${game.available ? 'Available' : 'Maintenance'}</span>
                </div>
            </article>`).join('');

        // ---- 6b. Party booking form ----------------------------------
        const bookingForm = $('#bookf');

        // Do not allow dates in the past
        $('input[type=date]', bookingForm).min = new Date().toISOString().split('T')[0];

        bookingForm.addEventListener('submit', (event) => {
            event.preventDefault();

            // Read every field into one object, then save it in the browser
            const booking = Object.fromEntries(new FormData(bookingForm));
            const bookings = store.get('btBook', []);
            bookings.push(booking);
            store.set('btBook', bookings);

            openModal(`
                <h3>🎉 Party request sent!</h3>
                <p><b>${booking.name}</b>, we have your ${booking.pack} party for
                   <b>${booking.guests}</b> guests on <b>${booking.date}</b> at <b>${booking.time}</b>.</p>
                <p>Demo only: no deposit was charged.</p>
                <button class="btn y" data-x>Done</button>`);

            bookingForm.reset();
        });
    }


    /* =================================================================
       7. TOKENS PAGE
       ================================================================= */

    if (page === 'tokens') {

        // tokens: number of tokens (null = time pass) · pass: unlimited play
        const packages = [
            { name: 'All You Can Play · All Day', big: '∞',     tokens: null, note: 'Unlimited play, open to close', price: 799000, pass: true,  featured: true  },
            { name: 'All You Can Play · 1 Hour',  big: '∞',     tokens: null, note: 'Unlimited play for 60 minutes', price: 249000, pass: true,  featured: true  },
            { name: 'Jackpot',                    big: '1,498', tokens: 1498, note: 'tokens',                        price: 499000, pass: false, featured: true  },
            { name: 'VIP',                        big: '798',   tokens: 798,  note: 'tokens',                        price: 299000, pass: false, featured: false },
            { name: 'Ultimate',                   big: '518',   tokens: 518,  note: 'tokens',                        price: 199000, pass: false, featured: false },
            { name: 'Mega',                       big: '378',   tokens: 378,  note: 'tokens',                        price: 149000, pass: false, featured: false },
            { name: 'Family Package',             big: '238',   tokens: 238,  note: 'tokens',                        price: 99000,  pass: false, featured: false },
            { name: 'Fun',                        big: '168',   tokens: 168,  note: 'tokens',                        price: 74000,  pass: false, featured: false },
            { name: 'Starter Pack',               big: '110',   tokens: 110,  note: 'tokens',                        price: 50000,  pass: false, featured: false }
        ];

        // Draw the package cards
        $('#pk').innerHTML = packages.map((pack, index) => `
            <article class="card tk ${pack.featured ? 'best' : ''}" data-i="${index}">
                <h3>${pack.name}</h3>
                <div class="n">${pack.big}</div>
                <p>${pack.note}</p>
                <div class="p">${money(pack.price)}</div>
                <button class="btn ${pack.pass ? 'y' : 'b'}">Buy</button>
            </article>`).join('');

        $('#balBig').textContent = getBalance();

        // Tapping a card opens the "Confirm purchase" window
        $('#pk').addEventListener('click', (event) => {
            const card = event.target.closest('.tk');
            if (!card) return;

            const pack = packages[card.dataset.i];

            openModal(`
                <h3>Confirm purchase</h3>
                <p>${pack.name}${pack.tokens ? ' · ' + pack.big + ' tokens' : ''}</p>
                <p><b>${money(pack.price)}</b></p>
                <button class="btn y" id="ok">Confirm</button>
                <button class="btn w" data-x>Cancel</button>`);

            // Confirm: add the tokens to the saved balance (demo, no real payment)
            $('#ok').addEventListener('click', () => {
                if (pack.tokens) setBalance(getBalance() + pack.tokens);
                closeModal();
                toast(pack.tokens ? '+' + pack.tokens + ' tokens added 🎉' : 'Pass activated 🎉');
            });
        });
    }


    /* =================================================================
       8. RESTAURANT PAGE
       ================================================================= */

    if (page === 'restaurant') {

        // ---- 8a. Menu data -------------------------------------------
        // category: [emoji, [ [item name, price in thousands of UGX], ... ]]
        const menu = {
            'Appetizers': ['🍟', [
                ['Fries', 7], ['Cheesy Fries', 10], ['Loaded Crispy Fries', 20], ['Loaded Beef Fries', 28],
                ['Crunchito', 21], ['Crispy Strips Platter 2pcs', 17], ['Crispy Chicken Platter 4pcs', 30],
                ['Crispy Strips Platter 6pcs', 44], ['Crispy Chicken Bucket 10pc', 59], ['Chicken Crispy Bucket 20pcs', 110],
                ['Chicken Wings 4pcs', 19], ['Chicken Wings 6pcs', 30], ['Chicken Wings 8pcs', 40], ['Dipped Wings', 37],
                ['Alfredo Pasta', 34], ['Pesto Pasta', 36], ['Arrabiata Pasta', 34], ['Mac & Cheese', 34]
            ]],
            'Salad': ['🥗', [
                ['Caesar Salad', 29], ['Bulungi Salad', 24]
            ]],
            'Sandwich': ['🥪', [
                ['Hot Dog', 28], ['Grilled Chicken Sandwich', 35], ['Twister Lister', 33], ['Turkey and Cheese', 23],
                ['Tuna Sandwich', 27], ['Veggie Sandwich', 23], ['Steak Sandwich', 35]
            ]],
            'Burger': ['🍔', [
                ['Smash Burger', 42], ['Bulungi Burger', 39], ['Fried Chicken Burger', 36],
                ['The Six-Pack Squad', 54], ['Sticky Fire Burger', 41], ['Cheesy Chicken Burger', 40]
            ]],
            'Dessert': ['🍰', [
                ['Tiramisu', 19], ["Cookies n' Cream", 22], ["Berry n' Love", 22], ['Biscof Bliss', 23],
                ['Crepe', 20], ["Fudge n' Ice", 16], ['Merry Cream', 10]
            ]],
            'Drinks': ['🥤', [
                ['Water', 3], ['Soft Drinks', 5], ['Slushies', 9], ['Fresh Juice', 9],
                ['Oreo Milkshake', 19], ['Peanut Butter Milkshake', 19], ['Berries Milkshake', 19], ['Strawberry Milkshake', 19],
                ['Strawberry Mojito', 16], ['Kiwi Mojito', 16], ['Passion Mojito', 16], ['Peach Mojito', 16],
                ['Blue Lagoon', 16], ['Kiwi Lemonade', 16], ['Strawberry Lemonade', 16], ['Peach Lemonade', 16]
            ]],
            'Coffee': ['☕', [
                ['Espresso', 7], ['Machiato', 8], ['Double Espresso', 9], ['Americano', 9], ['Cappuccino', 10],
                ['Latte', 10], ['Iced Coffee', 12], ['Spanish Latte', 12], ['Mocha', 14], ['Affogato', 11]
            ]]
        };

        // Flatten the menu into one list: { name, price, category, emoji }
        const allItems = [];
        Object.entries(menu).forEach(([category, [emoji, items]]) => {
            items.forEach(([name, price]) => {
                allItems.push({ name, price: price * 1000, category, emoji });
            });
        });

        // ---- 8b. State ------------------------------------------------
        let activeCategory = 'All';     // chosen category circle
        let searchText     = '';        // what is typed in the search box
        let cart           = {};        // { item name: quantity }

        // ---- 8c. Category circles ------------------------------------
        const categoryList = [['All', '🍽️'], ...Object.entries(menu).map(([name, data]) => [name, data[0]])];

        $('#cats').innerHTML = categoryList.map(([name, emoji]) => `
            <div class="cat ${name === 'All' ? 'on' : ''}" data-c="${name}">
                <s>${emoji}</s>${name}
            </div>`).join('');

        $('#cats').addEventListener('click', (event) => {
            const circle = event.target.closest('.cat');
            if (!circle) return;

            activeCategory = circle.dataset.c;
            $$('.cat').forEach(c => c.classList.toggle('on', c === circle));
            drawMenu();
        });

        // ---- 8d. Search box ------------------------------------------
        $('#sq').addEventListener('input', (event) => {
            searchText = event.target.value.toLowerCase();
            drawMenu();
        });

        // ---- 8e. Draw the menu + update the floating cart button -----
        // Returns the cart total.
        function drawMenu() {
            const visible = allItems.filter(item =>
                (activeCategory === 'All' || item.category === activeCategory) &&
                item.name.toLowerCase().includes(searchText)
            );

            $('#items').innerHTML = visible.map(item => `
                <article class="card mi">
                    <s>${item.emoji}</s>
                    <div>
                        <h3>${item.name}</h3>
                        <p>${money(item.price)}</p>
                    </div>
                    <div class="q">
                        ${cart[item.name] ? `<button data-m="${item.name}">−</button><b>${cart[item.name]}</b>` : ''}
                        <button data-a="${item.name}">+</button>
                    </div>
                </article>`).join('') || '<p>Nothing found. Try another word.</p>';

            const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
            const total = allItems.reduce((sum, item) => sum + (cart[item.name] || 0) * item.price, 0);
            const cartButton = $('#cartb');

            cartButton.classList.toggle('show', count > 0);
            cartButton.textContent = '🛒 ' + count + ' · ' + money(total);

            return total;
        }

        // ---- 8f. Add (+) and remove (−) buttons ----------------------
        $('#items').addEventListener('click', (event) => {
            const addName    = event.target.dataset.a;
            const removeName = event.target.dataset.m;

            if (addName) cart[addName] = (cart[addName] || 0) + 1;
            if (removeName && --cart[removeName] < 1) delete cart[removeName];

            drawMenu();
        });

        // ---- 8g. Cart window + mock "Place order" --------------------
        $('#cartb').addEventListener('click', () => {
            const total = drawMenu();

            openModal(`
                <h3>Your order</h3>
                ${allItems.filter(item => cart[item.name]).map(item => `
                    <div class="ci">
                        <span>${cart[item.name]} × ${item.name}</span>
                        <b>${money(cart[item.name] * item.price)}</b>
                    </div>`).join('')}
                <p style="margin-top:10px"><b>Total ${money(total)}</b></p>
                <button class="btn y" id="po">Place order</button>
                <button class="btn w" data-x>Keep browsing</button>`);

            // Place order: save it in the browser, empty the cart, show success
            $('#po').addEventListener('click', () => {
                const orders = store.get('btOrders', []);
                orders.push({ cart, total });
                store.set('btOrders', orders);

                cart = {};
                drawMenu();

                openModal(`
                    <h3>✅ Order received!</h3>
                    <p>Your food is being prepared. Demo only: nothing was charged.</p>
                    <button class="btn y" data-x>Great</button>`);
            });
        });

        drawMenu();     // first draw
    }

})();
