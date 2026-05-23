/**
 * Café Elixir - Core Javascript
 * Manages responsive menu, shopping cart drawer, recommendation finder, and filter system.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Modules
  initHeaderScroll();
  initMobileNav();
  initCartSystem();
  initCoffeeFinder();
  initMenuFilters();
  initContactForm();
});

/* ==========================================================================
   Header Scroll Effect
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const checkScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', checkScroll);
  checkScroll(); // Run once on load
}

/* ==========================================================================
   Mobile Navigation Drawer
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  
  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener('click', () => {
    toggleBtn.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close mobile nav when clicking a link
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggleBtn.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });
}

/* ==========================================================================
   Simulated Shopping Cart System (LocalStorage Based)
   ========================================================================== */
function initCartSystem() {
  let cart = JSON.parse(localStorage.getItem('cafe_elixir_cart')) || [];
  
  const cartTrigger = document.querySelector('.cart-trigger');
  const cartDrawer = document.querySelector('.cart-drawer');
  const cartClose = document.querySelector('.cart-close');
  const cartOverlay = document.querySelector('.cart-overlay');
  const cartItemsContainer = document.querySelector('.cart-items');
  const cartBadge = document.querySelector('.cart-badge');
  const cartTotalVal = document.getElementById('cart-total-value');
  const checkoutBtn = document.querySelector('.cart-checkout-btn');

  // Open/Close Drawer Functions
  const openCart = () => {
    if (cartDrawer) cartDrawer.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('open');
    renderCart();
  };

  const closeCart = () => {
    if (cartDrawer) cartDrawer.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('open');
  };

  if (cartTrigger) cartTrigger.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Add event listener to standard document for dynamically added "add to cart" buttons
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.add-to-cart-btn');
    if (addBtn) {
      const id = addBtn.dataset.id;
      const name = addBtn.dataset.name;
      const price = parseFloat(addBtn.dataset.price);
      const img = addBtn.dataset.img;
      addToCart(id, name, price, img);
      
      // Visual feedback on button
      const originalContent = addBtn.innerHTML;
      addBtn.innerHTML = '<span>Added! ✓</span>';
      addBtn.style.backgroundColor = '#62d88e';
      addBtn.style.color = '#121212';
      addBtn.style.borderColor = '#62d88e';
      setTimeout(() => {
        addBtn.innerHTML = originalContent;
        addBtn.style.backgroundColor = '';
        addBtn.style.color = '';
        addBtn.style.borderColor = '';
      }, 1000);
    }
  });

  // Add Item to Cart
  const addToCart = (id, name, price, img) => {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({ id, name, price, img, qty: 1 });
    }
    updateCart();
    
    // Auto-open cart for premium feel
    setTimeout(openCart, 200);
  };

  // Update Cart State & LocalStorage
  const updateCart = () => {
    localStorage.setItem('cafe_elixir_cart', JSON.stringify(cart));
    updateCartBadge();
    renderCart();
  };

  // Update Badge Count
  const updateCartBadge = () => {
    if (!cartBadge) return;
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    if (totalQty > 0) {
      cartBadge.textContent = totalQty;
      cartBadge.classList.add('active');
    } else {
      cartBadge.classList.remove('active');
    }
  };

  // Render Cart DOM Items
  const renderCart = () => {
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="cart-empty-message">Your cart is empty.</p>';
      if (cartTotalVal) cartTotalVal.textContent = '$0.00';
      if (checkoutBtn) checkoutBtn.setAttribute('disabled', 'true');
      return;
    }

    if (checkoutBtn) checkoutBtn.removeAttribute('disabled');
    cartItemsContainer.innerHTML = '';
    
    let total = 0;

    cart.forEach(item => {
      const itemSubtotal = item.price * item.qty;
      total += itemSubtotal;
      
      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';
      itemEl.innerHTML = `
        <img src="${item.img}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-details">
          <h3 class="cart-item-title">${item.name}</h3>
          <span class="cart-item-price">$${item.price.toFixed(2)}</span>
          <div class="cart-item-qty">
            <button class="qty-btn dec-qty" data-id="${item.id}">-</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn inc-qty" data-id="${item.id}">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-id="${item.id}">Remove</button>
      `;
      
      cartItemsContainer.appendChild(itemEl);
    });

    if (cartTotalVal) {
      cartTotalVal.textContent = `$${total.toFixed(2)}`;
    }

    // Attach Listeners to cart controls inside the drawer
    cartItemsContainer.querySelectorAll('.dec-qty').forEach(btn => {
      btn.addEventListener('click', () => adjustQty(btn.dataset.id, -1));
    });

    cartItemsContainer.querySelectorAll('.inc-qty').forEach(btn => {
      btn.addEventListener('click', () => adjustQty(btn.dataset.id, 1));
    });

    cartItemsContainer.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
    });
  };

  // Adjust Quantity
  const adjustQty = (id, delta) => {
    const item = cart.find(item => item.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(id);
    } else {
      updateCart();
    }
  };

  // Remove Item
  const removeFromCart = (id) => {
    cart = cart.filter(item => item.id !== id);
    updateCart();
  };

  // Mock Checkout Action
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) return;
      
      // High end checkout success alert
      const totalCost = cart.reduce((sum, item) => sum + (item.price * item.qty), 0).toFixed(2);
      
      // Design overlay block alert
      const successModal = document.createElement('div');
      successModal.style.position = 'fixed';
      successModal.style.top = '0';
      successModal.style.left = '0';
      successModal.style.width = '100vw';
      successModal.style.height = '100vh';
      successModal.style.backgroundColor = 'rgba(18, 18, 18, 0.95)';
      successModal.style.display = 'flex';
      successModal.style.flexDirection = 'column';
      successModal.style.alignItems = 'center';
      successModal.style.justifyContent = 'center';
      successModal.style.zIndex = '1000';
      successModal.style.padding = '2rem';
      successModal.style.textAlign = 'center';
      successModal.style.fontFamily = 'var(--font-serif)';
      
      successModal.innerHTML = `
        <div style="max-width: 500px; border: 1px solid var(--accent-gold); padding: 3rem; border-radius: 12px; background-color: var(--bg-secondary);">
          <div style="width: 80px; height: 80px; border-radius: 50%; background-color: rgba(98, 216, 142, 0.1); border: 2px solid #62d88e; color: #62d88e; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; margin: 0 auto 2rem;">✓</div>
          <h2 style="font-size: 2rem; margin-bottom: 1rem;">Order Placed!</h2>
          <p style="font-family: var(--font-sans); color: var(--text-secondary); margin-bottom: 2rem; font-size: 1rem;">
            Thank you for ordering at Café Elixir. Your fresh brews will be ready in 10 minutes.
          </p>
          <div style="font-family: var(--font-sans); font-size: 1.1rem; font-weight: 600; margin-bottom: 2.5rem;">
            Total Paid: <span style="color: var(--accent-gold);">$${totalCost}</span>
          </div>
          <button class="btn btn-primary close-modal-btn">Return to Shop</button>
        </div>
      `;
      
      document.body.appendChild(successModal);
      
      // Clear Cart
      cart = [];
      updateCart();
      closeCart();
      
      successModal.querySelector('.close-modal-btn').addEventListener('click', () => {
        successModal.remove();
      });
    });
  }

  // Initial load sync
  updateCartBadge();
}

/* ==========================================================================
   Home Page Coffee Recommendation Finder Widget
   ========================================================================== */
function initCoffeeFinder() {
  const steps = document.querySelectorAll('.finder-step');
  const findBtn = document.querySelector('.find-my-coffee-btn');
  const resultPanel = document.querySelector('.finder-result');
  const resultTitle = document.querySelector('.finder-result-title');
  const resultDesc = document.querySelector('.finder-result-desc');
  const addRecommendedContainer = document.querySelector('.finder-result-action');
  
  if (!steps.length || !findBtn || !resultPanel) return;

  let selections = {
    temp: null,   // 'hot' | 'cold'
    taste: null   // 'bold' | 'sweet'
  };

  steps.forEach(step => {
    const buttons = step.querySelectorAll('.finder-option-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Clear previous selection in this step
        buttons.forEach(b => b.classList.remove('selected'));
        // Set new selection
        btn.classList.add('selected');
        const key = btn.dataset.step;
        selections[key] = btn.dataset.value;
      });
    });
  });

  findBtn.addEventListener('click', () => {
    if (!selections.temp || !selections.taste) {
      alert('Please make selections for both steps to find your coffee.');
      return;
    }

    let recommendation = {};
    
    // Logic matching user vibes
    if (selections.temp === 'hot' && selections.taste === 'bold') {
      recommendation = {
        name: 'The Elixir Espresso',
        price: 3.50,
        img: 'assets/products_featured.png', // Fallback to main product asset
        desc: 'A signature dark roast is presented. Intense, complex flavors are delivered with double-ristretto depth, and subtle notes of hazelnut and raw dark chocolate are highlighted.'
      };
    } else if (selections.temp === 'hot' && selections.taste === 'sweet') {
      recommendation = {
        name: 'Vanilla Velvet Latte',
        price: 4.75,
        img: 'assets/products_featured.png',
        desc: 'Silky microfoam is poured over a double shot of espresso, which is infused with homemade premium Madagascar vanilla syrup and finished with a warm cinnamon garnish.'
      };
    } else if (selections.temp === 'cold' && selections.taste === 'bold') {
      recommendation = {
        name: 'Nitrogen Cascade Cold Brew',
        price: 4.50,
        img: 'assets/products_featured.png',
        desc: 'A cold brew is steeped for 20 hours and served cold from a nitrogen tap. A creamy mouthfeel is created with zero sugar, and hints of molasses are featured.'
      };
    } else if (selections.temp === 'cold' && selections.taste === 'sweet') {
      recommendation = {
        name: 'Salted Caramel Cold Foam',
        price: 5.25,
        img: 'assets/products_featured.png',
        desc: 'Slow-steeped cold brew is topped with aerated sweet cream cold foam and artisanal salted caramel drizzle.'
      };
    }

    // Display recommendation
    resultTitle.textContent = recommendation.name;
    resultDesc.textContent = recommendation.desc;
    
    // Dynamically insert an add-to-cart action button for the recommended drink
    if (addRecommendedContainer) {
      addRecommendedContainer.innerHTML = `
        <button class="btn btn-primary btn-sm add-to-cart-btn" 
          data-id="${recommendation.name.toLowerCase().replace(/\s+/g, '-')}" 
          data-name="${recommendation.name}" 
          data-price="${recommendation.price}" 
          data-img="${recommendation.img}">
          Add to Order ($${recommendation.price.toFixed(2)})
        </button>
      `;
    }

    resultPanel.style.display = 'block';
    
    // Smooth scroll down to result
    resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

/* ==========================================================================
   Products Page Dynamic Menu Filters
   ========================================================================== */
function initMenuFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  if (!filterBtns.length || !productCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle button states
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterVal = btn.dataset.filter;

      productCards.forEach(card => {
        const category = card.dataset.category;
        
        // Dynamic show/hide animation
        if (filterVal === 'all' || category === filterVal) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300); // Align with CSS transitions
        }
      });
    });
  });
}

/* ==========================================================================
   About Us Page Interactive Contact Form Validation
   ========================================================================== */
function initContactForm() {
  const form = document.querySelector('.contact-form');
  const messageBox = document.querySelector('.form-message');
  
  if (!form || !messageBox) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Mocking API Submission
    const submitBtn = form.querySelector('.form-submit-btn');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.setAttribute('disabled', 'true');
    submitBtn.innerHTML = '<span>Sending Message...</span>';
    
    // Simulate server lag
    setTimeout(() => {
      submitBtn.removeAttribute('disabled');
      submitBtn.innerHTML = originalText;
      
      // Success Alert
      messageBox.textContent = 'Thank you! Your message was sent successfully. We will contact you soon.';
      messageBox.classList.add('success');
      form.reset();
      
      // Hide message after 5 seconds
      setTimeout(() => {
        messageBox.classList.remove('success');
        messageBox.textContent = '';
      }, 5000);
      
    }, 1500);
  });
}
