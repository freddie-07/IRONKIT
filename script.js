// Ironkit Men's Grooming - Core Script
(function() {
  'use strict';

  const C = window.IK || {};

  // Analytics helper
  window.trackEvent = function(name, params) {
    params = params || {};
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params);
    }
    if (typeof window.fbq === 'function') {
      const fbMap = {
        'add_to_cart': 'AddToCart',
        'begin_checkout': 'InitiateCheckout',
        'purchase': 'Purchase',
        'generate_lead': 'Lead'
      };
      if (fbMap[name]) window.fbq('track', fbMap[name], params);
    }
  };

  // 1. Analytics Initialization
  if (C.ga4Id) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + C.ga4Id;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', C.ga4Id);
  }
  if (C.metaPixelId) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.metaPixelId);
    fbq('track', 'PageView');
  }

  // 2. Mobile Navigation
  const menuBtn = document.getElementById('menu');
  const nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', isOpen);
    });

    // Close on link click
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !menuBtn.contains(e.target) && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 3. Persistent Cart & Drawer Management
  const CART_KEY = 'ironkit_cart';

  function getCart() {
    try {
      const data = localStorage.getItem(CART_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {}
    updateCartUI();
  }

  function addToCart(item) {
    const cart = getCart();
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        price: parseInt(item.price, 10),
        size: item.size || '',
        img: item.img || '',
        qty: 1
      });
    }
    saveCart(cart);
    window.trackEvent('add_to_cart', {
      currency: 'INR',
      value: item.price,
      items: [{ item_id: item.id, item_name: item.name, price: item.price, quantity: 1 }]
    });
    openCart();
  }

  function updateQuantity(id, delta) {
    let cart = getCart();
    const item = cart.find(i => i.id === id);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== id);
      }
      saveCart(cart);
    }
  }

  function removeFromCart(id) {
    let cart = getCart();
    cart = cart.filter(i => i.id !== id);
    saveCart(cart);
  }

  // Inject Cart Drawer HTML if missing
  function ensureCartDrawer() {
    if (!document.getElementById('cart-drawer')) {
      const drawerHtml = `
        <div id="cart-overlay" aria-hidden="true"></div>
        <div id="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          <div class="cart-header">
            <h2>Your Bag<i>.</i></h2>
            <button id="cart-close" aria-label="Close Bag">&times;</button>
          </div>
          <div id="cart-items" class="cart-items"></div>
          <div class="cart-footer">
            <div class="cart-summary-row">
              <span>Subtotal:</span>
              <strong id="cart-subtotal">₹0</strong>
            </div>
            <div class="cart-summary-row">
              <span>Delivery & COD:</span>
              <strong style="color:var(--glacial)">FREE</strong>
            </div>
            <div class="cart-summary-row total">
              <span>Total:</span>
              <strong id="cart-total">₹0</strong>
            </div>
            <p class="cart-note">&#10003; Free Delivery & Cash on Delivery / UPI across India</p>
            <a href="checkout.html" id="cart-checkout-btn" class="btn cart-checkout-btn">Proceed to Checkout</a>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', drawerHtml);

      // Bind close events
      const closeBtn = document.getElementById('cart-close');
      const overlay = document.getElementById('cart-overlay');
      if (closeBtn) closeBtn.addEventListener('click', closeCart);
      if (overlay) overlay.addEventListener('click', closeCart);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.getElementById('cart-drawer').classList.contains('open')) {
          closeCart();
        }
      });
    }
  }

  function openCart() {
    ensureCartDrawer();
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer && overlay) {
      drawer.classList.add('open');
      overlay.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
    }
  }

  function closeCart() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (drawer && overlay) {
      drawer.classList.remove('open');
      overlay.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }
  }

  function updateCartUI() {
    ensureCartDrawer();
    const cart = getCart();
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    // Update Header Badge
    const countBadge = document.getElementById('bag-count');
    if (countBadge) {
      countBadge.textContent = totalCount;
    }
    const bagBtn = document.getElementById('bag-btn');
    if (bagBtn) {
      bagBtn.setAttribute('aria-label', `View shopping bag, ${totalCount} items`);
    }

    // Render Drawer Items
    const itemsContainer = document.getElementById('cart-items');
    const subtotalElem = document.getElementById('cart-subtotal');
    const totalElem = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('cart-checkout-btn');

    if (itemsContainer) {
      if (cart.length === 0) {
        itemsContainer.innerHTML = `
          <div class="cart-empty">
            <p style="font-size:18px; color:var(--frost); margin-bottom:8px;">Your bag is empty.</p>
            <p>Built for the daily grind. Add essentials from our collection.</p>
            <p style="margin-top:20px;"><a class="btn" href="products.html">Explore Products</a></p>
          </div>
        `;
        if (checkoutBtn) {
          checkoutBtn.style.pointerEvents = 'none';
          checkoutBtn.style.opacity = '0.5';
        }
      } else {
        itemsContainer.innerHTML = cart.map(item => `
          <div class="cart-item" data-id="${item.id}">
            <img src="${item.img || 'images/ironkit-core-trio-kit.jpg'}" alt="${item.name}" width="64" height="64">
            <div class="cart-item-details">
              <div class="cart-item-title">${item.name}</div>
              <div style="font-size:12px; color:var(--sage);">${item.size ? item.size + ' &middot; ' : ''}₹${item.price}</div>
              <div class="cart-qty-ctrl">
                <button class="qty-btn btn-minus" data-id="${item.id}" aria-label="Decrease quantity">&minus;</button>
                <span class="cart-item-qty">${item.qty}</span>
                <button class="qty-btn btn-plus" data-id="${item.id}" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove ${item.name}">&times;</button>
          </div>
        `).join('');

        if (checkoutBtn) {
          checkoutBtn.style.pointerEvents = 'auto';
          checkoutBtn.style.opacity = '1';
        }

        // Attach item control listeners
        itemsContainer.querySelectorAll('.btn-minus').forEach(b => {
          b.addEventListener('click', () => updateQuantity(b.dataset.id, -1));
        });
        itemsContainer.querySelectorAll('.btn-plus').forEach(b => {
          b.addEventListener('click', () => updateQuantity(b.dataset.id, 1));
        });
        itemsContainer.querySelectorAll('.cart-item-remove').forEach(b => {
          b.addEventListener('click', () => removeFromCart(b.dataset.id));
        });
      }
    }

    if (subtotalElem) subtotalElem.textContent = `₹${subtotal}`;
    if (totalElem) totalElem.textContent = `₹${subtotal}`;

    // If on Checkout page, update checkout summary
    renderCheckoutSummary(cart, subtotal);
  }

  // 4. Global "Add to Bag" Handler
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add');
    if (btn) {
      e.preventDefault();
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      const price = btn.dataset.price;
      const size = btn.dataset.size || '';
      const img = btn.dataset.img || '';

      addToCart({ id, name, price, size, img });

      // Visual feedback
      const originalText = btn.textContent;
      btn.textContent = 'Added ✓';
      btn.classList.add('added');
      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('added');
      }, 1600);
    }

    if (e.target.closest('#bag-btn')) {
      e.preventDefault();
      openCart();
    }
  });

  // 5. Checkout Page Functionality
  function renderCheckoutSummary(cart, subtotal) {
    const summaryContainer = document.getElementById('checkout-summary-items');
    if (!summaryContainer) return;

    const subtotalDisplay = document.getElementById('checkout-subtotal');
    const totalDisplay = document.getElementById('checkout-total');
    const checkoutForm = document.getElementById('checkout-form');
    const emptyNotice = document.getElementById('checkout-empty-notice');

    if (cart.length === 0) {
      summaryContainer.innerHTML = '';
      if (emptyNotice) emptyNotice.style.display = 'block';
      if (checkoutForm) checkoutForm.style.display = 'none';
      if (subtotalDisplay) subtotalDisplay.textContent = '₹0';
      if (totalDisplay) totalDisplay.textContent = '₹0';
    } else {
      if (emptyNotice) emptyNotice.style.display = 'none';
      if (checkoutForm) checkoutForm.style.display = 'block';

      summaryContainer.innerHTML = cart.map(item => `
        <div class="order-row">
          <div>
            <strong>${item.name}</strong>
            <div style="font-size:12px; color:var(--sage);">${item.size ? item.size + ' &middot; ' : ''}Qty: ${item.qty}</div>
          </div>
          <div>₹${item.price * item.qty}</div>
        </div>
      `).join('');

      if (subtotalDisplay) subtotalDisplay.textContent = `₹${subtotal}`;
      if (totalDisplay) totalDisplay.textContent = `₹${subtotal}`;
    }
  }

  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const cart = getCart();
      if (cart.length === 0) return;

      let valid = true;
      const showError = (fieldId, msg) => {
        const errorElem = document.getElementById(fieldId + '-error');
        if (errorElem) errorElem.textContent = msg;
        valid = false;
      };
      const clearError = (fieldId) => {
        const errorElem = document.getElementById(fieldId + '-error');
        if (errorElem) errorElem.textContent = '';
      };

      const name = checkoutForm.fullname.value.trim();
      const email = checkoutForm.email.value.trim();
      const phone = checkoutForm.phone.value.trim();
      const address = checkoutForm.address.value.trim();
      const city = checkoutForm.city.value.trim();
      const pincode = checkoutForm.pincode.value.trim();
      const payment = checkoutForm.payment.value;

      if (!name) showError('fullname', 'Please enter your full name'); else clearError('fullname');
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) showError('email', 'Please enter a valid email address'); else clearError('email');
      if (!phone || !/^[6-9]\d{9}$/.test(phone)) showError('phone', 'Please enter a valid 10-digit mobile number'); else clearError('phone');
      if (!address) showError('address', 'Please enter your delivery street address'); else clearError('address');
      if (!city) showError('city', 'Please enter your city/town'); else clearError('city');
      if (!pincode || !/^\d{6}$/.test(pincode)) showError('pincode', 'Please enter a valid 6-digit postal pincode'); else clearError('pincode');

      if (!valid) return;

      const submitBtn = checkoutForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Placing Order...';

      const orderId = 'IK-2026-' + Math.floor(1000 + Math.random() * 9000);
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      const itemsListText = cart.map(i => `${i.name} (x${i.qty}) - ₹${i.price * i.qty}`).join('; ');

      const formData = new FormData();
      formData.append('_subject', `New Ironkit Order [${orderId}]`);
      formData.append('OrderID', orderId);
      formData.append('Customer_Name', name);
      formData.append('Email', email);
      formData.append('Phone', phone);
      formData.append('Delivery_Address', address);
      formData.append('City', city);
      formData.append('Pincode', pincode);
      formData.append('Payment_Method', payment);
      formData.append('Items', itemsListText);
      formData.append('Order_Total', `₹${subtotal}`);

      try {
        const res = await fetch('https://formsubmit.co/ajax/' + C.formEmail, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: formData
        });
        const out = await res.json();
        if (String(out.success) !== 'true') throw new Error('Order submission rejected');

        window.trackEvent('purchase', {
          transaction_id: orderId,
          value: subtotal,
          currency: 'INR',
          items: cart.map(i => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.qty }))
        });

        // Clear cart
        localStorage.removeItem(CART_KEY);
        updateCartUI();

        // Show Confirmation
        const container = document.getElementById('checkout-container');
        if (container) {
          container.innerHTML = `
            <div class="order-confirm-box">
              <p class="tag">&#10003; Order Confirmed</p>
              <h2>Order ID: ${orderId}<i>.</i></h2>
              <p class="lead">Thank you, ${name}. Your order has been placed successfully.</p>
              <div style="background:var(--bg); padding:20px; border:1px solid var(--line); margin:20px 0;">
                <p><strong>Payment Method:</strong> ${payment}</p>
                <p><strong>Shipping to:</strong> ${address}, ${city} - ${pincode}</p>
                <p><strong>Contact:</strong> Phone: +91 ${phone} &middot; Email: ${email}</p>
                <p><strong>Items Ordered:</strong></p>
                <ul>
                  ${cart.map(i => `<li>${i.name} &times; ${i.qty} &mdash; ₹${i.price * i.qty}</li>`).join('')}
                </ul>
                <p style="font-size:18px; margin-top:12px;"><strong>Total Amount:</strong> <span style="color:var(--glacial)">₹${subtotal}</span> (Free Shipping &amp; COD)</p>
              </div>
              <p>We will contact you via WhatsApp / SMS at <strong>+91 ${phone}</strong> with dispatch and tracking details.</p>
              <p style="margin-top:24px;">
                <a class="btn" href="products.html">Continue Shopping</a>
                <a class="btn ghost" href="index.html">Return Home</a>
              </p>
            </div>
          `;
        }
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Place Order (COD / UPI)';
        const formStatus = document.getElementById('checkout-status');
        if (formStatus) {
          formStatus.textContent = 'Unable to submit order right now. Please call or WhatsApp Alok at +91 6306970140.';
          formStatus.style.color = 'var(--danger)';
        }
      }
    });
  }

  // 6. Contact & Enquiry Form
  const leadForm = document.getElementById('lead');
  if (leadForm) {
    const wanted = new URLSearchParams(location.search).get('product');
    if (wanted && [...leadForm.product.options].some(o => o.value === wanted)) {
      leadForm.product.value = wanted;
    }
    const status = document.getElementById('status');
    const button = leadForm.querySelector('button[type="submit"]');

    leadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!leadForm.reportValidity()) return;
      if (!C.formEmail) {
        status.textContent = 'Form not connected yet. Add your email in config.js.';
        return;
      }
      button.disabled = true;
      status.textContent = 'Sending enquiry...';
      status.style.color = 'var(--glacial)';

      try {
        const data = new FormData(leadForm);
        data.append('_subject', 'New Ironkit Routine Enquiry');
        const res = await fetch('https://formsubmit.co/ajax/' + C.formEmail, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: data
        });
        const out = await res.json();
        if (String(out.success) !== 'true') throw new Error();
        leadForm.reset();
        status.textContent = 'Thank you! We have received your routine request and will contact you shortly.';
        status.style.color = 'var(--frost)';
        window.trackEvent('generate_lead');
      } catch (err) {
        status.textContent = 'Something went wrong. Please email freddieyadav@gmail.com or call +91 6306970140 directly.';
        status.style.color = 'var(--danger)';
      }
      button.disabled = false;
    });
  }

  // 7. Hero Slider Controls
  const slides = document.querySelectorAll('.slide');
  const pauseBtn = document.getElementById('pause');
  if (slides.length && pauseBtn) {
    let currentSlide = 0;
    let isPaused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const updateLabel = () => { pauseBtn.textContent = isPaused ? 'Play' : 'Pause'; };
    updateLabel();

    pauseBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      updateLabel();
    });

    setInterval(() => {
      if (isPaused) return;
      slides[currentSlide].classList.remove('on');
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add('on');
    }, 5500);
  }

  // 8. Products Page Filter Tabs
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        const sections = document.querySelectorAll('.cat');
        sections.forEach(sec => {
          if (filter === 'all' || sec.id === filter) {
            sec.style.display = 'block';
          } else {
            sec.style.display = 'none';
          }
        });
      });
    });
  }

  // Initialize UI on DOM Ready
  ensureCartDrawer();
  updateCartUI();

})();
