/**
 * PAW HAVEN - Core Public JavaScript
 * File: assets/js/main.js
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Toast Notification System
  // --------------------------------------------------------------------------
  function createToastContainer() {
    let container = document.getElementById('pawhaven-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'pawhaven-toast-container';
      container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      container.style.zIndex = '9999';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = 'success', title = 'Paw Haven Notification') {
    const container = createToastContainer();
    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center text-bg-${type === 'success' ? 'dark' : type} border-0 shadow-lg`;
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body d-flex align-items-center gap-2">
          <i class="bi ${type === 'success' ? 'bi-check-circle-fill text-success' : 'bi-info-circle-fill text-warning'} fs-5"></i>
          <span>${message}</span>
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;
    container.appendChild(toastEl);
    const toast = new bootstrap.Toast(toastEl, { delay: 3500 });
    toast.show();
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  }

  // --------------------------------------------------------------------------
  // 2. Cart Management System (LocalStorage)
  // --------------------------------------------------------------------------
  const CART_KEY = 'pawhaven_cart_items';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [
        {
          id: 'prod-1',
          name: 'Royal Canin Adult Maxi Dry Dog Food (4kg)',
          price: 2499,
          image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=300&q=80',
          qty: 1
        },
        {
          id: 'prod-3',
          name: 'Orthopedic Memory Foam Pet Bed',
          price: 1899,
          image: 'https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=300&q=80',
          qty: 1
        }
      ];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartUI();
  }

  function addToCart(product) {
    const cart = getCart();
    const existingIndex = cart.findIndex(item => item.id === product.id);
    if (existingIndex > -1) {
      cart[existingIndex].qty += (product.qty || 1);
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        qty: product.qty || 1
      });
    }
    saveCart(cart);
    showToast(`Added "<strong>${product.name}</strong>" to your shopping cart!`, 'success');
  }

  function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    showToast('Item removed from cart.', 'info');
  }

  function updateQty(productId, delta) {
    const cart = getCart();
    const item = cart.find(i => i.id === productId);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        removeFromCart(productId);
        return;
      }
      saveCart(cart);
    }
  }

  function updateCartUI() {
    const cart = getCart();
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    // Update Badges
    document.querySelectorAll('.cart-badge-count').forEach(el => {
      el.textContent = totalCount;
    });

    // Update Drawer Content
    const cartContainer = document.getElementById('offcanvas-cart-items');
    const cartSubtotalEl = document.getElementById('offcanvas-cart-subtotal');
    const cartEmptyNotice = document.getElementById('offcanvas-cart-empty');
    const cartFooter = document.getElementById('offcanvas-cart-footer');

    if (cartContainer) {
      if (cart.length === 0) {
        cartContainer.innerHTML = '';
        if (cartEmptyNotice) cartEmptyNotice.classList.remove('d-none');
        if (cartFooter) cartFooter.classList.add('d-none');
      } else {
        if (cartEmptyNotice) cartEmptyNotice.classList.add('d-none');
        if (cartFooter) cartFooter.classList.remove('d-none');

        cartContainer.innerHTML = cart.map(item => `
          <div class="cart-item-row">
            <img src="${item.image}" alt="${item.name}" class="cart-item-thumb">
            <div class="flex-grow-1">
              <h6 class="mb-1 text-truncate" style="max-width: 170px;">${item.name}</h6>
              <div class="text-primary fw-bold mb-2">₹${item.price.toLocaleString()}</div>
              <div class="d-flex align-items-center justify-content-between">
                <div class="quantity-control-group">
                  <button type="button" class="qty-btn" onclick="PawHaven.updateQty('${item.id}', -1)">-</button>
                  <input type="text" class="qty-input" value="${item.qty}" readonly>
                  <button type="button" class="qty-btn" onclick="PawHaven.updateQty('${item.id}', 1)">+</button>
                </div>
                <button type="button" class="btn btn-sm btn-link text-danger p-0 text-decoration-none" onclick="PawHaven.removeFromCart('${item.id}')">
                  <i class="bi bi-trash3"></i>
                </button>
              </div>
            </div>
          </div>
        `).join('');
      }
    }

    if (cartSubtotalEl) {
      cartSubtotalEl.textContent = `₹${subtotal.toLocaleString()}`;
    }
  }

  // --------------------------------------------------------------------------
  // 3. Wishlist System (LocalStorage)
  // --------------------------------------------------------------------------
  const WISHLIST_KEY = 'pawhaven_wishlist_items';

  function getWishlist() {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || ['prod-1', 'prod-2'];
    } catch (e) {
      return [];
    }
  }

  function toggleWishlist(productId, productName = 'Product') {
    let wishlist = getWishlist();
    const index = wishlist.indexOf(productId);
    if (index > -1) {
      wishlist.splice(index, 1);
      showToast(`Removed "<strong>${productName}</strong>" from your wishlist.`, 'info');
    } else {
      wishlist.push(productId);
      showToast(`Added "<strong>${productName}</strong>" to your wishlist!`, 'success');
    }
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    updateWishlistUI();
  }

  function updateWishlistUI() {
    const wishlist = getWishlist();
    document.querySelectorAll('.wishlist-badge-count').forEach(el => {
      el.textContent = wishlist.length;
    });

    document.querySelectorAll('[data-wishlist-id]').forEach(btn => {
      const id = btn.getAttribute('data-wishlist-id');
      const icon = btn.querySelector('i');
      if (wishlist.includes(id)) {
        btn.classList.add('active');
        if (icon) icon.className = 'bi bi-heart-fill text-danger';
      } else {
        btn.classList.remove('active');
        if (icon) icon.className = 'bi bi-heart';
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Quick View Modal System
  // --------------------------------------------------------------------------
  function initQuickView() {
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-quick-view]');
      if (!btn) return;
      
      const rawId = (btn.getAttribute('data-id') || '').toLowerCase().trim();
      const dbProd = PRODUCTS_DATABASE[rawId];

      const title = dbProd ? dbProd.title : (btn.getAttribute('data-title') || 'Premium Pet Product');
      const price = dbProd ? dbProd.price : (btn.getAttribute('data-price') || '1499');
      const image = dbProd ? dbProd.mainImage : (btn.getAttribute('data-image') || 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=600&q=80');
      const category = dbProd ? dbProd.category : (btn.getAttribute('data-category') || 'Pet Supplies');
      const desc = dbProd ? dbProd.shortDesc : (btn.getAttribute('data-desc') || 'Premium vet-certified pet product crafted with care for health and happiness.');
      const finalId = dbProd ? dbProd.id : (rawId || 'dog-food');

      const modalEl = document.getElementById('quickViewModal');
      if (modalEl) {
        const titleEl = document.getElementById('qv-title');
        const priceEl = document.getElementById('qv-price');
        const catEl = document.getElementById('qv-category');
        const imgEl = document.getElementById('qv-image');
        const descEl = document.getElementById('qv-desc');
        const detailsBtn = modalEl.querySelector('a[href*="product-details.html"]');

        if (titleEl) titleEl.textContent = title;
        if (priceEl) priceEl.textContent = '₹' + Number(price).toLocaleString();
        if (catEl) catEl.textContent = category;
        if (imgEl) {
          imgEl.src = image;
          imgEl.alt = title;
        }
        if (descEl) descEl.textContent = desc;
        if (detailsBtn) {
          detailsBtn.href = `product-details.html?id=${encodeURIComponent(finalId)}`;
        }

        const addCartBtn = document.getElementById('qv-add-cart');
        if (addCartBtn) {
          addCartBtn.onclick = function () {
            const qtyInput = document.getElementById('qv-qty');
            const qty = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
            addToCart({ id: finalId, name: title, price: Number(price), image, qty });
            const modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
          };
        }

        const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
        modal.show();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 5. Product Database & Dynamic Product Details Hydration
  // --------------------------------------------------------------------------
  const PRODUCTS_DATABASE = {
    // 1. Royal Canin Adult Maxi Dry Dog Food
    'dog-food': {
      id: 'dog-food',
      category: 'Dog Food & Treats',
      categoryBadge: 'Dog Nutrition',
      title: 'Royal Canin Adult Maxi Dry Dog Food',
      subtitle: 'Nutritious & Balanced Daily Canine Formula (4kg)',
      price: 2499,
      oldPrice: 2899,
      discountBadge: 'Save ₹400 (-15%)',
      stockText: 'In Stock (48 units)',
      rating: 4.9,
      reviewsCount: 84,
      shortDesc: "Nutritious and balanced meals made with quality ingredients to support your dog's health, energy and overall wellbeing. Formulated with organic deboned poultry, essential omega fatty acids, and gentle dietary fiber.",
      highlights: [
        { icon: 'bi-shield-check', text: '<strong>Vet Approved:</strong> 100% Complete &amp; Balanced Daily Recipe' },
        { icon: 'bi-truck', text: '<strong>Fast Delivery:</strong> Free express shipping on this item' },
        { icon: 'bi-arrow-repeat', text: '<strong>Guarantee:</strong> 14-Day Taste Satisfaction Guarantee' },
        { icon: 'bi-heart-pulse', text: '<strong>Joint Vitality:</strong> Enriched with EPA, DHA &amp; Chondroitin' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Comprehensive Canine Nutrition for Active Dogs',
        paragraphs: [
          "Nutritious and balanced meals made with quality ingredients to support your dog's health, energy and overall wellbeing. Specifically tailored for adult large breed and medium dogs to preserve bone density, joint flexibility, and healthy digestive function.",
          "Large breed dogs place intense biomechanical demands on their musculoskeletal structure. Our Premium Dog Food addresses this with enriched chondroprotective agents, high biological value protein, prebiotics, and essential dietary fiber."
        ],
        benefits: [
          '<strong>High Digestibility:</strong> Exclusive formula with easily digestible organic proteins and soluble fiber.',
          '<strong>Bone &amp; Joint Support:</strong> Chondroitin &amp; Glucosamine nourish cartilage under active physical loads.',
          '<strong>Omega 3 (EPA-DHA):</strong> Nourishes skin barrier, reduces itching, and maintains a lustrous shiny coat.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven Nutrition' },
        { label: 'Pet Life Stage', value: 'Adult (1 - 7 years)' },
        { label: 'Breed Size', value: 'Medium & Large Breeds (15kg - 45kg)' },
        { label: 'Crude Protein', value: 'Min 28.0%' },
        { label: 'Crude Fat', value: 'Min 16.0%' },
        { label: 'Key Ingredients', value: 'Deboned Free-Range Turkey, Salmon Meal, Sweet Potato, Brown Rice, Flaxseed, Cranberries, Glucosamine, Probiotics.' }
      ],
      reviews: [
        { name: 'Sarah Jenkins', rating: 5, comment: 'My German Shepherd loves this formula. His coat is shining and his energy is back up!' },
        { name: 'Mark Henderson', rating: 5, comment: 'Fast delivery from Paw Haven and super fresh packaging. Highly recommended!' },
        { name: 'Dr. Arjun Mehta (Veterinarian)', rating: 5, comment: 'Clean nutritional profile, balanced macronutrients, and superior palatability for sensitive stomachs.' }
      ],
      related: ['salmon-kibble', 'puppy-growth-food', 'natural-beef-treats']
    },

    // 2. Multi-level Cat Scratching Tree
    'cat-care': {
      id: 'cat-care',
      category: 'Cat Care & Trees',
      categoryBadge: 'Feline Essentials',
      title: 'Multi-level Cat Scratching Tree',
      subtitle: 'Multi-tier Luxury Cat Activity Tower & Perch (115cm)',
      price: 3299,
      oldPrice: 3799,
      discountBadge: 'Popular Choice',
      stockText: 'In Stock (26 units)',
      rating: 4.8,
      reviewsCount: 112,
      shortDesc: 'A multi-level activity tower designed to give cats a comfortable place to scratch, climb, play and relax. Features natural sisal rope posts, plush nap caves, and elevated observation perches.',
      highlights: [
        { icon: 'bi-shield-check', text: '<strong>Scratch Safe:</strong> 100% Natural Biodegradable Sisal Rope Posts' },
        { icon: 'bi-house-heart', text: '<strong>Cozy Condos:</strong> Ultra-soft plush perches and nap caves' },
        { icon: 'bi-arrow-repeat', text: '<strong>Anti-Topple Design:</strong> Reinforced heavy engineered wood base' },
        { icon: 'bi-award', text: '<strong>Furniture Defense:</strong> Protects sofas while satisfying climbing instincts' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Holistic Feline Activity & Cozy Climbing Sanctuary',
        paragraphs: [
          'A multi-level activity tower designed to give cats a comfortable place to scratch, climb, play and relax. Built with thick natural sisal wrapping to satisfy instinctive claw scratching, keeping household furniture safe while promoting feline agility and relaxation.',
          'Features multi-tier vantage points that cater to cats’ natural desire to observe from elevated perches. The plush covered base and condos provide an inviting sanctuary for afternoon naps.'
        ],
        benefits: [
          '<strong>Furniture Protection:</strong> Natural rough sisal fiber redirects claw maintenance away from sofas and curtains.',
          '<strong>Mental Enrichment:</strong> Includes hanging sisal pom-pom and tiered jumps to keep indoor cats physically active.',
          '<strong>Solid Stability:</strong> Heavy weighted base prevents wobbling even when active adult cats leap at full speed.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven Feline Sanctuary' },
        { label: 'Dimensions', value: '55cm L x 45cm W x 115cm H' },
        { label: 'Material', value: 'Natural Sisal Rope, CARB Phase-2 Certified Wood, Plush Fleece' },
        { label: 'Suitable For', value: 'Kittens and Adult Cats up to 9kg' },
        { label: 'Assembly', value: 'Easy 10-Minute Toolless Assembly with included hardware' },
        { label: 'Care Instructions', value: 'Spot-clean with damp cloth; vacuum friendly' }
      ],
      reviews: [
        { name: 'Emily Thorne', rating: 5, comment: 'My two cats were climbing it before I even finished tightening the final post! Very sturdy and looks stylish in our living room.' },
        { name: 'Carlos Gomez', rating: 5, comment: 'Excellent quality sisal rope. Our sofa is finally safe from sharp claws!' },
        { name: 'Priya Sharma', rating: 5, comment: 'Super soft perches and great height for indoor window viewing.' }
      ],
      related: ['cat-grooming-brush', 'natural-tofu-litter', 'laser-teaser']
    },

    // 3. Orthopedic Memory Foam Pet Bed
    'bedding': {
      id: 'bedding',
      category: 'Beds & Furniture',
      categoryBadge: 'Rest & Comfort',
      title: 'Orthopedic Memory Foam Pet Bed',
      subtitle: 'Therapeutic Joint Support Ergonomic Pet Bed with Bolsters',
      price: 1899,
      oldPrice: 2399,
      discountBadge: 'Save ₹500 (-20%)',
      stockText: 'In Stock (35 units)',
      rating: 4.9,
      reviewsCount: 95,
      shortDesc: 'A supportive memory foam bed designed to provide comfortable and restful sleep for pets. Features therapeutic orthopedic foam, a waterproof internal liner, and a machine-washable plush cover.',
      highlights: [
        { icon: 'bi-shield-check', text: '<strong>Orthopedic Support:</strong> 4-inch High-Density Therapeutic Memory Foam' },
        { icon: 'bi-droplet-half', text: '<strong>100% Waterproof:</strong> Internal TPU liner shields against accidents' },
        { icon: 'bi-arrow-repeat', text: '<strong>Machine Washable:</strong> Removable zippered plush micro-suede cover' },
        { icon: 'bi-gem', text: '<strong>Anti-Slip Base:</strong> Non-skid silicone dot grip backing keeps bed firmly anchored' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Therapeutic Joint Relief & Restorative Sleep',
        paragraphs: [
          'A supportive memory foam bed designed to provide comfortable and restful sleep for pets. Engineered with orthopedic medical-grade foam that contours to your pet’s pressure points, soothing aching joints in senior dogs and promoting deep, restorative sleep for pets of all ages.',
          'Surrounded by raised supportive bolster walls that cradle your pet’s neck and spine while providing a comfortable sense of security.'
        ],
        benefits: [
          '<strong>Pressure Point Relief:</strong> Dense memory foam prevents pets from bottoming out on cold hard floors.',
          '<strong>Hygienic Easy Cleaning:</strong> Durable zipper allows the outer cover to be machine washed at 30°C.',
          '<strong>Waterproof Inner Membrane:</strong> Protects memory foam core from fluids, moisture, and odors.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven SlumberCare' },
        { label: 'Sizes Available', value: 'Medium (75 x 50 x 15 cm) / Large (95 x 70 x 18 cm)' },
        { label: 'Core Material', value: 'Medical-grade High Density Memory Foam + Support Base Foam' },
        { label: 'Outer Fabric', value: 'Hypoallergenic Ultra-Plush Micro-Suede (Zippered, Machine Washable)' },
        { label: 'Inner Protection', value: '100% Impermeable TPU Waterproof Protective Barrier' },
        { label: 'Warranty', value: '1-Year Structural Anti-Sag Guarantee' }
      ],
      reviews: [
        { name: 'Robert Evans', rating: 5, comment: 'Our 10-year-old Labrador used to struggle getting up in the morning. Since getting this bed, he gets up with ease!' },
        { name: 'Anita Patel', rating: 5, comment: 'The cover is so easy to unzip and throw in the washing machine. Outstanding build quality.' },
        { name: 'James Wilson', rating: 5, comment: 'Thick supportive foam that doesn’t flatten out. Worth every rupee.' }
      ],
      related: ['cozy-cat-cave', 'dog-food', 'toys']
    },

    // 4. Natural Rubber Chew & Treat Toy
    'toys': {
      id: 'toys',
      category: 'Chew Toys & Games',
      categoryBadge: 'Play & Stimulation',
      title: 'Natural Rubber Chew & Treat Toy',
      subtitle: 'Ultra-Durable Treat-Dispensing Canine Dental Toy',
      price: 799,
      oldPrice: 999,
      discountBadge: 'Save ₹200 (Hot Pick)',
      stockText: 'In Stock (60 units)',
      rating: 4.7,
      reviewsCount: 67,
      shortDesc: 'Fun and durable toys designed to keep pets active, entertained and mentally engaged. Crafted from 100% natural puncture-resistant rubber with an internal treat chamber and dental cleaning ridges.',
      highlights: [
        { icon: 'bi-shield-check', text: '<strong>Durable Natural Rubber:</strong> 100% Non-toxic BPA-free puncture-resistant rubber' },
        { icon: 'bi-gift', text: '<strong>Treat Dispensing:</strong> Hollow center chamber holds kibble, paste &amp; peanut butter' },
        { icon: 'bi-emoji-smile', text: '<strong>Dental Stimulation:</strong> Textured ridges scrape plaque and massage gums' },
        { icon: 'bi-lightning-charge', text: '<strong>Erratic Bounce:</strong> Unpredictable rebound trajectory stimulates hunting instinct' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Interactive Enrichment & Healthy Chewing Habits',
        paragraphs: [
          'Fun and durable toys designed to keep pets active, entertained and mentally engaged. Crafted from virtually indestructible natural rubber, this versatile toy can be stuffed with peanut butter, kibble, or treats to relieve boredom and separation anxiety while gently scraping dental plaque during chewing.',
          'Engineered with an erratic bounce pattern that makes fetch games endlessly engaging, turning daily backyard exercise into high-energy fun.'
        ],
        benefits: [
          '<strong>Separation Anxiety Relief:</strong> Keeps dogs happily focused on treat retrieval for extended periods.',
          '<strong>Oral Plaque Cleaning:</strong> Raised textured rubber nubs massage gums and reduce tartar accumulation.',
          '<strong>Dishwasher Safe:</strong> Non-porous natural rubber cleans easily in warm water or on top-rack dishwasher.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven ActivePlay' },
        { label: 'Material', value: '100% Natural BPA-Free Vulcanized Rubber' },
        { label: 'Chew Strength', value: 'Heavy / Aggressive Chewers Tested' },
        { label: 'Dimensions', value: '11cm Height x 7.5cm Diameter' },
        { label: 'Dishwasher Safe', value: 'Yes, Top-Rack Dishwasher Safe' },
        { label: 'Safety Certified', value: 'FDA-compliant Food Contact Grade & Non-Toxic' }
      ],
      reviews: [
        { name: 'Daniel Craig', rating: 5, comment: 'Our hyperactive puppy spends 45 minutes trying to lick peanut butter out of this toy. Total lifesaver for working from home!' },
        { name: 'Sneha Roy', rating: 5, comment: 'Heavy chewer approved. Usually my Rottweiler destroys toys in 5 minutes, but this rubber is indestructible.' },
        { name: 'Lisa Cuddy', rating: 4, comment: 'Great bounce on lawn and easy to rinse under running water.' }
      ],
      related: ['dental-rope-toy', 'laser-teaser', 'dog-food']
    },

    // 5. Organic Grain-Free Salmon Kibble
    'salmon-kibble': {
      id: 'salmon-kibble',
      category: 'Dog Food & Treats',
      categoryBadge: 'Wild Salmon Formula',
      title: 'Organic Grain-Free Salmon Kibble',
      subtitle: 'Wild-Caught Salmon & Sweet Potato Sensitive Skin Recipe (3kg)',
      price: 2199,
      oldPrice: 2599,
      discountBadge: 'Save ₹400',
      stockText: 'In Stock (32 units)',
      rating: 4.9,
      reviewsCount: 49,
      shortDesc: 'A premium grain-free recipe featuring wild Alaskan salmon and antioxidant-rich sweet potatoes, specially formulated for dogs with poultry allergies or sensitive skin.',
      highlights: [
        { icon: 'bi-shield-check', text: '<strong>Single Novel Protein:</strong> 100% Wild Salmon with Zero Poultry By-Products' },
        { icon: 'bi-flower1', text: '<strong>Grain & Gluten Free:</strong> Powered by gentle sweet potato and green peas' },
        { icon: 'bi-droplet-half', text: '<strong>Omega 3 & 6 Rich:</strong> High EPA & DHA eliminates itchy flaking skin' },
        { icon: 'bi-check-circle-fill', text: '<strong>Digestive Prebiotics:</strong> Added dried chicory root and live probiotics' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Pure Wild Salmon Nutrition for Shiny Coats & Sensitive Bellies',
        paragraphs: [
          'Crafted specifically for dogs suffering from food intolerances, dry flaky skin, or chronic dull coats. Our Organic Grain-Free Salmon Kibble uses sustainably caught wild salmon as the #1 ingredient to provide clean, bioavailable protein without common allergenic triggers.',
          'Infused with cold-pressed salmon oil, flaxseed, and kelp to boost coat luster, soothe hot spots, and enhance cognitive function in adult dogs.'
        ],
        benefits: [
          '<strong>Hypoallergenic Formulation:</strong> Zero corn, wheat, soy, chicken, or artificial colorings.',
          '<strong>Coat Radiant Gloss:</strong> Visible reduction in shedding and dander within 3 weeks of feeding.',
          '<strong>Heart & Brain Health:</strong> Abundant marine EPA/DHA fatty acids support cardiovascular longevity.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven PureSource' },
        { label: 'Pet Life Stage', value: 'All Life Stages (Puppy to Senior)' },
        { label: 'Protein Source', value: 'Wild Alaskan Salmon (Min 30.0%)' },
        { label: 'Fat Content', value: 'Min 15.0%' },
        { label: 'Grain Content', value: '0% Grain-Free & Gluten-Free' },
        { label: 'Country of Origin', value: 'Ethically Sourced & Baked in Small Batches' }
      ],
      reviews: [
        { name: 'Meera Nair', rating: 5, comment: 'My French Bulldog had terrible allergies and red paws. Switching to this salmon kibble cleared his skin completely in 2 weeks!' },
        { name: 'David Miller', rating: 5, comment: 'The coat shine on our Golden Retriever is unbelievable now. Worth every single penny.' },
        { name: 'Vikram Seth', rating: 5, comment: 'Picky eater approved! He finishes his bowl in seconds every morning.' }
      ],
      related: ['dog-food', 'natural-beef-treats', 'puppy-growth-food']
    },

    // 6. Interactive Laser Feather Teaser
    'laser-teaser': {
      id: 'laser-teaser',
      category: 'Chew Toys & Games',
      categoryBadge: 'Smart Laser Fun',
      title: 'Interactive Laser Feather Teaser',
      subtitle: '360° Automatic Rotating Laser & Real Feather Wand Cat Toy',
      price: 599,
      oldPrice: 799,
      discountBadge: '25% OFF',
      stockText: 'In Stock (42 units)',
      rating: 4.8,
      reviewsCount: 38,
      shortDesc: 'An interactive automated laser and rotating feather toy that activates your cat’s natural hunting instincts with randomized speed patterns and auto-timer shutdown.',
      highlights: [
        { icon: 'bi-bullseye', text: '<strong>360° Random Trajectory:</strong> Automated red laser beam darts across floors &amp; walls' },
        { icon: 'bi-feather', text: '<strong>Natural Feather Wand:</strong> Replaceable organic bird feathers flutter as device spins' },
        { icon: 'bi-clock-history', text: '<strong>15-Minute Auto-Timer:</strong> Prevents over-exhaustion with interval sleep mode' },
        { icon: 'bi-battery-charging', text: '<strong>USB Rechargeable:</strong> Long-lasting lithium battery charges via Type-C' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Endless Exercise & Hunting Stimulation for Indoor Cats',
        paragraphs: [
          'Indoor cats often struggle with sedentary habits and boredom. The Paw Haven Interactive Laser Feather Teaser creates unpredictable circular and darting movement trajectories that awaken natural predatory chasing, stalking, and pouncing instincts.',
          'Features three adjustable speed modes (Slow, Fast, Random) to challenge kittens and mature adult cats alike, keeping them fit, agile, and trim.'
        ],
        benefits: [
          '<strong>Prevents Obesity:</strong> Encourages 30+ minutes of high-speed sprinting and jumping daily.',
          '<strong>Hands-Free Playtime:</strong> Keeps cats thoroughly entertained while you work or relax.',
          '<strong>Safe Low-Power Laser:</strong> Class 1 pet-safe red optical laser that will not harm feline eyesight.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven TechPet' },
        { label: 'Power Source', value: '800mAh USB-C Rechargeable Lithium Battery (Included)' },
        { label: 'Runtime', value: 'Up to 5 hours continuous play per charge' },
        { label: 'Modes', value: 'Slow, Fast, Random Multi-Speed' },
        { label: 'Safety Rating', value: 'Class 1 Eye-Safe Optical Laser' },
        { label: 'Includes', value: '1x Base Unit, 2x Feather Attachments, 1x USB-C Cable' }
      ],
      reviews: [
        { name: 'Chloe Bennett', rating: 5, comment: 'My lazy Persian cat usually ignores toys, but she went absolutely crazy chasing the red dot across our hallway!' },
        { name: 'Rohan Gupta', rating: 5, comment: 'Love the 15-minute auto shutoff so it doesn\'t run down the battery when I\'m away at work.' },
        { name: 'Jennifer Lee', rating: 4, comment: 'Great build quality and very quiet motor.' }
      ],
      related: ['cat-care', 'cat-grooming-brush', 'toys']
    },

    // 7. Holistic Puppy Growth & Brain Formula
    'puppy-growth-food': {
      id: 'puppy-growth-food',
      category: 'Dog Food & Treats',
      categoryBadge: 'Puppy Development',
      title: 'Holistic Puppy Growth & Brain Formula',
      subtitle: 'DHA-Fortified Free-Range Chicken & Brown Rice Recipe (2.5kg)',
      price: 1699,
      oldPrice: 1999,
      discountBadge: 'Best for Puppies',
      stockText: 'In Stock (29 units)',
      rating: 4.9,
      reviewsCount: 53,
      shortDesc: 'Nutrient-dense growth formula enriched with marine DHA for cognitive development, balanced calcium-to-phosphorus ratios for skeletal growth, and gentle colostrum for immune defense.',
      highlights: [
        { icon: 'bi-lightbulb', text: '<strong>Brain & Vision:</strong> Rich in pure algal DHA for smart puppy training' },
        { icon: 'bi-shield-plus', text: '<strong>Immune Support:</strong> Bovine colostrum &amp; prebiotic antioxidants' },
        { icon: 'bi-activity', text: '<strong>Optimal Skeletal Growth:</strong> Calibrated calcium &amp; phosphorus balance' },
        { icon: 'bi-egg-fried', text: '<strong>Gentle Digestion:</strong> Free-range chicken with brown rice &amp; oatmeal' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1591160690555-5debfba289f0?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1591160690555-5debfba289f0?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Foundational Nutrition for Healthy, Energetic Puppies',
        paragraphs: [
          'Puppies undergo exponential physiological growth during their first 12 months. This holistic recipe delivers concentrated energy, easily digestible proteins, and critical fatty acids required for healthy organ development.',
          'Enriched with natural vitamins, minerals, and DHA to make training easier and strengthen natural immune barriers during vaccine schedules.'
        ],
        benefits: [
          '<strong>Trainability Boost:</strong> DHA supports faster command learning and neurological development.',
          '<strong>Strong Teeth & Bones:</strong> Controlled mineral ratios prevent rapid abnormal bone growth.',
          '<strong>Small Bite Kibble:</strong> Perfectly sized for tiny jaws and delicate baby teeth.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven PuppyCare' },
        { label: 'Age Group', value: 'Puppies (2 months to 12 months)' },
        { label: 'Protein Source', value: 'Free-Range Chicken Meal (Min 32.0%)' },
        { label: 'Fat Content', value: 'Min 18.0%' },
        { label: 'Kibble Size', value: 'Mini-Bite 6mm Pellets' }
      ],
      reviews: [
        { name: 'Kavita Menon', rating: 5, comment: 'Our Beagle puppy had soft stools on other brands, but thrived instantly on this formula. Happy and full of energy!' },
        { name: 'Tom Hardy', rating: 5, comment: 'Small kibble size is easy for our 10-week-old puppy to chew.' }
      ],
      related: ['dog-food', 'natural-beef-treats', 'toys']
    },

    // 8. Freeze-Dried Grass-Fed Beef Liver Treats
    'natural-beef-treats': {
      id: 'natural-beef-treats',
      category: 'Dog Food & Treats',
      categoryBadge: 'Single Ingredient',
      title: 'Freeze-Dried Grass-Fed Beef Liver Treats',
      subtitle: '100% Single-Ingredient High-Protein Training Bites (200g)',
      price: 649,
      oldPrice: 799,
      discountBadge: 'Trainer Favorite',
      stockText: 'In Stock (55 units)',
      rating: 5.0,
      reviewsCount: 76,
      shortDesc: 'Gently freeze-dried to lock in raw nutrients, intense natural aroma, and essential iron and Vitamin A. The ultimate high-value reward for positive reinforcement training.',
      highlights: [
        { icon: 'bi-gem', text: '<strong>100% Pure Beef Liver:</strong> Zero grains, fillers, glycerin, or preservatives' },
        { icon: 'bi-award', text: '<strong>High-Value Reward:</strong> Irresistible savory aroma speeds up obedience learning' },
        { icon: 'bi-patch-check', text: '<strong>Nutrient Dense:</strong> Naturally rich in Vitamin A, Iron, and B-Complex' },
        { icon: 'bi-hand-thumbs-up', text: '<strong>Mess-Free:</strong> Dry, non-greasy cubes easily broken into smaller training bites' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Raw Nutritional Density in Convenient Crunchy Bites',
        paragraphs: [
          'Freeze-drying flash-evaporates moisture without high heat cooking, preserving 98% of the vital enzymes, vitamins, and natural meat flavor found in raw grass-fed beef liver.',
          'Dog trainers consider beef liver the gold standard for high-distraction recall and agility coaching. A tiny crumb keeps full canine focus on you.'
        ],
        benefits: [
          '<strong>Single Ingredient Simplicity:</strong> Safe for pets on strict elimination or novelty protein diets.',
          '<strong>No Refrigeration Required:</strong> Shelf-stable resealable pouch keeps treats fresh for months.',
          '<strong>Suitable for Dogs & Cats:</strong> Carnivorous pets of all species love raw liver.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven RawBites' },
        { label: 'Ingredients', value: '100% Pure Grass-Fed New Zealand Beef Liver' },
        { label: 'Crude Protein', value: 'Min 65.0%' },
        { label: 'Crude Fat', value: 'Min 10.0%' },
        { label: 'Net Weight', value: '200g (Approx 180 bite cubes)' }
      ],
      reviews: [
        { name: 'Ananya Roy', rating: 5, comment: 'My Labrador will do literally anything for one tiny cube of this liver. Best training treat ever.' },
        { name: 'Gary Cooper', rating: 5, comment: 'Clean, no weird smell on hands, and totally natural.' }
      ],
      related: ['dog-food', 'salmon-kibble', 'toys']
    },

    // 9. Self-Cleaning Feline Slicker Brush
    'cat-grooming-brush': {
      id: 'cat-grooming-brush',
      category: 'Cat Care & Trees',
      categoryBadge: 'Gentle Grooming',
      title: 'Self-Cleaning Feline Slicker Brush',
      subtitle: 'Push-Button Retractable Deshedding & Massage Brush',
      price: 499,
      oldPrice: 699,
      discountBadge: 'Save ₹200',
      stockText: 'In Stock (38 units)',
      rating: 4.8,
      reviewsCount: 64,
      shortDesc: 'Removes up to 95% of loose undercoat hair while providing a soothing skin massage. Features rubber-tipped bent wire bristles and a 1-click push button that sheds hair instantly.',
      highlights: [
        { icon: 'bi-magic', text: '<strong>1-Click Hair Release:</strong> Push button retracts bristles for instant wiping' },
        { icon: 'bi-shield-check', text: '<strong>Protected Tips:</strong> Gentle rounded massage beads protect delicate skin' },
        { icon: 'bi-handbag', text: '<strong>Ergonomic Grip:</strong> Non-slip silicone handle prevents wrist strain' },
        { icon: 'bi-heart', text: '<strong>Prevents Hairballs:</strong> Removes loose dead coat before ingestion' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1545249390-6bdfa286032f?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Stress-Free Deshedding and Purr-Worthy Spa Massage',
        paragraphs: [
          'Cats spend up to 40% of their day grooming themselves, which leads to uncomfortable swallowed hairballs. The Paw Haven Self-Cleaning Slicker gently reaches deep beneath long and short coats to collect trapped loose hairs.',
          'When finished, simply push the top button to push forward the plate—the accumulated fur disc slides right off into the trash in one effortless motion.'
        ],
        benefits: [
          '<strong>No Painful Scratching:</strong> Angled fine wire pins with safety bead tips massage blood circulation.',
          '<strong>Reduces Household Shedding:</strong> Keeps carpets, sofas, and bedsheets noticeably cleaner.',
          '<strong>Washable Construction:</strong> Entire brush can be rinsed under warm tap water.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven GroomPro' },
        { label: 'Bristle Material', value: 'Medical-Grade Stainless Steel with HTPE Rubber Coating' },
        { label: 'Handle Material', value: 'Eco-Friendly ABS Plastic + Silicone Grip' },
        { label: 'Suitable For', value: 'Short, Medium, and Long Hair Cats & Small Dogs' }
      ],
      reviews: [
        { name: 'Jessica Vance', rating: 5, comment: 'My Persian cat purrs loudly the entire time I brush her! The hair cleanup button is genius.' },
        { name: 'Karthik S.', rating: 5, comment: 'Gets out so much undercoat without hurting the skin. Highly recommend.' }
      ],
      related: ['cat-care', 'natural-tofu-litter', 'laser-teaser']
    },

    // 10. Ultra-Absorbent Clumping Tofu Cat Litter
    'natural-tofu-litter': {
      id: 'natural-tofu-litter',
      category: 'Cat Care & Trees',
      categoryBadge: 'Flushable & Natural',
      title: 'Ultra-Absorbent Clumping Tofu Cat Litter',
      subtitle: '100% Plant-Based Odor-Locking Flushable Litter (6L)',
      price: 899,
      oldPrice: 1099,
      discountBadge: 'Eco-Friendly',
      stockText: 'In Stock (40 units)',
      rating: 4.9,
      reviewsCount: 88,
      shortDesc: 'Made from pure food-grade soybean fiber with 3-second rapid clumping, 99.9% dust-free paw protection, and natural green tea odor neutralization that is 100% toilet flushable.',
      highlights: [
        { icon: 'bi-droplet', text: '<strong>3-Second Tight Clumping:</strong> Traps liquid and ammonia instantly into firm scoops' },
        { icon: 'bi-recycle', text: '<strong>100% Flushable:</strong> Biodegradable pea fiber dissolves instantly in toilet water' },
        { icon: 'bi-wind', text: '<strong>99.9% Dust Free:</strong> Protects feline and human respiratory tracts' },
        { icon: 'bi-flower2', text: '<strong>Natural Deodorization:</strong> Infused with organic green tea botanicals' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Natural Plant-Based Cleanliness & Zero Dust Tracking',
        paragraphs: [
          'Traditional clay litters create harmful airborne silica dust and stick uncomfortably to cat paws. Paw Haven Tofu Litter uses food-grade bean fiber pellets engineered with micro-porous channels that absorb 5x their weight in liquid within seconds.',
          'Because it is 100% plant-based and water-soluble, dirty clumps can be flushed straight down household toilets or composted in garden beds.'
        ],
        benefits: [
          '<strong>Non-Tracking Pellets:</strong> 2mm pellet shape doesn\'t get lodged in paw pads or scattered around floors.',
          '<strong>Natural Odor Barrier:</strong> Neutralizes harsh ammonia smells without overwhelming synthetic perfumes.',
          '<strong>Gentle on Kittens:</strong> Completely safe if accidentally ingested in tiny amounts.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven EcoLitter' },
        { label: 'Composition', value: '100% Food-Grade Soybean Dregs, Starch, Green Tea Essence' },
        { label: 'Volume', value: '6 Liters (Approx 2.5kg)' },
        { label: 'Flushable', value: 'Yes, 100% Septic-Safe & Biodegradable' }
      ],
      reviews: [
        { name: 'Simran K.', rating: 5, comment: 'Flushing clumps down the toilet makes daily cleanup a breeze! No dust at all.' },
        { name: 'Alex Cooper', rating: 5, comment: 'Smells fresh and clumps tightly without sticking to the bottom of the box.' }
      ],
      related: ['cat-care', 'cat-grooming-brush', 'laser-teaser']
    },

    // 11. Organic Cotton Dental Floss & Tug Rope
    'dental-rope-toy': {
      id: 'dental-rope-toy',
      category: 'Chew Toys & Games',
      categoryBadge: 'Dental Floss Rope',
      title: 'Organic Cotton Dental Floss & Tug Rope',
      subtitle: 'Triple-Knot Heavy Duty Braided Cotton Chew Toy (45cm)',
      price: 349,
      oldPrice: 499,
      discountBadge: '30% OFF',
      stockText: 'In Stock (70 units)',
      rating: 4.7,
      reviewsCount: 41,
      shortDesc: 'Tightly woven from 100% unbleached natural cotton fibers that act as natural dental floss between teeth during tug-of-war play, reducing tartar and keeping gums healthy.',
      highlights: [
        { icon: 'bi-gem', text: '<strong>100% Natural Cotton:</strong> Chemical-free, non-toxic dyed cotton fibers' },
        { icon: 'bi-emoji-smile', text: '<strong>Floss Action:</strong> Soft threads floss interdental spaces as dogs chew' },
        { icon: 'bi-shield-check', text: '<strong>Triple-Knot Strength:</strong> Reinforced tight weave resists aggressive tugging' },
        { icon: 'bi-water', text: '<strong>Machine Washable:</strong> Easy to sanitize in washing machine' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Active Bonding & Dental Plaque Removal in One Toy',
        paragraphs: [
          'Tug-of-war is one of the most rewarding interactive bonding games you can share with your dog. Our Heavy Duty Cotton Rope Toy features dense multi-strand braiding that provides satisfying resistance while naturally scraping plaque from molars and canines.',
          'Dip the knots in water and freeze during summer for cooling teething relief for growing puppies.'
        ],
        benefits: [
          '<strong>Combats Dog Breath:</strong> Flosses away food particles and gumline biofilm.',
          '<strong>Energy Burner:</strong> 10 minutes of active tugging tires out high-energy working breeds.',
          '<strong>Teething Relief:</strong> Soothes sore gums in puppies losing their deciduous baby teeth.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven ActivePlay' },
        { label: 'Length', value: '45cm (18 inches)' },
        { label: 'Material', value: '100% Natural Organic Cotton (Unbleached)' },
        { label: 'Weight', value: '320g' }
      ],
      reviews: [
        { name: 'Sunil Verma', rating: 5, comment: 'Super tough rope! My Golden Retriever loves playing tug every evening.' },
        { name: 'Rachel Adams', rating: 4, comment: 'Great quality cotton that doesn\'t fray easily like cheap ropes.' }
      ],
      related: ['toys', 'laser-teaser', 'dog-food']
    },

    // 12. Plush Self-Warming Velvet Donut Pet Cave
    'cozy-cat-cave': {
      id: 'cozy-cat-cave',
      category: 'Beds & Furniture',
      categoryBadge: 'Self-Warming Velvet',
      title: 'Plush Self-Warming Velvet Donut Pet Cave',
      subtitle: 'Calming Anti-Anxiety Enclosed Hideaway Bed (50cm)',
      price: 1299,
      oldPrice: 1599,
      discountBadge: 'Save ₹300',
      stockText: 'In Stock (31 units)',
      rating: 4.9,
      reviewsCount: 72,
      shortDesc: 'An enclosed hooded haven lined with self-warming thermal fleece and high-resilience PP cotton, providing pets with a secluded, noise-dampened sanctuary for stress-free sleep.',
      highlights: [
        { icon: 'bi-sun', text: '<strong>Self-Warming Core:</strong> Radiates your pet’s natural body heat back to them' },
        { icon: 'bi-house-door', text: '<strong>Semi-Enclosed Hood:</strong> Creates security for burrowers, cats, and anxious dogs' },
        { icon: 'bi-stars', text: '<strong>Cloud Fleece:</strong> High-resilience PP cotton filling cushions pressure points' },
        { icon: 'bi-shield-check', text: '<strong>Waterproof Bottom:</strong> Oxford fabric base with non-slip silicone beads' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'A Cozy Burrowing Haven for Calm, Anxiety-Free Sleep',
        paragraphs: [
          'Pets that love to curl up, burrow, or hide find instant serenity in our Enclosed Donut Pet Cave. The flexible top hood provides a dark, cave-like environment that mimics maternal protection, shielding nervous pets from household noise, bright lights, and sudden drafts.',
          'Filled with virgin high-loft fiber that bounces back instantly without clumping or flattening after wash cycles.'
        ],
        benefits: [
          '<strong>Calms Nervous Pets:</strong> Significantly reduces fireworks and thunderstorm anxiety.',
          '<strong>Versatile 2-in-1 Design:</strong> Flatten the hood down to convert into an open round cushion bed.',
          '<strong>Full Machine Washable:</strong> Simply toss the entire bed into the washing machine on gentle cycle.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven SlumberCare' },
        { label: 'Diameter', value: '50cm (Suitable for pets up to 7kg)' },
        { label: 'Fabric', value: 'Ultra-Soft Dutch Velvet & Thermal Sherpa' },
        { label: 'Filling', value: '100% High-Resilience 3D Virgin PP Cotton' },
        { label: 'Base', value: 'Non-Skid Waterproof Dotted Oxford Cloth' }
      ],
      reviews: [
        { name: 'Nathalie Dupont', rating: 5, comment: 'My cat vanished into this bed the day it arrived and sleeps there 12 hours a day. Incredibly soft!' },
        { name: 'Manish Pandey', rating: 5, comment: 'Perfect size for our French Bulldog puppy. He feels super secure inside.' }
      ],
      related: ['bedding', 'cat-care', 'toys']
    },

    // 13. Oxbow Organic Meadow Timothy Hay & Rabbit Pellets
    'rabbit-food': {
      id: 'rabbit-food',
      category: 'Small Pets & Rabbits',
      categoryBadge: 'Botanical Hay Blend',
      title: 'Oxbow Organic Meadow Timothy Hay & Rabbit Pellets',
      subtitle: 'High-Fiber Botanical Nutrition Blend for Rabbits & Guinea Pigs (1.5kg)',
      price: 849,
      oldPrice: 1099,
      discountBadge: 'Save ₹250 (-23%)',
      stockText: 'In Stock (45 units)',
      rating: 4.9,
      reviewsCount: 68,
      shortDesc: 'A 100% natural, pesticide-free fragrant botanical meadow hay and vitamin-fortified pellet blend specially formulated to support healthy dental wear and optimal gastrointestinal motility for pet rabbits and guinea pigs.',
      highlights: [
        { icon: 'bi-flower1', text: '<strong>100% Sun-Cured Timothy Hay:</strong> Long-strand fiber supports digestive health' },
        { icon: 'bi-emoji-smile', text: '<strong>Natural Dental Wear:</strong> Abrasive stems prevent painful molar spur overgrowth' },
        { icon: 'bi-shield-check', text: '<strong>Stabilized Vitamin C:</strong> Essential daily requirement for healthy guinea pigs' },
        { icon: 'bi-check-circle-fill', text: '<strong>Dust &amp; Allergen Screened:</strong> Gently air-cleaned to protect small lungs' }
      ],
      mainImage: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=800&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1535241749838-299277b6305f?auto=format&fit=crop&w=800&q=80'
      ],
      detailedDescription: {
        headline: 'Natural Herbivore Foraging & Vital Digestive Support',
        paragraphs: [
          'Rabbits, guinea pigs, and chinchillas require an uninterrupted diet of 75-80% fresh grass hay to maintain gut motility and continuously grind down constantly growing teeth. Paw Haven Organic Meadow Timothy Hay is harvested at peak maturity for maximum leafy tenderness and sweet aroma.',
          'Blended with prebiotic fortified extruded nuggets that provide essential vitamins A, D3, E, and stabilized Vitamin C without high-sugar fruits or artificial colors.'
        ],
        benefits: [
          '<strong>Prevents GI Stasis:</strong> High crude fiber stimulates beneficial cecal microflora fermentation.',
          '<strong>Molar Spur Prevention:</strong> Chewing long botanical stems naturally files front and rear teeth.',
          '<strong>Sensory Enrichment:</strong> Encourages natural foraging behaviors and reduces cage stress.'
        ]
      },
      specs: [
        { label: 'Brand', value: 'Paw Haven SmallPet Organics' },
        { label: 'Suitable For', value: 'Pet Rabbits, Guinea Pigs, Chinchillas, Degu' },
        { label: 'Crude Fiber', value: 'Min 28.0% - Max 34.0%' },
        { label: 'Crude Protein', value: 'Min 14.0%' },
        { label: 'Net Weight', value: '1.5kg (Resealable Freshness Zip Pouch)' },
        { label: 'Origin', value: 'Hand-sorted, sun-cured premium meadow grass' }
      ],
      reviews: [
        { name: 'Dr. Rebecca Vance (Exotics Vet)', rating: 5, comment: 'Super fragrant green hay with minimal dust! My rescue bunnies love the crunchy seed heads.' },
        { name: 'Sameer Joshi', rating: 5, comment: 'Great quality. Our guinea pigs wheek loudly whenever they hear the bag open!' },
        { name: 'Claire Dubois', rating: 5, comment: 'Clean, green, and completely free of mold or dust. The best small pet food we have bought.' }
      ],
      related: ['dog-food', 'toys', 'cozy-cat-cave']
    }
  };

  // Comprehensive Product Aliases
  PRODUCTS_DATABASE['royal-canin-dog-food'] = PRODUCTS_DATABASE['dog-food'];
  PRODUCTS_DATABASE['royal-canin-adult-maxi-dry-dog-food'] = PRODUCTS_DATABASE['dog-food'];
  PRODUCTS_DATABASE['premium-dog-food'] = PRODUCTS_DATABASE['dog-food'];
  PRODUCTS_DATABASE['prod-1'] = PRODUCTS_DATABASE['dog-food'];

  PRODUCTS_DATABASE['cat-scratching-tree'] = PRODUCTS_DATABASE['cat-care'];
  PRODUCTS_DATABASE['multi-level-cat-scratching-tree'] = PRODUCTS_DATABASE['cat-care'];
  PRODUCTS_DATABASE['prod-2'] = PRODUCTS_DATABASE['cat-care'];

  PRODUCTS_DATABASE['memory-foam-bed'] = PRODUCTS_DATABASE['bedding'];
  PRODUCTS_DATABASE['memory-foam-pet-bed'] = PRODUCTS_DATABASE['bedding'];
  PRODUCTS_DATABASE['orthopedic-memory-foam-pet-bed'] = PRODUCTS_DATABASE['bedding'];
  PRODUCTS_DATABASE['pet-bed'] = PRODUCTS_DATABASE['bedding'];
  PRODUCTS_DATABASE['prod-3'] = PRODUCTS_DATABASE['bedding'];

  PRODUCTS_DATABASE['chew-toy'] = PRODUCTS_DATABASE['toys'];
  PRODUCTS_DATABASE['chew-toys'] = PRODUCTS_DATABASE['toys'];
  PRODUCTS_DATABASE['rubber-chew-toy'] = PRODUCTS_DATABASE['toys'];
  PRODUCTS_DATABASE['natural-rubber-chew-toy'] = PRODUCTS_DATABASE['toys'];
  PRODUCTS_DATABASE['pet-toys'] = PRODUCTS_DATABASE['toys'];
  PRODUCTS_DATABASE['prod-4'] = PRODUCTS_DATABASE['toys'];

  PRODUCTS_DATABASE['organic-grain-free-salmon-kibble'] = PRODUCTS_DATABASE['salmon-kibble'];
  PRODUCTS_DATABASE['dog-salmon-kibble'] = PRODUCTS_DATABASE['salmon-kibble'];

  PRODUCTS_DATABASE['interactive-laser-feather-teaser'] = PRODUCTS_DATABASE['laser-teaser'];
  PRODUCTS_DATABASE['cat-laser-teaser'] = PRODUCTS_DATABASE['laser-teaser'];

  PRODUCTS_DATABASE['puppy-food'] = PRODUCTS_DATABASE['puppy-growth-food'];
  PRODUCTS_DATABASE['holistic-puppy-growth-formula'] = PRODUCTS_DATABASE['puppy-growth-food'];

  PRODUCTS_DATABASE['beef-treats'] = PRODUCTS_DATABASE['natural-beef-treats'];
  PRODUCTS_DATABASE['freeze-dried-beef-liver-treats'] = PRODUCTS_DATABASE['natural-beef-treats'];

  PRODUCTS_DATABASE['feline-slicker-brush'] = PRODUCTS_DATABASE['cat-grooming-brush'];
  PRODUCTS_DATABASE['cat-brush'] = PRODUCTS_DATABASE['cat-grooming-brush'];

  PRODUCTS_DATABASE['tofu-cat-litter'] = PRODUCTS_DATABASE['natural-tofu-litter'];
  PRODUCTS_DATABASE['clumping-cat-litter'] = PRODUCTS_DATABASE['natural-tofu-litter'];

  PRODUCTS_DATABASE['cotton-rope-toy'] = PRODUCTS_DATABASE['dental-rope-toy'];
  PRODUCTS_DATABASE['dental-tug-rope'] = PRODUCTS_DATABASE['dental-rope-toy'];

  PRODUCTS_DATABASE['donut-pet-bed'] = PRODUCTS_DATABASE['cozy-cat-cave'];
  PRODUCTS_DATABASE['self-warming-pet-cave'] = PRODUCTS_DATABASE['cozy-cat-cave'];

  PRODUCTS_DATABASE['small-pet-food'] = PRODUCTS_DATABASE['rabbit-food'];
  PRODUCTS_DATABASE['oxbow-timothy-hay'] = PRODUCTS_DATABASE['rabbit-food'];
  PRODUCTS_DATABASE['rabbit-timothy-hay'] = PRODUCTS_DATABASE['rabbit-food'];
  PRODUCTS_DATABASE['guinea-pig-food'] = PRODUCTS_DATABASE['rabbit-food'];
  PRODUCTS_DATABASE['rabbit'] = PRODUCTS_DATABASE['rabbit-food'];
  PRODUCTS_DATABASE['small-pets'] = PRODUCTS_DATABASE['rabbit-food'];

  function renderProductDetails(productId) {
    const titleEl = document.getElementById('pd-title');
    if (!titleEl) return; // Not on product-details page

    if (!productId || !PRODUCTS_DATABASE[productId]) {
      productId = 'dog-food';
    }

    const prod = PRODUCTS_DATABASE[productId];
    if (!prod) return;

    // Smooth transition effect on main image
    const mainImg = document.getElementById('product-main-view-img');
    if (mainImg) {
      mainImg.style.opacity = '0.2';
      setTimeout(() => {
        mainImg.src = prod.mainImage;
        mainImg.alt = prod.title;
        mainImg.style.opacity = '1';
      }, 120);
    }

    // Update document title
    document.title = `${prod.title} | Paw Haven Shop`;

    // Breadcrumbs
    const bCat = document.getElementById('pd-breadcrumb-category');
    const bTitle = document.getElementById('pd-breadcrumb-title');
    if (bCat) bCat.textContent = prod.category;
    if (bTitle) bTitle.textContent = prod.title;

    // Badges & Headers
    const stockBadge = document.getElementById('pd-stock-badge');
    const catBadge = document.getElementById('pd-category-badge');
    const subTitle = document.getElementById('pd-subtitle');
    if (stockBadge) stockBadge.innerHTML = `<i class="bi bi-check-circle-fill me-1"></i> ${prod.stockText}`;
    if (catBadge) catBadge.textContent = prod.categoryBadge || prod.category;
    if (titleEl) titleEl.textContent = prod.title;
    if (subTitle) subTitle.textContent = prod.subtitle;

    // Ratings
    const ratingStars = document.getElementById('pd-rating-stars');
    const ratingScore = document.getElementById('pd-rating-score');
    const ratingReviews = document.getElementById('pd-rating-reviews');
    const reviewsTabTitle = document.getElementById('pd-reviews-tab-title');
    if (ratingStars) {
      let starsHtml = '';
      const fullStars = Math.floor(prod.rating);
      const hasHalf = prod.rating % 1 !== 0;
      for (let i = 0; i < fullStars; i++) starsHtml += '<i class="bi bi-star-fill"></i> ';
      if (hasHalf) starsHtml += '<i class="bi bi-star-half"></i> ';
      ratingStars.innerHTML = starsHtml;
    }
    if (ratingScore) ratingScore.textContent = `${prod.rating} / 5.0`;
    if (ratingReviews) ratingReviews.textContent = `• ${prod.reviewsCount} Verified Customer Reviews`;
    if (reviewsTabTitle) reviewsTabTitle.textContent = `Customer Reviews (${prod.reviewsCount})`;

    // Price & Badges
    const priceEl = document.getElementById('pd-price');
    const oldPriceEl = document.getElementById('pd-old-price');
    const discountEl = document.getElementById('pd-discount-badge');
    if (priceEl) priceEl.textContent = `₹${prod.price.toLocaleString()}`;
    if (oldPriceEl) {
      if (prod.oldPrice) {
        oldPriceEl.textContent = `₹${prod.oldPrice.toLocaleString()}`;
        oldPriceEl.classList.remove('d-none');
      } else {
        oldPriceEl.classList.add('d-none');
      }
    }
    if (discountEl) {
      if (prod.discountBadge) {
        discountEl.textContent = prod.discountBadge;
        discountEl.classList.remove('d-none');
      } else {
        discountEl.classList.add('d-none');
      }
    }

    // Short Description
    const shortDescEl = document.getElementById('pd-short-desc');
    if (shortDescEl) shortDescEl.textContent = prod.shortDesc;

    // Highlights
    const highlightsEl = document.getElementById('pd-highlights-list');
    if (highlightsEl && prod.highlights) {
      highlightsEl.innerHTML = prod.highlights.map(h => `
        <li class="mb-2"><i class="bi ${h.icon} text-secondary me-2"></i> ${h.text}</li>
      `).join('');
    }

    // Action buttons (Add to Cart / Buy Now / Wishlist)
    const addCartBtn = document.getElementById('pd-add-cart-btn');
    const buyNowBtn = document.getElementById('pd-buy-now-btn');
    const wishlistBtn = document.getElementById('pd-wishlist-btn');

    if (addCartBtn) {
      addCartBtn.onclick = function () {
        const qtyInput = document.getElementById('prod-single-qty');
        const qty = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
        addToCart({ id: prod.id, name: prod.title, price: prod.price, image: prod.mainImage, qty });
      };
    }

    if (buyNowBtn) {
      buyNowBtn.onclick = function () {
        const qtyInput = document.getElementById('prod-single-qty');
        const qty = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
        addToCart({ id: prod.id, name: prod.title, price: prod.price, image: prod.mainImage, qty });
        const offcanvasEl = document.getElementById('cartOffcanvas');
        if (offcanvasEl && typeof bootstrap !== 'undefined') {
          const bsOffcanvas = bootstrap.Offcanvas.getInstance(offcanvasEl) || new bootstrap.Offcanvas(offcanvasEl);
          bsOffcanvas.show();
        }
      };
    }

    if (wishlistBtn) {
      wishlistBtn.setAttribute('data-id', prod.id);
      wishlistBtn.setAttribute('data-name', prod.title);
      wishlistBtn.onclick = function (e) {
        e.preventDefault();
        toggleWishlist(prod.id, prod.title);
      };
    }

    // Tab 1: Detailed Description
    const tabHeadline = document.getElementById('pd-tab-headline');
    const tabParagraphs = document.getElementById('pd-tab-paragraphs');
    const tabBenefits = document.getElementById('pd-tab-benefits');
    if (tabHeadline && prod.detailedDescription) tabHeadline.textContent = prod.detailedDescription.headline;
    if (tabParagraphs && prod.detailedDescription && prod.detailedDescription.paragraphs) {
      tabParagraphs.innerHTML = prod.detailedDescription.paragraphs.map(p => `<p class="text-muted">${p}</p>`).join('');
    }
    if (tabBenefits && prod.detailedDescription && prod.detailedDescription.benefits) {
      tabBenefits.innerHTML = prod.detailedDescription.benefits.map(b => `<li>${b}</li>`).join('');
    }

    // Tab 2: Specifications
    const specsTable = document.getElementById('pd-specs-table-body');
    if (specsTable && prod.specs) {
      specsTable.innerHTML = prod.specs.map(s => `
        <tr><th class="bg-gray-100" style="width: 30%;">${s.label}</th><td>${s.value}</td></tr>
      `).join('');
    }

    // Tab 3: Reviews
    const reviewsList = document.getElementById('pd-reviews-list');
    if (reviewsList && prod.reviews) {
      reviewsList.innerHTML = prod.reviews.map(r => {
        let stars = '';
        for (let i = 0; i < r.rating; i++) stars += '<i class="bi bi-star-fill"></i>';
        return `
          <div class="border-bottom pb-3 mb-3">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="fw-bold">${r.name}</span>
              <span class="text-warning small">${stars}</span>
            </div>
            <p class="text-muted small mb-0">"${r.comment}"</p>
          </div>
        `;
      }).join('');
    }

    // Related Products Section
    const relatedRow = document.getElementById('pd-related-products-row');
    if (relatedRow && prod.related) {
      relatedRow.innerHTML = prod.related.map(item => {
        const rel = typeof item === 'string' ? PRODUCTS_DATABASE[item] : item;
        if (!rel) return '';
        const relImg = rel.mainImage || rel.image;
        const relPrice = typeof rel.price === 'number' ? rel.price : Number(rel.price) || 0;
        const relOldPrice = rel.oldPrice ? (typeof rel.oldPrice === 'number' ? rel.oldPrice : Number(rel.oldPrice)) : null;
        return `
          <div class="col-md-4">
            <div class="product-card h-100 d-flex flex-column bg-white">
              <div class="product-thumb-wrap position-relative overflow-hidden" style="padding-top: 75%;">
                <img src="${relImg}" alt="${rel.title}">
              </div>
              <div class="product-body p-3 d-flex flex-column flex-grow-1">
                <span class="product-category text-muted small text-uppercase fw-semibold mb-1">${rel.category}</span>
                <h4 class="product-title h6 fw-bold mb-2">
                  <a href="product-details.html?id=${rel.id}" class="text-dark text-decoration-none">${rel.title}</a>
                </h4>
                <div class="product-price-box d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
                  <div class="product-price">
                    <span class="current-price fw-bold text-primary">₹${relPrice.toLocaleString()}</span>
                    ${relOldPrice ? `<span class="old-price text-muted text-decoration-line-through small ms-1">₹${relOldPrice.toLocaleString()}</span>` : ''}
                  </div>
                  <a href="product-details.html?id=${rel.id}" class="btn btn-outline-primary btn-sm fw-semibold">
                    View Details
                  </a>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    // Highlight active thumbnail
    document.querySelectorAll('#pd-thumbnail-container [data-product-id]').forEach(item => {
      const pId = item.getAttribute('data-product-id');
      const img = item.querySelector('.product-gallery-thumb');
      if (pId === prod.id || pId === productId) {
        if (img) {
          img.classList.add('active', 'border-primary', 'shadow-sm');
          img.style.transform = 'scale(1.05)';
        }
      } else {
        if (img) {
          img.classList.remove('active', 'border-primary', 'shadow-sm');
          img.style.transform = 'scale(1)';
        }
      }
    });
  }

  function initProductDetailPage() {
    const titleEl = document.getElementById('pd-title');
    if (!titleEl) return; // Not on product-details page

    const urlParams = new URLSearchParams(window.location.search);
    let productId = (urlParams.get('id') || urlParams.get('product') || '').toLowerCase().trim();

    if (!productId || !PRODUCTS_DATABASE[productId]) {
      productId = 'dog-food';
    }

    renderProductDetails(productId);

    // Bind click events on thumbnails / variant cards in #pd-thumbnail-container
    const thumbContainer = document.getElementById('pd-thumbnail-container');
    if (thumbContainer) {
      thumbContainer.addEventListener('click', function (e) {
        const item = e.target.closest('[data-product-id]');
        if (item) {
          e.preventDefault();
          const targetId = item.getAttribute('data-product-id');
          if (targetId && PRODUCTS_DATABASE[targetId]) {
            renderProductDetails(targetId);
            try {
              history.pushState(null, '', `product-details.html?id=${targetId}`);
            } catch (err) {}
          }
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // 5B. Services Database & Dynamic Service Details Hydration
  // --------------------------------------------------------------------------
  const SERVICES_DATABASE = {
    'grooming': {
      id: 'grooming',
      category: 'Grooming & Spa',
      heroTitle: 'Luxury Pet Grooming & Spa',
      title: 'Pamper Your Pet with Certified Fear-Free Luxury Grooming',
      badge: 'Certified Fear-Free Stylists',
      price: '₹899',
      image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=1000&q=80',
      lead: "At Paw Haven, grooming is not just about looking wonderful—it is an essential pillar of your pet's physical comfort and dermatological health. Our Master Stylists treat every furry guest to a serene, stress-free spa experience.",
      description: [
        "Our full-service grooming sessions encompass precision hand-scissoring tailored to your pet's breed standard, therapeutic warm botanical baths, de-matting undercoat treatments, and sanitary hygiene clipping.",
        "We strictly adhere to fear-free handling protocols. Each session includes aromatherapy diffusers, gentle positive reinforcement treats, and low-stress drying techniques to ensure a calm, blissful experience."
      ],
      benefits: [
        { title: 'Organic Hypoallergenic Shampoos', desc: 'Botanical extracts formulated without sulfates, parabens, or harsh detergents.' },
        { title: 'De-shedding & Undercoat Care', desc: 'Specialized furminator brushout removing up to 90% of loose dead hairs.' },
        { title: 'Ear Cleansing & Sanitary Trim', desc: 'Gentle antibacterial ear flushing and delicate sanitary hygiene clipping.' },
        { title: 'Nail Buffing & Pad Moisturizer', desc: 'Smooth diamond burr grinding finished with organic beeswax paw balm.' }
      ],
      process: [
        { step: '1', title: 'Coat Exam', desc: 'Skin & fur assessment to pick the perfect botanical formulation.', icon: 'bi-search', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'Hydro-Bath', desc: 'Warm temperature-controlled hydro-massage bath with blueberry facial.', icon: 'bi-droplet-half', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Breed Styling', desc: 'Hand-scissored haircut tailored to breed standard or custom style.', icon: 'bi-scissors', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Finishing Touch', desc: 'Aromatherapy mist, organic dental treat, and bandana.', icon: 'bi-stars', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        'Full body organic shampoo bath & blow-dry',
        'Custom hand-scissored haircut & breed styling',
        'Ear canal flushing & gentle hair clearing',
        'Nail trimming, filing & paw pad balm',
        'Anal gland expression upon request',
        'Complimentary organic dental chew & bandana'
      ],
      packages: [
        { value: 'bath', label: 'Hydro-Bath & Nails (₹899)', price: '₹899' },
        { value: 'full', label: 'Full Spa & Haircut (₹1,499)', price: '₹1,499' },
        { value: 'vip', label: 'VIP Royal Deluxe Spa (₹2,299)', price: '₹2,299' }
      ],
      faqs: [
        { q: 'How often should my dog or cat receive a full groom?', a: 'Most long-coated breeds benefit from professional grooming every 4 to 6 weeks. Short-haired breeds typically thrive on baths every 6 to 8 weeks to maintain skin oils and minimize shedding.' },
        { q: 'What if my pet is extremely nervous or anxious?', a: 'All our stylists are Fear-Free certified. We use pheromone aromatherapy diffusers, gentle positive reinforcement treats, and take frequent relaxation pauses to keep your pet calm.' },
        { q: 'Can I stay and watch during the grooming session?', a: 'We have viewing windows into our styling bays! However, pets often remain calmer when they cannot see their owners in the immediate room.' }
      ],
      related: ['bathing', 'nail-care', 'flea-tick']
    },

    'veterinary': {
      id: 'veterinary',
      category: 'Clinical Care',
      heroTitle: 'Veterinary Medical Care & Clinical Exams',
      title: 'State-of-the-Art Veterinary Care & Comprehensive Diagnostics',
      badge: 'AAHA Accredited Clinic & Board-Certified Vets',
      price: '₹599',
      image: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=1000&q=80',
      lead: "Comprehensive preventative examinations, life-stage diagnostics, vaccine protocols, and compassionate veterinary internal medicine delivered by board-certified clinicians.",
      description: [
        "Our veterinary clinic provides head-to-tail clinical examinations, preventative wellness screenings, biochemical blood analysis, digital radiography, and microchipping.",
        "We emphasize early disease detection and tailored wellness plans. Whether your puppy requires initial immunizations or your senior cat needs geriatric mobility support, our clinical staff treats every patient with clinical excellence."
      ],
      benefits: [
        { title: 'Complete Physical Diagnostics', desc: 'Comprehensive examination of cardiovascular, ophthalmic, and musculoskeletal systems.' },
        { title: 'In-House Laboratory Panels', desc: 'Rapid blood chemistry, urinalysis, and parasite screening results within minutes.' },
        { title: 'Core & Non-Core Vaccinations', desc: 'Tailored immunization schedules protecting against rabies, DHPP, and feline leukemia.' },
        { title: 'Microchipping & ID Registration', desc: 'Permanent ISO-standard identification linked to international pet registries.' }
      ],
      process: [
        { step: '1', title: 'Triage & History', desc: 'Vital signs screening and comprehensive lifestyle history assessment.', icon: 'bi-clipboard2-pulse', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'Clinical Exam', desc: 'Hands-on examination of heart, lungs, joints, and oral health.', icon: 'bi-hospital', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Diagnostic Screen', desc: 'In-house bloodwork panels, digital radiography, and stool diagnostics.', icon: 'bi-activity', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Care Plan', desc: 'Personalized medical prescription, vaccination record, and follow-up guidance.', icon: 'bi-file-medical', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        'Comprehensive 12-point physical examination',
        'Cardiovascular & respiratory auscultation',
        'Ophthalmic and otic diagnostic checks',
        'Weight, nutrition & body condition scoring',
        'Vaccination & deworming schedule update',
        'Detailed digital medical summary & discharge plan'
      ],
      packages: [
        { value: 'wellness', label: 'Routine Wellness Exam (₹599)', price: '₹599' },
        { value: 'vaccine', label: 'Comprehensive Exam + Core Vaccines (₹1,199)', price: '₹1,199' },
        { value: 'senior', label: 'Senior Bloodwork & Diagnostic Panel (₹2,499)', price: '₹2,499' }
      ],
      faqs: [
        { q: 'How often should my pet undergo a veterinary checkup?', a: 'Healthy adult dogs and cats should have an annual wellness exam. Puppies, kittens, and senior pets (over 7 years) are recommended to visit bi-annually for preventative screenings.' },
        { q: 'What vaccines does my pet actually need?', a: 'Core vaccines like Rabies, Canine Distemper/Parvovirus, and Feline Panleukopenia are essential. Non-core vaccines (Bordetella, Lyme, FeLV) are tailored based on your pet\'s lifestyle.' },
        { q: 'Are emergency and walk-in appointments available?', a: 'Yes! We reserve dedicated slots for urgent care cases daily. Please call our clinic hotline in advance so our triage team can prepare.' }
      ],
      related: ['dental', 'nutrition', 'flea-tick']
    },

    'boarding': {
      id: 'boarding',
      category: 'Boarding & Daycare',
      heroTitle: 'Pet Daycare & Luxury Boarding Suites',
      title: 'Five-Star Climate-Controlled Suites & Loving Care',
      badge: '24/7 Monitored Luxury Suites',
      price: '₹1,299/day',
      image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1000&q=80',
      lead: "A five-star home away from home offering private climate-controlled suites, supervised social playtime, live 24/7 HD webcams, and personalized caregiver attention.",
      description: [
        "Whether you are traveling for business, vacationing, or working long office hours, our pet boarding facility provides the ultimate luxury sanctuary for dogs and cats.",
        "Featuring private orthopedic sleeping suites, filtered air exchange systems, turfed outdoor play yards, and individual playtime sessions tailored to your pet's personality."
      ],
      benefits: [
        { title: 'Climate-Controlled Luxury Suites', desc: 'Sound-dampened private rooms with raised orthopedic bedding and soothing ambient music.' },
        { title: 'Supervised Social Playgroups', desc: 'Playgroups strictly curated by size, age, and temperament by certified handlers.' },
        { title: '24/7 Live HD Webcams', desc: 'Check in on your fur baby anytime from your phone via our password-protected stream.' },
        { title: 'Daily Photo & Video Report Cards', desc: 'Receive instant morning and evening updates with photos from our caregivers.' }
      ],
      process: [
        { step: '1', title: 'Meet & Greet', desc: 'Temperament evaluation to assess social comfort and play style preferences.', icon: 'bi-person-check', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'Suite Check-In', desc: 'Unpacking your pet\'s personal items and settling into their climate-controlled suite.', icon: 'bi-house-heart', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Structured Play', desc: 'Rotating between group play yards, agility stimulation, and resting naps.', icon: 'bi-balloon', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Evening Wind-Down', desc: 'Nutritional dinner, bedtime cuddle session, and calming lavender mist.', icon: 'bi-moon-stars', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        'Private climate-controlled orthopedic suite',
        'Up to 6 hours of supervised daily group or solo play',
        'Live 24/7 mobile webcam stream access',
        'Custom dietary administration and medication management',
        'Daily photo report cards sent directly to your phone',
        'Complimentary departure bath for stays over 5 nights'
      ],
      packages: [
        { value: 'daycare', label: 'Full-Day Social Daycare (₹699/day)', price: '₹699/day' },
        { value: 'suite', label: 'Overnight Luxury Boarding Suite (₹1,299/night)', price: '₹1,299/night' },
        { value: 'vip-stay', label: 'VIP Penthouse Suite with Webcam (₹1,999/night)', price: '₹1,999/night' }
      ],
      faqs: [
        { q: 'What vaccination records are required before check-in?', a: 'All canine guests must be current on Rabies, DHPP, and Bordetella. Feline guests require Rabies and FVRCP vaccinations prior to entry.' },
        { q: 'Can I bring my pet’s own food and bedding?', a: 'Yes! We encourage bringing their familiar food in pre-portioned containers to avoid dietary upsets, as well as a favorite toy or blanket.' },
        { q: 'What happens if my pet requires medication or medical attention?', a: 'Our trained staff administers oral and topical medications accurately at no extra charge. Plus, our veterinary hospital is on-site 24/7 for immediate care.' }
      ],
      related: ['walking', 'training', 'grooming']
    },

    'bathing': {
      id: 'bathing',
      category: 'Hydro-Therapy',
      heroTitle: 'Therapeutic Hydro-Baths & Coat Spa',
      title: 'Soothing Oxygenated Hydro-Baths & Deep Coat Cleansing',
      badge: '100% Organic Botanicals',
      price: '₹699',
      image: 'https://images.unsplash.com/photo-1527526029430-319f10814151?auto=format&fit=crop&w=1000&q=80',
      lead: "Warm botanical baths with oxygenated hydro-jets, deep cleansing blueberry facial scrubs, and moisture-locking condition treatments.",
      description: [
        "Our therapeutic hydro-bath system penetrates deep into thick undercoats to wash away allergens, dander, and environmental debris without irritating delicate skin.",
        "Formulated with natural colloidal oatmeal, aloe vera, and essential botanicals that leave coats exceptionally soft, fragrant, and radiant."
      ],
      benefits: [
        { title: 'Oxygenated Hydro-Jet Cleansing', desc: 'Flushes out dirt and allergens down to the dermal layer without irritating skin.' },
        { title: 'Colloidal Oatmeal Anti-Itch', desc: 'Soothes hot spots, dry flaking skin, and allergic dermatitis naturally.' },
        { title: 'Blueberry Tear-Stain Scrub', desc: 'Gentle facial wash removing stains and brightening sensitive eye areas.' },
        { title: 'Low-Noise Temperature Blow-Dry', desc: 'Negative-ion velocity drying leaving the coat cloud-soft and fully fluffed.' }
      ],
      process: [
        { step: '1', title: 'Brushout', desc: 'Dead coat loosening and knot clearing.', icon: 'bi-brush', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'Hydro-Jet Soak', desc: 'Warm oxygenated water infusion with botanicals.', icon: 'bi-droplet-half', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Deep Conditioning', desc: 'Silk protein leave-in mask application.', icon: 'bi-magic', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Warm Blow-Dry', desc: 'Gentle velocity drying and coat fluffing.', icon: 'bi-wind', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        'Oxygenated warm hydro-bath with natural shampoo',
        'Blueberry facial scrub & tear stain treatment',
        'Leave-in coat conditioning mask',
        'Gentle ear canal cleansing & wipe-down',
        'Velocity warm-air fluff blow dry',
        'Aromatherapy leave-in coat gloss mist'
      ],
      packages: [
        { value: 'basic-bath', label: 'Organic Hydro-Bath (₹699)', price: '₹699' },
        { value: 'medicated', label: 'Medicated Oatmeal Anti-Itch Bath (₹999)', price: '₹999' },
        { value: 'de-shed-bath', label: 'De-Shedding Mud & Hydro-Bath (₹1,399)', price: '₹1,399' }
      ],
      faqs: [
        { q: 'Is the hydro-bath suitable for pets with sensitive skin?', a: 'Yes! Our custom organic cleansers are 100% hypoallergenic, pH-balanced for pet skin, and free from artificial dyes and fragrances.' },
        { q: 'How long does a hydro-bath session take?', a: 'A standard hydro-bath with blow-dry and brushout takes approximately 45 to 60 minutes depending on coat length and density.' }
      ],
      related: ['grooming', 'nail-care', 'flea-tick']
    },

    'training': {
      id: 'training',
      category: 'Behavioral Coaching',
      heroTitle: 'Positive Reinforcement Pet Training',
      title: 'Master Manners & Confidence with Positive Reinforcement',
      badge: 'Certified CPDT-KA Trainers',
      price: '₹1,499',
      image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1000&q=80',
      lead: "Science-backed positive reinforcement training to build lasting confidence, master leash manners, and eliminate behavioral frustration.",
      description: [
        "Our certified behavioral coaches specialize in fear-free, reward-based training protocols that teach dogs clear communication, emotional self-regulation, and reliable obedience.",
        "From foundational puppy manners to overcoming leash reactivity and separation anxiety, we empower both pets and their owners with lifelong training tools."
      ],
      benefits: [
        { title: 'Positive Motivation Methods', desc: 'Zero force, fear, or harsh corrections—only reward-based positive psychology.' },
        { title: 'Puppy Socialization & Manners', desc: 'Teething, crate training, housebreaking, and calm greeting manners.' },
        { title: 'Loose-Leash Walking Skills', desc: 'Eliminate pulling, reactivity, and lunging during outdoor strolls.' },
        { title: 'Separation Anxiety Therapy', desc: 'Desensitization protocols to help your pet stay relaxed when home alone.' }
      ],
      process: [
        { step: '1', title: 'Behavior Assessment', desc: 'Analyzing triggers, routine, and communication style.', icon: 'bi-search', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'Custom Curriculum', desc: 'Crafting structured step-by-step training goals.', icon: 'bi-journal-text', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Hands-On Coaching', desc: 'Interactive skill building with high-value reinforcement.', icon: 'bi-trophy', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Parent Homework', desc: 'Empowering owners with daily reinforcement practice guides.', icon: 'bi-house-check', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        '1-on-1 personalized private training session',
        'Custom digital behavior roadmap & homework guide',
        'Hands-on leash walking and recall coaching',
        'Problem-solving for jumping, barking, and mouthing',
        'Email & WhatsApp trainer support between sessions',
        'Graduation certificate and training treat pouch'
      ],
      packages: [
        { value: 'single', label: '1-on-1 Private Consultation (₹1,499)', price: '₹1,499' },
        { value: 'puppy-course', label: 'Puppy Foundation 4-Week Program (₹4,999)', price: '₹4,999' },
        { value: 'behavior-pack', label: 'Advanced Obedience 6-Week Masterclass (₹7,499)', price: '₹7,499' }
      ],
      faqs: [
        { q: 'At what age can a puppy start training classes?', a: 'Puppies can start foundation socialization classes as early as 8-10 weeks old once they receive their initial veterinary vaccine series.' },
        { q: 'Can older dogs learn new behaviors with this method?', a: 'Absolutely! Positive reinforcement is equally effective for adult and senior dogs to replace unwanted habits with rewarding behaviors.' }
      ],
      related: ['walking', 'boarding', 'nutrition']
    },

    'walking': {
      id: 'walking',
      category: 'Outdoor Fitness',
      heroTitle: 'GPS Dog Walking & Nature Adventures',
      title: 'Energizing Neighborhood Walks & Real-Time GPS Tracking',
      badge: 'Vetted & CPR-Certified Walkers',
      price: '₹399/walk',
      image: 'https://images.unsplash.com/photo-1597633425046-08f5110420b5?auto=format&fit=crop&w=1000&q=80',
      lead: "Energizing solo and small-pack outdoor walks led by background-checked walkers, featuring real-time GPS tracking and instant photo report cards.",
      description: [
        "Give your dog the physical exercise and mental enrichment they crave while you are at work. Our professional walkers provide attentive, safety-first neighborhood and nature trail excursions.",
        "Every walk is tracked via GPS and includes fresh hydration pauses, waste cleanup, paw sanitization, and a digital recap with photos."
      ],
      benefits: [
        { title: 'Real-Time GPS Route Map', desc: 'Track your dog\'s walk route, duration, and potty breaks live on your phone.' },
        { title: 'Background-Checked Walkers', desc: 'Every walker is thoroughly vetted, insured, bonded, and pet CPR-certified.' },
        { title: 'Fresh Water & Paw Sanitization', desc: 'Hydration breaks on trail and post-walk paw wipe-downs before returning home.' },
        { title: 'Flexible On-Demand Scheduling', desc: 'Book recurring daily walks or instant same-day strolls via our platform.' }
      ],
      process: [
        { step: '1', title: 'Pickup & Harness', desc: 'Safe greeting, secure double-clip harness attachment.', icon: 'bi-door-open', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'GPS Adventure', desc: 'Stimulating neighborhood or park walk at your dog\'s pace.', icon: 'bi-geo-alt', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Water & Refresh', desc: 'Hydration pause and gentle coat towel-down.', icon: 'bi-cup-straw', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Photo Summary', desc: 'Instant report card with photos sent directly to owner.', icon: 'bi-phone', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        'Solo or matched small-pack outdoor walking session',
        'Live GPS route tracking and distance recording',
        'Fresh water replenishment and healthy treats',
        'Post-walk paw cleaning and dry off',
        'Administering mid-day meals or medication upon request',
        'Instant digital report card with walk photos'
      ],
      packages: [
        { value: '30min', label: '30-Minute Neighborhood Stroll (₹399)', price: '₹399' },
        { value: '60min', label: '60-Minute Power Adventure Walk (₹699)', price: '₹699' },
        { value: 'monthly-pass', label: 'Monthly Unlimited 5-Day/Week Pass (₹6,999)', price: '₹6,999' }
      ],
      faqs: [
        { q: 'Will my dog be walked alone or with other dogs?', a: 'We offer both Private Solo Walks (1 dog) and Small Social Packs (maximum 3 dogs matched by energy level).' },
        { q: 'How do you handle bad weather like heavy rain?', a: 'We walk in light rain with waterproof gear! In extreme weather, we transition to stimulating indoor play and potty relief breaks.' }
      ],
      related: ['boarding', 'training', 'grooming']
    },

    'nail-care': {
      id: 'nail-care',
      category: 'Hygiene & Wellness',
      heroTitle: 'Gentle Nail Trimming & Smooth Grinding',
      title: 'Pain-Free Nail Clipping, Diamond Burr Smoothing & Paw Balm',
      badge: 'Quick & Stress-Free',
      price: '₹299',
      image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?auto=format&fit=crop&w=1000&q=80',
      lead: "Pain-free nail clipping and rotary diamond grinding to prevent joint posture issues and scratching, finished with nourishing organic paw balm.",
      description: [
        "Overgrown nails cause painful postural compensation, arthritis, and accidental snags. Our experienced technicians provide quick, stress-free nail trimming followed by rotary diamond dremel smoothing.",
        "We gently handle sensitive paws using fear-free desensitization techniques, finishing each session with a soothing organic beeswax paw pad massage."
      ],
      benefits: [
        { title: 'Diamond Burr Rotary Smoothing', desc: 'Rounds sharp edges to prevent scratching on human skin, hardwood, and furniture.' },
        { title: 'Cautery Quick Protection', desc: 'Professional precision cutting safely clear of the sensitive nail quick.' },
        { title: 'Paw Pad Desensitization', desc: 'Fear-free gentle handling to ensure pets who dislike paw touches feel safe.' },
        { title: 'Organic Beeswax Balm', desc: 'Moisturizes dry, cracked pads and protects against rough pavements.' }
      ],
      process: [
        { step: '1', title: 'Paw Inspection', desc: 'Checking nail quick length and pad condition.', icon: 'bi-search', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'Precision Clip', desc: 'Trimming length with ergonomic safety clippers.', icon: 'bi-scissors', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Diamond Grind', desc: 'Rotary buffer rounding out all rough sharp edges.', icon: 'bi-disc', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Balm Massage', desc: 'Nourishing organic balm massaged into pads.', icon: 'bi-heart', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        'Four-paw precision nail clipping',
        'Rotary diamond burr filing and edge smoothing',
        'Paw pad hair trimming to prevent slipping',
        'Organic beeswax moisturising paw balm treatment',
        'Dewclaw trimming and nail bed inspection',
        'Positive reward treats throughout the process'
      ],
      packages: [
        { value: 'clip', label: 'Standard Nail Clip (₹299)', price: '₹299' },
        { value: 'grind', label: 'Clip + Diamond Smooth Dremel (₹499)', price: '₹499' },
        { value: 'deluxe-paw', label: 'Deluxe Pawdicure & Pad Spa (₹799)', price: '₹799' }
      ],
      faqs: [
        { q: 'Why is nail grinding better than standard clipping alone?', a: 'Clipping cuts straight across leaving jagged edges. Grinding uses a high-speed diamond wheel to polish the nail close to the quick without splitting.' },
        { q: 'How often should my pet have their nails done?', a: 'Every 3 to 4 weeks is ideal for most dogs and indoor cats to maintain natural toe alignment and posture.' }
      ],
      related: ['grooming', 'bathing', 'veterinary']
    },

    'dental': {
      id: 'dental',
      category: 'Oral Health',
      heroTitle: 'Ultrasonic Pet Dental Scaling & Care',
      title: 'Plaque Disruption, Periodontal Care & Fresh Breath Therapy',
      badge: 'Veterinary Supervised Oral Care',
      price: '₹1,199',
      image: 'https://images.unsplash.com/photo-1598133894008-61f7fdb8cc3a?auto=format&fit=crop&w=1000&q=80',
      lead: "Advanced ultrasonic calculus cleanup, periodontal pocket flushing, tooth enamel polishing, and breath-freshening oral treatments.",
      description: [
        "Periodontal disease is the #1 diagnosed health issue in pets over age 3. Our veterinary dental suite utilizes gentle ultrasonic scalers to eliminate yellow calculus deposits above and beneath the gumline.",
        "Polishing and chlorhexidine flushes smooth the enamel surface and destroy odor-causing bacteria, safeguarding your pet's heart, liver, and kidneys from systemic infections."
      ],
      benefits: [
        { title: 'Ultrasonic Tartar Disruption', desc: 'High-frequency sound waves gently shatter calcified calculus above & below gumlines.' },
        { title: 'Periodontal Bacterial Flush', desc: 'Flushes out harmful anaerobic oral bacteria to eliminate halitosis and gum erosion.' },
        { title: 'Prophy Paste Enamel Polish', desc: 'Smooths micro-grooves on enamel to slow down future plaque re-adherence.' },
        { title: 'Periodontal Charting & Exam', desc: 'Detailed charting of gum pockets, enamel fractures, and tooth mobility.' }
      ],
      process: [
        { step: '1', title: 'Oral Staging', desc: 'Visual grading of plaque, tartar, and gingival inflammation.', icon: 'bi-clipboard-pulse', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'Ultrasonic Scaling', desc: 'Painless ultrasonic removal of hardened tartar deposits.', icon: 'bi-soundwave', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Periodontal Flush', desc: 'Antiseptic chlorhexidine pocket irrigation.', icon: 'bi-droplet', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Micro-Polish', desc: 'Enamel buffing with mint enzymatic prophylaxis paste.', icon: 'bi-stars', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        'Visual periodontal grading and dental charting',
        'Supra and sub-gingival ultrasonic scaling',
        'Antiseptic oral cavity chlorhexidine rinse',
        'Enamel polishing with enzymatic paste',
        'Fluoride barrier treatment for enamel strengthening',
        'Take-home enzymatic dental gel sample'
      ],
      packages: [
        { value: 'hygiene-brush', label: 'Enzymatic Brush & Breath Treatment (₹499)', price: '₹499' },
        { value: 'scaling', label: 'Ultrasonic Scaling & Periodontal Polish (₹1,199)', price: '₹1,199' },
        { value: 'comprehensive', label: 'Full Dental Exam, Scaling & Barrier Sealant (₹1,999)', price: '₹1,999' }
      ],
      faqs: [
        { q: 'What are the signs that my pet needs a dental cleaning?', a: 'Common signs include bad breath (halitosis), yellow/brown tartar deposits, red inflamed gums, dropping food, or reluctance to chew hard toys.' },
        { q: 'How does dental health affect my pet’s overall lifespan?', a: 'Oral bacteria can enter the bloodstream through inflamed gums, damaging the heart, kidneys, and liver. Regular dental hygiene can add years to your pet\'s life.' }
      ],
      related: ['veterinary', 'nutrition', 'grooming']
    },

    'nutrition': {
      id: 'nutrition',
      category: 'Nutritional Science',
      heroTitle: 'Clinical Pet Nutrition Plans',
      title: 'Custom Meal Formulations & Targeted Dietary Therapy',
      badge: 'Certified Animal Dietitians',
      price: '₹799',
      image: 'https://images.unsplash.com/photo-1608408843596-b3119736057c?auto=format&fit=crop&w=1000&q=80',
      lead: "Personalized dietary formulas designed by certified veterinary nutritionists to resolve food intolerances, promote joint vitality, and manage weight.",
      description: [
        "Optimal health begins in the food bowl. Our veterinary nutrition team designs customized dietary roadmaps tailored to your pet's breed, age, metabolic rate, and underlying medical conditions.",
        "Whether managing chronic renal disease, skin allergies, pancreatitis, or athletic performance, we provide scientifically balanced recipes and transition protocols."
      ],
      benefits: [
        { title: 'Food Allergy Screening', desc: 'Novel protein elimination plans for itchy skin, chronic ear infections, and soft stools.' },
        { title: 'Metabolic Weight Management', desc: 'Portion-controlled caloric roadmaps that achieve steady, healthy fat loss without hunger.' },
        { title: 'Senior & Renal Support Diets', desc: 'Optimized phosphorus, omega-3, and glucosamine profiles for aging companions.' },
        { title: 'Fresh & Raw Meal Formulations', desc: 'Balanced homemade or commercial raw recipe ratios meeting full AAFCO standards.' }
      ],
      process: [
        { step: '1', title: 'Dietary Intake Audit', desc: 'Evaluating current foods, treats, supplements, and clinical history.', icon: 'bi-card-checklist', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'Caloric Calculation', desc: 'Calculating exact resting energy requirements based on target weight.', icon: 'bi-calculator', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Formulation Design', desc: 'Selecting optimal proteins, fats, fibers, and micronutrient supplements.', icon: 'bi-egg-fried', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Transition Schedule', desc: 'Providing a 14-day gradual switchover guide and follow-up support.', icon: 'bi-arrow-repeat', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        '60-minute comprehensive nutritional consultation',
        'Body condition score and metabolic rate analysis',
        'Customized weekly meal plan & portion calculator',
        'Food allergy elimination protocol roadmap',
        'Supplement and functional treat recommendations',
        'Follow-up weight check and adjustment consultation'
      ],
      packages: [
        { value: 'single-consult', label: '1-on-1 Nutritional Assessment (₹799)', price: '₹799' },
        { value: 'custom-plan', label: 'Comprehensive Custom Diet Formulation (₹1,499)', price: '₹1,499' },
        { value: 'weight-coaching', label: '12-Week Weight Loss Coaching & Follow-ups (₹2,999)', price: '₹2,999' }
      ],
      faqs: [
        { q: 'How do I know if my pet has a food allergy?', a: 'Chronic itchy paws, inflamed ears, persistent vomiting, or irregular digestion are classic indicators of food sensitivities that benefit from an elimination diet.' },
        { q: 'Can you help formulate a balanced homemade diet?', a: 'Yes! We formulate complete home-cooked recipes ensuring all required vitamins, calcium-to-phosphorus ratios, and essential amino acids are met.' }
      ],
      related: ['veterinary', 'dental', 'training']
    },

    'flea-tick': {
      id: 'flea-tick',
      category: 'Parasite Defense',
      heroTitle: 'Flea & Tick Prevention & Treatments',
      title: 'Rapid-Action Parasite Eradication & Long-Term Shield',
      badge: 'Veterinary-Grade Parasite Protection',
      price: '₹499',
      image: 'https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?auto=format&fit=crop&w=1000&q=80',
      lead: "Comprehensive flea, tick, and mite eradication featuring veterinary-grade topicals, soothing medicated baths, and preventative protection.",
      description: [
        "Fleas, ticks, and mites cause painful dermatitis, anemia, and transmit life-threatening illnesses such as Lyme disease and Ehrlichiosis. Our clinic delivers rapid parasite knockdown followed by long-acting preventative shields.",
        "We evaluate your pet's environment and lifestyle to prescribe the safest, most effective prescription preventatives for 100% year-round protection."
      ],
      benefits: [
        { title: 'Full-Body Parasite Screening', desc: 'Microscopic inspection of coat and skin for live parasites, flea dirt, and mites.' },
        { title: 'Soothing Anti-Parasitic Bath', desc: 'Botanical and medicated dips that kill adult fleas and ticks on contact within minutes.' },
        { title: 'Veterinary-Approved Topicals', desc: 'Application of 30-day waterproof preventative solutions (Bravecto, Simparica, NexGard).' },
        { title: 'Home Environmental Guidance', desc: 'Actionable protocols to eradicate flea eggs and larvae from bedding and carpets.' }
      ],
      process: [
        { step: '1', title: 'Coat Comb Exam', desc: 'Flea-comb assessment across base of tail, ears, and underbelly.', icon: 'bi-search', bg: 'bg-primary-light text-primary' },
        { step: '2', title: 'Knockdown Bath', desc: 'Therapeutic medicated bath eliminating active parasites instantly.', icon: 'bi-droplet-half', bg: 'bg-secondary-light text-secondary' },
        { step: '3', title: 'Topical Application', desc: 'Precision application of clinical preventative spot-on medication.', icon: 'bi-shield-plus', bg: 'bg-primary-light text-primary' },
        { step: '4', title: 'Prevention Plan', desc: 'Scheduling automatic reminder alerts for monthly redosing.', icon: 'bi-calendar-check', bg: 'bg-secondary-light text-secondary' }
      ],
      included: [
        'Full physical parasite screening & flea combing',
        'Therapeutic medicated soothing knock-down bath',
        'Clinical 30-day topical spot-on preventative dose',
        'Ear mite inspection and antibacterial flush',
        'Take-home home environmental spray guidance',
        'Automated digital monthly redosing reminder setup'
      ],
      packages: [
        { value: 'topical-dose', label: 'Single-Dose Clinical Topical Application (₹499)', price: '₹499' },
        { value: 'bath-meds', label: 'Medicated Flea Bath + 30-Day Topical Defense (₹999)', price: '₹999' },
        { value: 'full-year', label: 'Annual 12-Month Complete Parasite Shield (₹3,499)', price: '₹3,499' }
      ],
      faqs: [
        { q: 'How fast do the flea treatments start working?', a: 'Our medicated knockdown baths eliminate live adult fleas and ticks immediately upon contact. Topical preventatives begin killing new biting pests within 2 to 4 hours.' },
        { q: 'Is it necessary to treat indoor cats for fleas?', a: 'Yes! Fleas and tick nymphs easily hitchhike into homes on human clothes, shoes, or other visiting pets.' }
      ],
      related: ['veterinary', 'bathing', 'grooming']
    }
  };

  // Service Aliases
  SERVICES_DATABASE['daycare'] = SERVICES_DATABASE['boarding'];
  SERVICES_DATABASE['daycare-boarding'] = SERVICES_DATABASE['boarding'];
  SERVICES_DATABASE['pet-boarding'] = SERVICES_DATABASE['boarding'];
  SERVICES_DATABASE['grooming-spa'] = SERVICES_DATABASE['grooming'];
  SERVICES_DATABASE['pet-grooming'] = SERVICES_DATABASE['grooming'];
  SERVICES_DATABASE['vet'] = SERVICES_DATABASE['veterinary'];
  SERVICES_DATABASE['vet-care'] = SERVICES_DATABASE['veterinary'];
  SERVICES_DATABASE['veterinary-care'] = SERVICES_DATABASE['veterinary'];
  SERVICES_DATABASE['medical'] = SERVICES_DATABASE['veterinary'];
  SERVICES_DATABASE['pet-training'] = SERVICES_DATABASE['training'];
  SERVICES_DATABASE['dog-training'] = SERVICES_DATABASE['training'];
  SERVICES_DATABASE['pet-walking'] = SERVICES_DATABASE['walking'];
  SERVICES_DATABASE['dog-walking'] = SERVICES_DATABASE['walking'];
  SERVICES_DATABASE['pet-bathing'] = SERVICES_DATABASE['bathing'];
  SERVICES_DATABASE['hydro-baths'] = SERVICES_DATABASE['bathing'];
  SERVICES_DATABASE['hydrotherapy'] = SERVICES_DATABASE['bathing'];
  SERVICES_DATABASE['nail-trimming'] = SERVICES_DATABASE['nail-care'];
  SERVICES_DATABASE['dental-scaling'] = SERVICES_DATABASE['dental'];
  SERVICES_DATABASE['dental-care'] = SERVICES_DATABASE['dental'];
  SERVICES_DATABASE['pet-nutrition'] = SERVICES_DATABASE['nutrition'];
  SERVICES_DATABASE['flea-treatment'] = SERVICES_DATABASE['flea-tick'];
  SERVICES_DATABASE['flea-and-tick'] = SERVICES_DATABASE['flea-tick'];

  function initServiceDetailPage() {
    const sdTitle = document.getElementById('sd-title');
    if (!sdTitle) return; // Not on service-details.html

    const urlParams = new URLSearchParams(window.location.search);
    let serviceKey = (urlParams.get('service') || urlParams.get('id') || '').toLowerCase().trim();

    if (!serviceKey || !SERVICES_DATABASE[serviceKey]) {
      serviceKey = 'grooming';
    }

    const svc = SERVICES_DATABASE[serviceKey];
    if (!svc) return;

    // Update document title
    document.title = `${svc.heroTitle} | Paw Haven Services`;

    // Breadcrumbs & Hero Title
    const bTitle = document.getElementById('sd-breadcrumb-active');
    const hTitle = document.getElementById('sd-hero-title');
    if (bTitle) bTitle.textContent = svc.category;
    if (hTitle) hTitle.textContent = svc.heroTitle;

    // Hero Image
    const sdImage = document.getElementById('sd-image');
    if (sdImage) {
      sdImage.src = svc.image;
      sdImage.alt = svc.title;
    }

    // Category Tag, Title, Lead & Paragraphs
    const sdTag = document.getElementById('sd-category-tag');
    if (sdTag) sdTag.innerHTML = `<i class="bi bi-patch-check-fill text-primary me-1"></i> ${svc.badge}`;

    sdTitle.textContent = svc.title;

    const sdLead = document.getElementById('sd-lead');
    if (sdLead) sdLead.textContent = svc.lead;

    const sdDescContainer = document.getElementById('sd-description-paragraphs');
    if (sdDescContainer && svc.description) {
      sdDescContainer.innerHTML = svc.description.map(p => `<p class="mb-3">${p}</p>`).join('');
    }

    // Key Benefits
    const sdBenefits = document.getElementById('sd-benefits-container');
    if (sdBenefits && svc.benefits) {
      sdBenefits.innerHTML = svc.benefits.map(b => `
        <div class="col-sm-6">
          <div class="p-3 bg-gray-100 rounded-3 d-flex align-items-center gap-3 h-100">
            <i class="bi bi-check2-circle text-primary fs-3 flex-shrink-0"></i>
            <div>
              <div class="fw-bold">${b.title}</div>
              <small class="text-muted">${b.desc}</small>
            </div>
          </div>
        </div>
      `).join('');
    }

    // 4-Step Process Journey
    const sdProcess = document.getElementById('sd-process-container');
    if (sdProcess && svc.process) {
      sdProcess.innerHTML = svc.process.map(p => `
        <div class="col-sm-6 col-md-3 text-center">
          <div class="p-3 ${p.bg} rounded-4 mb-3 d-inline-block">
            <i class="bi ${p.icon} fs-2"></i>
          </div>
          <h5 class="fw-bold">${p.step}. ${p.title}</h5>
          <p class="text-muted small">${p.desc}</p>
        </div>
      `).join('');
    }

    // What's Included
    const sdIncluded = document.getElementById('sd-included-list');
    if (sdIncluded && svc.included) {
      sdIncluded.innerHTML = svc.included.map(item => `
        <li class="col-sm-6 d-flex align-items-center gap-2 mb-2">
          <i class="bi bi-check-circle-fill text-success flex-shrink-0"></i>
          <span>${item}</span>
        </li>
      `).join('');
    }

    // FAQ Accordion
    const sdFaq = document.getElementById('sd-faq-accordion');
    if (sdFaq && svc.faqs) {
      sdFaq.innerHTML = svc.faqs.map((faq, idx) => `
        <div class="accordion-item border rounded-3 mb-2 overflow-hidden">
          <h2 class="accordion-header">
            <button class="accordion-button ${idx === 0 ? '' : 'collapsed'} fw-bold" type="button" data-bs-toggle="collapse" data-bs-target="#sf-${idx}">
              ${faq.q}
            </button>
          </h2>
          <div id="sf-${idx}" class="accordion-collapse collapse ${idx === 0 ? 'show' : ''}" data-bs-parent="#sd-faq-accordion">
            <div class="accordion-body text-muted">
              ${faq.a}
            </div>
          </div>
        </div>
      `).join('');
    }

    // Sidebar Booking Box
    const sdBookingTitle = document.getElementById('sd-booking-title');
    const sdBookingPrice = document.getElementById('sd-booking-price');
    const sdBookingBadge = document.getElementById('sd-booking-badge');
    const sdPackageSelect = document.getElementById('sd-package-select');

    if (sdBookingTitle) sdBookingTitle.textContent = `Book ${svc.category}`;
    if (sdBookingPrice) sdBookingPrice.textContent = svc.price;
    if (sdBookingBadge) sdBookingBadge.textContent = svc.category;

    if (sdPackageSelect && svc.packages) {
      sdPackageSelect.innerHTML = svc.packages.map(pkg => `
        <option value="${pkg.value}">${pkg.label}</option>
      `).join('');
    }

    // Booking Form Submission Handler
    const sdBookingForm = document.getElementById('sd-booking-form');
    if (sdBookingForm) {
      sdBookingForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const nameInput = sdBookingForm.querySelector('input[type="text"]');
        const phoneInput = sdBookingForm.querySelector('input[type="tel"]');
        const dateInput = sdBookingForm.querySelector('input[type="date"]');
        const pkgSelect = document.getElementById('sd-package-select');

        if (nameInput && nameInput.value.trim() && phoneInput && phoneInput.value.trim() && dateInput && dateInput.value) {
          let formattedDate = dateInput.value;
          try {
            const parts = dateInput.value.split('-');
            const dObj = new Date(parts[0], parts[1] - 1, parts[2]);
            formattedDate = dObj.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
          } catch (err) {}

          const pkgText = (pkgSelect && pkgSelect.selectedIndex >= 0) ? pkgSelect.options[pkgSelect.selectedIndex].text : 'Comprehensive Care Session';

          const details = {
            name: nameInput.value.trim(),
            phone: phoneInput.value.trim(),
            pet: 'Companion Pet',
            service: svc.heroTitle || 'Pet Care Service',
            package: pkgText,
            date: formattedDate,
            time: 'Morning (9:00 AM - 12:00 PM)',
            ref: 'PAW-APT-' + Math.floor(10000 + Math.random() * 90000)
          };

          showAppointmentConfirmationModal(details);
          showToast(`Success! Your appointment for <strong>${svc.heroTitle}</strong> on <strong>${formattedDate}</strong> is confirmed.`, 'success');
          sdBookingForm.reset();
          sdBookingForm.classList.remove('was-validated');
        } else {
          sdBookingForm.classList.add('was-validated');
          showToast('Please fill in all required appointment fields.', 'warning');
        }
      });
    }

    // Related Care Services Row
    const sdRelatedRow = document.getElementById('sd-related-services-row');
    if (sdRelatedRow && svc.related) {
      sdRelatedRow.innerHTML = svc.related.map(relKey => {
        const rel = SERVICES_DATABASE[relKey];
        if (!rel) return '';
        return `
          <div class="col-md-6 col-lg-4">
            <div class="service-card">
              <div class="service-img-wrap">
                <img src="${rel.image}" alt="${rel.heroTitle}">
                <div class="service-icon-floating">
                  <i class="bi bi-heart-pulse"></i>
                </div>
              </div>
              <div class="service-card-body">
                <span class="text-secondary fw-semibold small text-uppercase mb-1 d-block">${rel.category}</span>
                <h3 class="service-card-title h5 fw-bold mb-2">
                  <a href="service-details.html?service=${rel.id}" class="text-dark text-decoration-none">${rel.heroTitle}</a>
                </h3>
                <p class="service-card-desc text-muted small mb-3 flex-grow-1">${rel.lead}</p>
                <div class="service-card-footer mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                  <span class="service-price-tag fw-bold text-primary">From ${rel.price}</span>
                  <a href="service-details.html?service=${rel.id}" class="btn btn-sm btn-outline-secondary">Book Now</a>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // --------------------------------------------------------------------------
  // 6. Single Product Gallery Switcher
  // --------------------------------------------------------------------------
  function initProductGallery() {
    const thumbs = document.querySelectorAll('.product-gallery-thumb');
    const mainImg = document.getElementById('product-main-view-img');
    if (!thumbs.length || !mainImg) return;

    thumbs.forEach(thumb => {
      thumb.addEventListener('click', function () {
        thumbs.forEach(t => t.classList.remove('active', 'border-primary'));
        this.classList.add('active', 'border-primary');
        const newSrc = this.getAttribute('data-large-src') || this.src;
        mainImg.style.opacity = '0.3';
        setTimeout(() => {
          mainImg.src = newSrc;
          mainImg.style.opacity = '1';
        }, 150);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 7. Animated Counters
  // --------------------------------------------------------------------------
  function initCounters() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-target'), 10);
          const suffix = el.getAttribute('data-suffix') || '';
          let count = 0;
          const step = Math.ceil(target / 40);
          const timer = setInterval(() => {
            count += step;
            if (count >= target) {
              el.textContent = target.toLocaleString() + suffix;
              clearInterval(timer);
            } else {
              el.textContent = count.toLocaleString() + suffix;
            }
          }, 30);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.2 });

    counters.forEach(c => observer.observe(c));
  }

  // --------------------------------------------------------------------------
  // 7. Coming Soon Countdown Timer
  // --------------------------------------------------------------------------
  function initCountdown() {
    const countdownEl = document.getElementById('launch-countdown');
    if (!countdownEl) return;

    // Launch date: 45 days from now
    const launchDate = new Date().getTime() + (45 * 24 * 60 * 60 * 1000);

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = launchDate - now;

      if (distance < 0) {
        clearInterval(timer);
        countdownEl.innerHTML = '<h3 class="text-primary">We Are Live!</h3>';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      const dEl = document.getElementById('count-days');
      const hEl = document.getElementById('count-hours');
      const mEl = document.getElementById('count-minutes');
      const sEl = document.getElementById('count-seconds');

      if (dEl) dEl.textContent = String(days).padStart(2, '0');
      if (hEl) hEl.textContent = String(hours).padStart(2, '0');
      if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
      if (sEl) sEl.textContent = String(seconds).padStart(2, '0');
    }, 1000);
  }

  // --------------------------------------------------------------------------
  // 8. Sticky Header & Back to Top Button
  // --------------------------------------------------------------------------
  function initScrollBehaviors() {
    const header = document.querySelector('.site-header');
    const backToTop = document.getElementById('backToTopBtn');

    window.addEventListener('scroll', () => {
      const scrollPos = window.scrollY;

      if (header) {
        if (scrollPos > 80) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      }

      if (backToTop) {
        if (scrollPos > 400) {
          backToTop.classList.add('active');
        } else {
          backToTop.classList.remove('active');
        }
      }
    });

    if (backToTop) {
      backToTop.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // --------------------------------------------------------------------------
  // 9. Shop Filtering & Live Search
  // --------------------------------------------------------------------------
  function initShopFilters() {
    const searchInput = document.getElementById('shop-search-input');
    const categoryRadios = document.querySelectorAll('input[name="shop-category-filter"]');
    const priceSlider = document.getElementById('price-range-slider');
    const priceDisplay = document.getElementById('price-range-val');
    const sortSelect = document.getElementById('shop-sort-select');
    const productItems = document.querySelectorAll('.shop-product-item');

    if (!productItems.length) return;

    function applyFilters() {
      const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
      let selectedCat = 'all';
      categoryRadios.forEach(radio => {
        if (radio.checked) selectedCat = radio.value;
      });
      const maxPrice = priceSlider ? parseFloat(priceSlider.value) : 10000;
      if (priceDisplay) priceDisplay.textContent = `₹${maxPrice.toLocaleString()}`;

      let visibleCount = 0;

      productItems.forEach(item => {
        const title = (item.getAttribute('data-title') || '').toLowerCase();
        const cat = item.getAttribute('data-category') || 'all';
        const price = parseFloat(item.getAttribute('data-price') || '0');

        const matchQuery = !query || title.includes(query);
        const matchCat = selectedCat === 'all' || cat === selectedCat;
        const matchPrice = price <= maxPrice;

        if (matchQuery && matchCat && matchPrice) {
          item.style.display = '';
          visibleCount++;
        } else {
          item.style.display = 'none';
        }
      });

      const countNotice = document.getElementById('shop-results-count');
      if (countNotice) countNotice.textContent = visibleCount;
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    categoryRadios.forEach(r => r.addEventListener('change', applyFilters));
    if (priceSlider) priceSlider.addEventListener('input', applyFilters);

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        const container = document.getElementById('shop-product-grid');
        if (!container) return;
        const items = Array.from(productItems);
        const val = this.value;

        items.sort((a, b) => {
          const priceA = parseFloat(a.getAttribute('data-price') || '0');
          const priceB = parseFloat(b.getAttribute('data-price') || '0');
          const titleA = a.getAttribute('data-title') || '';
          const titleB = b.getAttribute('data-title') || '';

          if (val === 'price-low') return priceA - priceB;
          if (val === 'price-high') return priceB - priceA;
          if (val === 'name-az') return titleA.localeCompare(titleB);
          return 0; // Default
        });

        items.forEach(el => container.appendChild(el));
      });
    }
  }

  // --------------------------------------------------------------------------
  // BLOGS DATABASE & DYNAMIC HYDRATION
  // --------------------------------------------------------------------------
  const BLOGS_DATABASE = {
    'dog-nutrition-signs': {
      id: 'dog-nutrition-signs',
      category: 'nutrition',
      categoryName: 'Canine Nutrition',
      badge: 'Canine Nutrition',
      title: '10 Signs Your Dog May Need a Change in Daily Diet',
      author: 'Dr. Emily Watson (DVM)',
      authorRole: 'Chief Veterinary Officer at Paw Haven',
      authorImg: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Board-certified clinical veterinarian specializing in internal medicine, canine gut microbiome research, and animal longevity nutrition.',
      date: 'August 18, 2026',
      readTime: '6 min read',
      commentsCount: 14,
      image: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Recognizing subtle symptoms of food intolerance, lethargy, dull fur, or sensitive stomachs before they evolve into acute clinical conditions.',
      lead: 'Just like humans, a dog’s nutritional requirements change as they transition through various life stages, activity levels, and underlying health conditions. What provided stellar energy for a 2-year-old active retriever might lead to digestive discomfort or joint stiffness in a senior companion.',
      sections: [
        {
          title: '1. Dull, Brittle Coat or Excessive Flaking',
          content: "A dog's skin and coat reflect their overall internal health faster than nearly any other metric. Diets deficient in essential fatty acids—specifically Omega-3 (EPA and DHA) and Omega-6—frequently result in dull, dry fur and dandruff."
        },
        {
          title: '2. Chronic Digestive Distress & Inconsistent Stool',
          content: 'Occasional soft stool happens after an exciting outdoor outing, but consistent gastrointestinal upset, flatulence, or loose stool is a clear signal of protein sensitivity or poor grain digestibility.'
        },
        {
          title: '3. Lethargy and Sudden Drops in Playfulness',
          content: 'If your dog previously zoomed around the living room and suddenly appears sluggish without an obvious orthopedic injury, their current kibble might have excessive high-glycemic fillers resulting in rapid blood sugar crashes.'
        },
        {
          title: '4. Transitioning Safely: The 7-Day Protocol',
          content: "Never change a dog's food overnight. Sudden protein or carbohydrate swaps disrupt the delicate gut microbiome and cause acute nausea. Follow this vet-recommended 7-day ratio:",
          list: [
            'Days 1-2: 75% Old Food + 25% New Formula',
            'Days 3-4: 50% Old Food + 50% New Formula',
            'Days 5-6: 25% Old Food + 75% New Formula',
            'Day 7: 100% New Nutritious Formula'
          ]
        }
      ],
      quote: {
        text: 'Over 65% of recurrent canine dermatological issues seen in clinical veterinary triage can be completely resolved simply by transitioning to hypoallergenic, novel-protein diets.',
        author: 'Dr. Emily Watson, Chief Veterinary Officer at Paw Haven'
      },
      tags: ['#PetNutrition', '#VetAdvice', '#DogDiet', '#DogFood'],
      comments: [
        { name: 'Michael Scott', date: 'Aug 18, 2026', text: 'The 7-day transition chart is super helpful. I had no idea why switching kibble instantly caused my puppy to get an upset tummy. Thank you doctor!' },
        { name: 'Jessica Alba', date: 'Aug 19, 2026', text: 'We switched our Labrador to the Royal Canin Maxi dry food from your shop and within 3 weeks his scratching stopped completely.' }
      ]
    },

    'feline-body-language': {
      id: 'feline-body-language',
      category: 'behavior',
      categoryName: 'Feline Behavior & Care',
      badge: 'Feline Care',
      title: 'Understanding Feline Body Language & Subtle Stress Signals',
      author: 'Sarah Jenkins',
      authorRole: 'Certified Feline Behaviorist',
      authorImg: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Specialist in feline environmental enrichment, multi-cat household dynamics, and fear-free cat psychology.',
      date: 'August 12, 2026',
      readTime: '4 min read',
      commentsCount: 8,
      image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'From tail flicks to whisker posture, here is what your cat is genuinely communicating during changes in their home environment.',
      lead: 'Cats are masters of subtle, nuanced communication. Unlike dogs who express excitement with whole-body wiggles, felines speak through delicate micro-movements of their ears, whiskers, pupils, and tail tip.',
      sections: [
        {
          title: '1. The Slow Blink: The Ultimate Feline Kiss',
          content: 'When your cat looks directly at you and performs a relaxed, slow blink, they are communicating complete vulnerability, trust, and safety in your presence.'
        },
        {
          title: '2. Low Twitching Tail vs. Upright Question Mark',
          content: 'An upright tail with a soft curve at the tip signals a cheerful, friendly greeting. In contrast, a low, thumping tail warns of overstimulation or impending irritation.'
        },
        {
          title: '3. Airplane Ears and Dilated Pupils',
          content: 'Ears flattened outward like airplane wings indicate sudden sensory overload or defensive anxiety. Give your cat personal space immediately when this cue appears.'
        },
        {
          title: '4. Creating Low-Stress Feline Safe Zones',
          content: 'Felines feel safest with vertical territory and dedicated retreats. Implement these three essential environmental elements:',
          list: [
            'Elevate resting perches above human eye level using sturdy multi-level cat trees.',
            'Maintain quiet litter box zones away from high-traffic household corridors.',
            'Use synthetic feline facial pheromone diffusers during moves or routine shifts.'
          ]
        }
      ],
      quote: {
        text: 'A cat never acts out of spite. Sudden behavioral changes are almost always a biological reaction to perceived environmental threats or subtle physical discomfort.',
        author: 'Sarah Jenkins, Feline Behavior Consultant'
      },
      tags: ['#CatWellness', '#FelineCare', '#CatBehavior', '#PetPsychology'],
      comments: [
        { name: 'David Miller', date: 'Aug 13, 2026', text: 'Adding vertical cat shelves in our living room completely stopped our Siamese from hiding under the sofa. Great article!' },
        { name: 'Amanda Harris', date: 'Aug 14, 2026', text: 'The explanation of airplane ears was eye-opening. I will definitely watch for subtle ear cues when visitors arrive.' }
      ]
    },

    'double-coat-deshedding': {
      id: 'double-coat-deshedding',
      category: 'grooming',
      categoryName: 'Grooming & Coat Spa',
      badge: 'Grooming & Spa',
      title: 'How to Safely Brush & Deshed Double-Coated Dog Breeds at Home',
      author: 'David Miller',
      authorRole: 'Master Groomer at Paw Haven Spa',
      authorImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Over 14 years of professional grooming experience specializing in breed-standard hand-stripping, coat health rehabilitation, and Fear-Free handling.',
      date: 'August 08, 2026',
      readTime: '5 min read',
      commentsCount: 6,
      image: 'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Professional grooming brush techniques that protect undercoat insulation while preventing uncomfortable matting and tangles.',
      lead: 'Breeds like Golden Retrievers, German Shepherds, Huskies, and Corgis possess a complex dual-layer coat designed by nature to insulate against both winter freeze and summer heat. Shaving them is dangerous; proper line-brushing is the secret.',
      sections: [
        {
          title: '1. Why You Should Never Shave a Double Coat',
          content: 'A double coat acts as a thermal barrier. Shaving destroys this natural insulation, exposes delicate skin to sunburn, increases heat stroke risk, and can trigger irreversible post-clipping alopecia.'
        },
        {
          title: '2. The Essential 3-Tool Deshedding Arsenal',
          content: 'You do not need dozens of gadgets—just three high-quality tools used in the correct sequence:',
          list: [
            'Stainless steel undercoat rake with rotating teeth to loosen compacted dead hair.',
            'Long-pin slicker brush for gentle section-by-section line brushing.',
            'Dual-density metal greyhound comb to verify zero residual tangles reach the skin level.'
          ]
        },
        {
          title: '3. The Professional Line-Brushing Technique',
          content: 'Never brush just the top surface. Part the fur with one hand to expose the skin line, then brush outward in smooth, gentle strokes starting from the hindquarters working toward the neck.'
        },
        {
          title: '4. Pre-Brush Conditioning & Static Prevention',
          content: 'Always mist the coat lightly with a botanical leave-in detangling spray before brushing dry fur. This prevents hair shaft breakage and static electricity discomfort.'
        }
      ],
      quote: {
        text: 'A well-maintained double coat keeps a dog cooler in summer than a shaved coat because the air pocket between layers blocks external solar radiation.',
        author: 'David Miller, Master Groomer'
      },
      tags: ['#PetSpa', '#GroomingTips', '#DogCoatCare', '#DesheddingGuide'],
      comments: [
        { name: 'Robert Chen', date: 'Aug 09, 2026', text: 'I almost shaved my Golden for summer before reading this. Bought an undercoat rake instead and the amount of loose hair removed was unbelievable!' },
        { name: 'Elena Rodriguez', date: 'Aug 10, 2026', text: 'Line brushing made grooming sessions so much more relaxing for our Husky. Thank you!' }
      ]
    },

    'canine-oral-hygiene': {
      id: 'canine-oral-hygiene',
      category: 'health',
      categoryName: 'Pet Health & Wellness',
      badge: 'Pet Health',
      title: 'Why Oral Hygiene Prevents Heart & Kidney Complications in Canines',
      author: 'Dr. Alex Morgan',
      authorRole: 'Veterinary Clinical Director',
      authorImg: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Lead Veterinary Surgeon at Paw Haven with specialized clinical research in periodontal bacteremia and geriatric animal medicine.',
      date: 'July 29, 2026',
      readTime: '6 min read',
      commentsCount: 11,
      image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Examining the clinical link between periodontal plaque build-up and internal organ wellness in senior dogs.',
      lead: 'By age three, over 80% of domestic dogs exhibit clinical signs of periodontal disease. What many pet owners dismiss as simple "doggy breath" is actually a systemic bacterial infection capable of damaging vital organs.',
      sections: [
        {
          title: '1. The Mechanism: How Oral Bacteria Enters the Bloodstream',
          content: 'As plaque mineralizes into calculus, the gingival margin becomes chronically inflamed and ulcerated. Oral bacteria enter the micro-capillaries of the gums, circulating directly to the heart valves and renal filtration system.'
        },
        {
          title: '2. Early Warning Signs of Dental Disease',
          content: 'Look out for red or bleeding gum lines, yellow-brown tartar build-up near molars, reluctance to chew hard kibble, dropping toys, or excessive pawing at the mouth.'
        },
        {
          title: '3. Establishing a 2-Minute Daily Brushing Habit',
          content: 'Start gradually using poultry or beef-flavored enzymatic pet toothpaste. Never use human toothpaste, as fluoride and xylitol are highly toxic to canines.'
        },
        {
          title: '4. Dental Water Additives & Veterinary Chews',
          content: 'Complement daily brushing with VOHC-accepted (Veterinary Oral Health Council) dental treats and chlorhexidine drinking water additives to reduce plaque biofilm formation by up to 45%.'
        }
      ],
      quote: {
        text: 'Routine preventive oral care can add 2 to 4 healthy, active years to a canine companion’s lifespan by protecting their cardiac and renal systems.',
        author: 'Dr. Alex Morgan, Veterinary Surgeon'
      },
      tags: ['#VetAdvice', '#PetHealth', '#DogDental', '#CanineWellness'],
      comments: [
        { name: 'Sarah Jenkins', date: 'July 30, 2026', text: 'Our vet warned us about heart murmurs linked to tartar. We started daily enzymatic brushing and his teeth are sparkling white now.' },
        { name: 'Lucas Wright', date: 'July 31, 2026', text: 'The enzymatic poultry paste worked like a charm—our Beagle actually sits and waits for his teeth brushing time.' }
      ]
    },

    'stop-leash-pulling': {
      id: 'stop-leash-pulling',
      category: 'training',
      categoryName: 'Obedience & Training',
      badge: 'Training & Behavior',
      title: '5 Positive Reinforcement Tricks to Stop Leash Pulling Forever',
      author: 'Marcus Vance',
      authorRole: 'Certified CPDT-KA Dog Trainer',
      authorImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Certified professional dog trainer with 10+ years coaching reactive dogs, loose-leash walking, and confidence-building obedience.',
      date: 'July 21, 2026',
      readTime: '7 min read',
      commentsCount: 9,
      image: 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Transform your daily walks into calm, harmonious bonding adventures with proven behavioral cue techniques.',
      lead: 'Walking your dog should be one of the day’s most enjoyable highlights, not an exhausting tug-of-war. Dogs pull naturally because their default walking pace is twice as fast as ours, and pulling has historically gotten them where they want to go.',
      sections: [
        {
          title: '1. The "Be a Tree" Rule',
          content: 'The second the leash becomes taut, stop walking immediately. Do not pull back or jerk the leash. Wait silently until your dog turns back or slackens the leash, then immediately reward with forward movement.'
        },
        {
          title: '2. The 180-Degree Pivot Game',
          content: 'Whenever your dog surges ahead, announce a cheerful "This way!" and turn 180 degrees in the opposite direction. This teaches your dog that checking in with you determines the walk direction.'
        },
        {
          title: '3. Ditch the Retractable Leash & Choke Chains',
          content: 'Retractable leashes teach dogs that pulling harder extends their freedom. Use a standard 5-to-6 foot fixed nylon or biothane leash paired with a Y-shaped front-clip harness that gently redirects forward momentum.'
        },
        {
          title: '4. High-Value "Treat Magnet" Positioning',
          content: 'Deliver pea-sized freeze-dried liver treats right beside your left knee. Rewarding the exact "sweet spot" builds muscle memory for loose-leash positioning.'
        },
        {
          title: '5. Pre-Walk Brain Stimulation',
          content: 'A dog with 100% pent-up physical energy cannot focus. Spend 5 minutes on sniffing games or a puzzle toy before stepping out the front door.'
        }
      ],
      quote: {
        text: 'The leash is a safety seatbelt, not a steering wheel. Real loose-leash walking is built on engagement, motivation, and mutual trust.',
        author: 'Marcus Vance, CPDT-KA Trainer'
      },
      tags: ['#DogTraining', '#PuppyCare', '#PositiveReinforcement', '#LeashManners'],
      comments: [
        { name: 'Karen White', date: 'July 22, 2026', text: 'The 180-degree pivot game changed everything for my 80lb German Shepherd. Walks are peaceful again!' },
        { name: 'Brian Taylor', date: 'July 23, 2026', text: 'Front-clip harness plus the "be a tree" method stopped pulling in less than a week.' }
      ]
    },

    'seasonal-pet-allergies': {
      id: 'seasonal-pet-allergies',
      category: 'health',
      categoryName: 'Pet Health & Wellness',
      badge: 'Pet Health',
      title: 'Identifying & Managing Seasonal Allergies in Dogs & Cats',
      author: 'Dr. Emily Watson (DVM)',
      authorRole: 'Chief Veterinary Officer at Paw Haven',
      authorImg: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Board-certified clinical veterinarian specializing in internal medicine, canine gut microbiome research, and animal longevity nutrition.',
      date: 'July 15, 2026',
      readTime: '5 min read',
      commentsCount: 7,
      image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Pollen, mold, and environmental triggers: symptoms of atopic dermatitis and effective holistic soothing routines.',
      lead: 'Spring and autumn bring surges in airborne pollen, grass spores, and molds. While humans typically sneeze, pets manifest allergies predominantly through their skin and paw pads.',
      sections: [
        {
          title: '1. Common Symptoms of Environmental Atopy',
          content: 'Obsessive paw licking, face rubbing on carpets, recurrent ear infections, red belly patches, and excessive scratching are telltale symptoms of atopic dermatitis.'
        },
        {
          title: '2. Post-Walk Paw Wipe-Down Routine',
          content: 'Keep hypoallergenic, fragrance-free grooming wipes by your doorway. Wiping your pet’s paws, underbelly, and muzzle removes pollen grains before they can penetrate micro-fissures in the skin.'
        },
        {
          title: '3. Soothing Oatmeal & Aloe Hydro-Baths',
          content: 'Cool or lukewarm colloidal oatmeal baths soothe histamine flares and rebuild the epidermal lipid barrier without stripping natural protective oils.'
        },
        {
          title: '4. Omega-3 Fatty Acid Supplementation',
          content: 'High-potency wild Alaskan salmon oil supplies active EPA and DHA fatty acids that naturally down-regulate systemic inflammation from within.'
        }
      ],
      quote: {
        text: 'Wiping your dog’s paws and belly after every outdoor walk can reduce environmental allergen exposure by up to 70%.',
        author: 'Dr. Emily Watson, Chief Veterinary Officer'
      },
      tags: ['#PetHealth', '#AllergyCare', '#DogWellness', '#CatWellness', '#VetAdvice'],
      comments: [
        { name: 'Rachel Green', date: 'July 16, 2026', text: 'Salmon oil plus paw wiping cleared up my Frenchie’s red paws in two weeks flat.' }
      ]
    },

    'puppy-socialization-window': {
      id: 'puppy-socialization-window',
      category: 'training',
      categoryName: 'Obedience & Training',
      badge: 'Training & Behavior',
      title: 'The Critical 16-Week Puppy Socialization Window Explained',
      author: 'Marcus Vance',
      authorRole: 'Certified CPDT-KA Dog Trainer',
      authorImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Certified professional dog trainer with 10+ years coaching reactive dogs, loose-leash walking, and confidence-building obedience.',
      date: 'July 05, 2026',
      readTime: '6 min read',
      commentsCount: 12,
      image: 'https://images.unsplash.com/photo-1546527868-ccb7ee7dfa6a?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'How early exposure to novel sounds, surfaces, and friendly companions prevents fear-based reactivity later in adult life.',
      lead: 'Between 3 and 16 weeks of age, a puppy’s brain undergoes explosive neurological development. Experiences during this brief developmental window permanently shape their adult temperament, confidence, and stress resilience.',
      sections: [
        {
          title: '1. What Socialization Actually Means',
          content: 'Socialization is not about greeting 100 dogs at a dog park. It is about creating positive, calm, low-arousal associations with diverse sounds, textures, vehicle noises, wheelchairs, umbrellas, and novel people.'
        },
        {
          title: '2. The Rule of 7 Checklist',
          content: 'Before 16 weeks, expose your puppy to 7 different safe walking surfaces (grass, gravel, tile, wood, carpet, asphalt, rubber), 7 household sounds (vacuum, doorbell, blender, fireworks recording), and 7 types of gentle strangers (hats, beards, coats, glasses).'
        },
        {
          title: '3. Safe Socialization Before Complete Vaccinations',
          content: 'Do not isolate your puppy at home until final boosters. Carry your pup in a sling or wagon, visit friend’s clean private backyards, and enroll in sanitized veterinary puppy socialization playgroups.'
        }
      ],
      quote: {
        text: 'Preventing behavioral fear through early socialization is easier and far more effective than trying to undo adult reactivity years later.',
        author: 'Marcus Vance, CPDT-KA'
      },
      tags: ['#PuppyCare', '#DogTraining', '#PuppySocialization', '#PositiveReinforcement'],
      comments: [
        { name: 'Emily Clark', date: 'July 06, 2026', text: 'Carrying our golden in a sling to coffee shops before his 16-week shots made him the most confident, relaxed dog in our neighborhood.' }
      ]
    },

    'raw-vs-kibble-guide': {
      id: 'raw-vs-kibble-guide',
      category: 'nutrition',
      categoryName: 'Canine Nutrition',
      badge: 'Canine Nutrition',
      title: 'Raw Food vs. Dehydrated vs. Premium Kibble: A Veterinarian’s Guide',
      author: 'Dr. Alex Morgan',
      authorRole: 'Veterinary Clinical Director',
      authorImg: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Lead Veterinary Surgeon at Paw Haven with specialized clinical research in periodontal bacteremia and geriatric animal medicine.',
      date: 'June 28, 2026',
      readTime: '8 min read',
      commentsCount: 15,
      image: 'https://images.unsplash.com/photo-1588943211346-0908a1fb0b01?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Demystifying pet food processing methods, bioavailability rates, and how to choose what fits your companion’s physiology.',
      lead: 'With an overwhelming array of raw BARF diets, gently baked kibbles, air-dried morsels, and freeze-dried toppers on modern pet shop shelves, choosing the optimal meal plan requires understanding biological bioavailability and safety standards.',
      sections: [
        {
          title: '1. Commercial Kibble: Convenience & Complete Nutritional Profiling',
          content: 'High-grade, grain-free kibble formulated to AAFCO or FEDIAF standards guarantees exact micro-nutrient balances, calcium-to-phosphorus ratios, and shelf stability for busy households.'
        },
        {
          title: '2. Raw & Fresh Diets: High Moisture & Bioavailable Enzymes',
          content: 'Unprocessed fresh meals retain living enzymes and high moisture content, supporting kidney function and leaner muscle mass when sourced from pathogen-tested commercial facilities.'
        },
        {
          title: '3. The Hybrid Approach: Rotational Feeding',
          content: 'You do not have to pick just one extreme. Adding fresh freeze-dried toppers, bone broth, and steamed dog-safe vegetables to premium kibble provides rich dietary variety and antioxidant protection.'
        }
      ],
      quote: {
        text: 'The best diet is one that is nutritionally balanced for your pet’s specific life stage and that your companion digests with firm, healthy stool and vibrant energy.',
        author: 'Dr. Alex Morgan'
      },
      tags: ['#DogDiet', '#OrganicDiet', '#PetNutrition', '#CanineNutrition'],
      comments: [
        { name: 'Samantha Fox', date: 'June 29, 2026', text: 'Rotational feeding with bone broth and quality kibble solved our fussy eater’s mealtime strike. Excellent breakdown.' }
      ]
    },

    'cat-scratching-solutions': {
      id: 'cat-scratching-solutions',
      category: 'behavior',
      categoryName: 'Feline Behavior & Care',
      badge: 'Feline Care',
      title: 'Why Cats Scratch Furniture & How to Redirect Instinct Safely',
      author: 'Sarah Jenkins',
      authorRole: 'Certified Feline Behaviorist',
      authorImg: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Specialist in feline environmental enrichment, multi-cat household dynamics, and fear-free cat psychology.',
      date: 'June 18, 2026',
      readTime: '5 min read',
      commentsCount: 10,
      image: 'https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Scent marking, claw shedding, and territory validation: practical placement strategies for sisal posts and cat trees.',
      lead: 'Scratching is an instinctive biological necessity for felines. It conditions claws by shedding outer sheaths, stretches spinal and shoulder muscle groups, and deposits territorial pheromones through interdigital scent glands.',
      sections: [
        {
          title: '1. Why Punishment Never Works on Cats',
          content: 'Yelling or spraying water only teaches your cat to fear you; it does not eliminate the biological urge to scratch. Redirection to irresistible alternative textures is the only lasting solution.'
        },
        {
          title: '2. Post Stability & Height Requirements',
          content: 'Cats need to achieve a full vertical stretch. If a scratching post wobbles or tips over, your cat will immediately abandon it in favor of your heavy, immovable sofa.'
        },
        {
          title: '3. Strategic Location Placement',
          content: 'Do not hide scratching posts in dark closets. Place them right next to your cat’s favorite sleeping spots and adjacent to the furniture pieces they currently target.'
        }
      ],
      quote: {
        text: 'A cat scratches right after waking up to stretch their spine. Place a sturdy sisal post right where they sleep.',
        author: 'Sarah Jenkins, Feline Behaviorist'
      },
      tags: ['#CatCare', '#CatWellness', '#CatBehavior', '#FelineCare'],
      comments: [
        { name: 'Oliver Twist', date: 'June 19, 2026', text: 'Moving the scratching tree 3 feet closer to the couch completely saved our velvet sofa. Such simple but brilliant advice!' }
      ]
    },

    'flea-tick-prevention-spa': {
      id: 'flea-tick-prevention-spa',
      category: 'grooming',
      categoryName: 'Grooming & Coat Spa',
      badge: 'Grooming & Spa',
      title: 'Natural Flea & Tick Prevention: Combining Topicals with Spa Care',
      author: 'David Miller',
      authorRole: 'Master Groomer at Paw Haven Spa',
      authorImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Over 14 years of professional grooming experience specializing in breed-standard hand-stripping, coat health rehabilitation, and Fear-Free handling.',
      date: 'June 10, 2026',
      readTime: '6 min read',
      commentsCount: 8,
      image: 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Protecting outdoor adventure pets with botanical hydro-baths, ultrasonic tick combs, and safe seasonal protocols.',
      lead: 'As temperatures climb, external parasites multiply rapidly in tall grass, dog parks, and hiking trails. A multi-layered defense combining vet-approved oral/topical preventatives with therapeutic coat care keeps pets pest-free.',
      sections: [
        {
          title: '1. The Dangers of Vector-Borne Canine Diseases',
          content: 'Ticks transmit Lyme disease, Ehrlichiosis, and Anaplasmosis in as little as 24 hours of attachment. Daily visual body checks around the ears, armpits, and paws are vital.'
        },
        {
          title: '2. Neem Oil & Cedarwood Botanical Hydro-Baths',
          content: 'Natural organic botanical shampoos containing cold-pressed neem oil, cedarwood, and lemongrass naturally repel biting insects while soothing existing flea-bite dermatitis without harsh synthetic pesticides.'
        },
        {
          title: '3. Proper Tick Removal Technique',
          content: 'Never twist, burn, or smother a tick with petroleum jelly. Use a fine-tipped tick removal hook to grasp the tick close to the skin surface and pull straight upward with steady, even pressure.'
        }
      ],
      quote: {
        text: 'Routine post-walk coat checks combined with therapeutic botanical baths prevent small parasite encounters from turning into household infestations.',
        author: 'David Miller, Master Groomer'
      },
      tags: ['#FleaPrevention', '#PetSpa', '#DogHealth', '#GroomingTips', '#VetAdvice'],
      comments: [
        { name: 'Nancy Wheeler', date: 'June 11, 2026', text: 'The neem botanical hydro-bath at Paw Haven left my golden’s coat smelling amazing and completely tick-free after our camping trip.' }
      ]
    },

    'pet-spa-hydrotherapy': {
      id: 'pet-spa-hydrotherapy',
      category: 'grooming',
      categoryName: 'Grooming & Coat Spa',
      badge: 'Grooming & Spa',
      title: 'The Luxury Pet Spa Experience: Hydrotherapy, Aromatherapy & Coat Rejuvenation',
      author: 'David Miller',
      authorRole: 'Master Groomer at Paw Haven Spa',
      authorImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Over 14 years of professional grooming experience specializing in breed-standard hand-stripping, coat health rehabilitation, and Fear-Free handling.',
      date: 'August 14, 2026',
      readTime: '5 min read',
      commentsCount: 11,
      image: 'https://images.unsplash.com/photo-1581888227599-779811939961?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Discover how pressurized ozone hydro-baths, dead sea mineral mud wraps, and botanical aromatherapy soothe arthritic joints while restoring dull, damaged coats.',
      lead: 'Modern pet spa therapy goes far beyond cosmetic vanity. Professional hydrotherapy baths and mineral treatments provide therapeutic relief for aging joints, chronic skin inflammation, and anxious companions needing deep sensory relaxation.',
      sections: [
        {
          title: '1. Micro-Bubble Ozone Hydrotherapy for Deep Follicle Cleansing',
          content: 'Microscopic oxygen bubbles penetrate deep into the follicular pores, lifting trapped sebum, yeast, and environmental pollutants without harsh chemical detergents.'
        },
        {
          title: '2. Dead Sea Mineral Mud Wraps for Itchy Skin',
          content: 'Rich in magnesium, calcium, and potassium, mineral mud masks soothe hot spots, replenish natural sebum lipids, and condition coarse guard hairs.'
        },
        {
          title: '3. Calming Aromatherapy: Lavender & Chamomile Diffusions',
          content: 'Fear-Free spa environments utilize gentle, pet-safe essential oils diffused at low concentrations to lower heart rates and calm grooming anxiety.'
        },
        {
          title: '4. Recommended Spa Treatment Frequency',
          content: 'For optimal dermatological wellness, schedule spa hydrotherapy every 4 to 6 weeks depending on your pet’s coat density and outdoor lifestyle.'
        }
      ],
      quote: {
        text: 'Therapeutic spa hydrotherapy is rehabilitative medicine disguised as luxury pampering.',
        author: 'David Miller, Master Groomer'
      },
      tags: ['#PetSpa', '#Hydrotherapy', '#CoatRejuvenation', '#PetWellness'],
      comments: [
        { name: 'Sarah Connor', date: 'Aug 15, 2026', text: 'Our 11-year-old Lab with hip dysplasia moves with so much more comfort after the warm ozone hydrobath.' },
        { name: 'Marcus Vance', date: 'Aug 16, 2026', text: 'The calming lavender mist makes grooming a completely stress-free experience for rescue dogs.' }
      ]
    },

    'home-grooming-mastery': {
      id: 'home-grooming-mastery',
      category: 'grooming',
      categoryName: 'Grooming & Coat Spa',
      badge: 'Grooming & Spa',
      title: '10 Essential Home Grooming Tips Every Dog & Cat Parent Must Know',
      author: 'David Miller',
      authorRole: 'Master Groomer at Paw Haven Spa',
      authorImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Over 14 years of professional grooming experience specializing in breed-standard hand-stripping, coat health rehabilitation, and Fear-Free handling.',
      date: 'August 04, 2026',
      readTime: '6 min read',
      commentsCount: 13,
      image: 'https://images.unsplash.com/photo-1544568100-847a948585b9?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Master the fundamentals of stress-free nail trimming, ear canal flushing, sanitary trims, and eye tear-stain removal between salon visits.',
      lead: 'Maintaining your pet\'s hygiene at home doesn\'t require a commercial grooming salon. With proper technique, high-reward positive reinforcement, and the right tools, routine maintenance becomes a calm bonding ritual.',
      sections: [
        {
          title: '1. The "Quick" Rule for Stress-Free Nail Trims',
          content: 'Always trim nails in small, gradual 45-degree slivers. Stop the moment you see a small grayish-white oval in the center of the cut nail to avoid clipping the blood vessel quick.'
        },
        {
          title: '2. Ear Cleaning Without Q-Tips',
          content: 'Never insert cotton swabs into a pet\'s L-shaped ear canal. Flood the canal with vet-formulated ear cleanser, massage the cartilage base for 30 seconds, then let your pet shake out the dislodged debris before wiping with gauze.'
        },
        {
          title: '3. Paw Pad Moisturizing & Trim Management',
          content: 'Keep hair between paw pads trimmed flush with the pads to prevent slipping on hardwood floors and moisture accumulation during wet seasons.'
        },
        {
          title: '4. Daily 5-Minute Bonding Brush Session',
          content: 'Brush your companion for just 5 minutes daily with high-value treats to desensitize them to handling while keeping shedding to a minimum.'
        }
      ],
      quote: {
        text: 'Gentle consistency beats marathon grooming sessions every single time.',
        author: 'David Miller, Master Groomer'
      },
      tags: ['#GroomingTips', '#HomeGrooming', '#PetHygiene', '#PawCare'],
      comments: [
        { name: 'Jennifer Aniston', date: 'Aug 05, 2026', text: 'The tip on flooding the ear canal instead of using Q-tips saved us a trip to the vet. Super clear instructions!' },
        { name: 'Tom Holland', date: 'Aug 06, 2026', text: 'Our cat actually purrs now during the 5-minute daily brush sessions with the lick mat.' }
      ]
    },

    'canine-coat-care-guide': {
      id: 'canine-coat-care-guide',
      category: 'grooming',
      categoryName: 'Grooming & Coat Spa',
      badge: 'Grooming & Spa',
      title: 'Complete Dog Coat Care: Managing Single, Double, Wire & Curly Coats',
      author: 'David Miller',
      authorRole: 'Master Groomer at Paw Haven Spa',
      authorImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      authorBio: 'Over 14 years of professional grooming experience specializing in breed-standard hand-stripping, coat health rehabilitation, and Fear-Free handling.',
      date: 'July 25, 2026',
      readTime: '7 min read',
      commentsCount: 9,
      image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1000&q=80',
      excerpt: 'Tailored grooming regimens for different canine coat textures: from curly poodle non-shedding curls to wire-haired terriers and silky drop coats.',
      lead: 'No two canine coats behave the same way. What works for a silky Maltese coat will cause severe matting in a Goldendoodle or damage the waterproof guard hairs of a Labrador Retriever.',
      sections: [
        {
          title: '1. Curly & Fleece Coats (Poodles, Doodles)',
          content: 'Curly coats trap shedding hairs inside the curl matrix instead of dropping to the floor. Without daily line-combing to the skin level, hidden pelt matting forms rapidly.'
        },
        {
          title: '2. Wire Coats (Schnauzers, Terriers)',
          content: 'Wire coats benefit from hand-stripping dead hair follicles to stimulate vibrant color regeneration and maintain water-repellent coarse texture.'
        },
        {
          title: '3. Smooth & Short Coats (Boxers, Pugs)',
          content: 'Use a rubber curry brush in circular motions to stimulate capillary blood flow, distribute natural skin lipids, and remove loose dander.'
        },
        {
          title: '4. Nutritional Foundations: Biotin & Zinc',
          content: 'Topical brushing only accounts for 50% of coat luster; dietary zinc, biotin, and pure salmon oil build strong keratin protein structures from within.'
        }
      ],
      quote: {
        text: 'A lustrous coat is the visible mirror of balanced internal nutrition and dedicated coat maintenance.',
        author: 'David Miller, Master Groomer'
      },
      tags: ['#DogCoatCare', '#CanineGrooming', '#HealthyCoat', '#Omega3'],
      comments: [
        { name: 'Clara Oswald', date: 'July 26, 2026', text: 'Understanding the difference between clipping and hand-stripping our Schnauzer changed his coat color back to rich pepper-and-salt!' }
      ]
    }
  };

  // Blog aliases
  BLOGS_DATABASE['10-signs-dog-diet'] = BLOGS_DATABASE['dog-nutrition-signs'];
  BLOGS_DATABASE['dog-diet'] = BLOGS_DATABASE['dog-nutrition-signs'];
  BLOGS_DATABASE['feline-stress'] = BLOGS_DATABASE['feline-body-language'];
  BLOGS_DATABASE['cat-body-language'] = BLOGS_DATABASE['feline-body-language'];
  BLOGS_DATABASE['brush-deshed-dogs'] = BLOGS_DATABASE['double-coat-deshedding'];
  BLOGS_DATABASE['dog-grooming'] = BLOGS_DATABASE['double-coat-deshedding'];
  BLOGS_DATABASE['deshedding-guide'] = BLOGS_DATABASE['double-coat-deshedding'];
  BLOGS_DATABASE['desheddingguide'] = BLOGS_DATABASE['double-coat-deshedding'];
  BLOGS_DATABASE['pet-spa'] = BLOGS_DATABASE['pet-spa-hydrotherapy'];
  BLOGS_DATABASE['petspa'] = BLOGS_DATABASE['pet-spa-hydrotherapy'];
  BLOGS_DATABASE['grooming-tips'] = BLOGS_DATABASE['home-grooming-mastery'];
  BLOGS_DATABASE['groomingtips'] = BLOGS_DATABASE['home-grooming-mastery'];
  BLOGS_DATABASE['dog-coat-care'] = BLOGS_DATABASE['canine-coat-care-guide'];
  BLOGS_DATABASE['dogcoatcare'] = BLOGS_DATABASE['canine-coat-care-guide'];
  BLOGS_DATABASE['oral-hygiene-dogs'] = BLOGS_DATABASE['canine-oral-hygiene'];
  BLOGS_DATABASE['dog-dental'] = BLOGS_DATABASE['canine-oral-hygiene'];
  BLOGS_DATABASE['stop-pulling-leash'] = BLOGS_DATABASE['stop-leash-pulling'];
  BLOGS_DATABASE['leash-pulling'] = BLOGS_DATABASE['stop-leash-pulling'];
  BLOGS_DATABASE['allergies'] = BLOGS_DATABASE['seasonal-pet-allergies'];
  BLOGS_DATABASE['puppy-socialization'] = BLOGS_DATABASE['puppy-socialization-window'];
  BLOGS_DATABASE['raw-food'] = BLOGS_DATABASE['raw-vs-kibble-guide'];
  BLOGS_DATABASE['cat-scratching'] = BLOGS_DATABASE['cat-scratching-solutions'];
  BLOGS_DATABASE['flea-tick'] = BLOGS_DATABASE['flea-tick-prevention-spa'];

  // --------------------------------------------------------------------------
  // Blog Listing Page Controller
  // --------------------------------------------------------------------------
  function initBlogListingPage() {
    const gridContainer = document.getElementById('blog-grid-container');
    const featuredCard = document.getElementById('featured-article-card');
    if (!gridContainer && !featuredCard) return;

    const uniqueBlogList = [
      BLOGS_DATABASE['dog-nutrition-signs'],
      BLOGS_DATABASE['pet-spa-hydrotherapy'],
      BLOGS_DATABASE['home-grooming-mastery'],
      BLOGS_DATABASE['canine-coat-care-guide'],
      BLOGS_DATABASE['double-coat-deshedding'],
      BLOGS_DATABASE['feline-body-language'],
      BLOGS_DATABASE['canine-oral-hygiene'],
      BLOGS_DATABASE['stop-leash-pulling'],
      BLOGS_DATABASE['seasonal-pet-allergies'],
      BLOGS_DATABASE['puppy-socialization-window'],
      BLOGS_DATABASE['raw-vs-kibble-guide'],
      BLOGS_DATABASE['cat-scratching-solutions'],
      BLOGS_DATABASE['flea-tick-prevention-spa']
    ];

    const categoryMap = {
      'health': 'Pet Health & Wellness',
      'nutrition': 'Canine Nutrition',
      'behavior': 'Feline Behavior & Care',
      'grooming': 'Grooming & Coat Spa',
      'training': 'Obedience & Training',
      'all': 'All Categories'
    };

    const params = new URLSearchParams(window.location.search);
    let selectedCat = params.get('category') || params.get('cat') || 'all';
    let selectedTag = params.get('tag') || null;
    let searchKeyword = (params.get('search') || params.get('q') || '').trim().toLowerCase();

    function renderBlogView(cat, tag, search) {
      let filtered = [...uniqueBlogList];

      if (cat && cat !== 'all') {
        filtered = filtered.filter(item => item.category === cat || item.id === cat || (item.categoryName && item.categoryName.toLowerCase().includes(cat.toLowerCase())));
      }

      if (tag) {
        filtered = filtered.filter(item => item.tags && item.tags.some(t => t.toLowerCase().includes(tag.toLowerCase())));
      }

      if (search) {
        const cleanSearch = search.trim().toLowerCase();
        filtered = filtered.filter(item => {
          if (cleanSearch === 'cat' || cleanSearch === 'cats' || cleanSearch === 'feline') {
            return item.category === 'behavior' ||
              /\b(cat|cats|feline)\b/i.test(item.title) ||
              /\b(cat|cats|feline)\b/i.test(item.excerpt) ||
              (item.tags && item.tags.some(t => /\bcat/i.test(t.replace('#', ''))));
          }
          if (cleanSearch === 'dog' || cleanSearch === 'dogs' || cleanSearch === 'canine' || cleanSearch === 'puppy') {
            return item.category !== 'behavior' && (
              /\b(dog|dogs|canine|puppy)\b/i.test(item.title) ||
              /\b(dog|dogs|canine|puppy)\b/i.test(item.excerpt) ||
              (item.tags && item.tags.some(t => /\b(dog|puppy|canine)/i.test(t.replace('#', ''))))
            );
          }
          const wordRegex = new RegExp(`\\b${cleanSearch}\\b`, 'i');
          const isShort = cleanSearch.length <= 4;
          if (isShort) {
            return wordRegex.test(item.title) ||
              wordRegex.test(item.excerpt) ||
              (item.tags && item.tags.some(t => wordRegex.test(t.replace('#', '')))) ||
              (item.category && item.category.toLowerCase() === cleanSearch) ||
              wordRegex.test(item.author);
          }
          return item.title.toLowerCase().includes(cleanSearch) ||
            item.excerpt.toLowerCase().includes(cleanSearch) ||
            (item.tags && item.tags.some(t => t.toLowerCase().includes(cleanSearch))) ||
            (item.category && item.category.toLowerCase().includes(cleanSearch)) ||
            item.author.toLowerCase().includes(cleanSearch);
        });
      }

      // Update Filter Banner
      const filterBar = document.getElementById('blog-filter-bar');
      const filterText = document.getElementById('blog-filter-text');
      if (filterBar && filterText) {
        if ((cat && cat !== 'all') || tag || search) {
          filterBar.classList.remove('d-none');
          if (cat && cat !== 'all') {
            filterText.innerHTML = `Showing category: <strong>${categoryMap[cat] || cat}</strong> (${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'})`;
          } else if (tag) {
            filterText.innerHTML = `Showing articles tagged: <strong>#${tag.replace('#', '')}</strong> (${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'})`;
          } else if (search) {
            filterText.innerHTML = `Search results for: <strong>"${search}"</strong> (${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'})`;
          }
        } else {
          filterBar.classList.add('d-none');
        }
      }

      // Highlight active category in sidebar
      document.querySelectorAll('#blog-category-list .blog-cat-link').forEach(link => {
        const itemCat = link.getAttribute('data-blog-category');
        if (itemCat === cat) {
          link.classList.add('text-primary', 'fw-bold');
          link.classList.remove('text-dark');
        } else {
          link.classList.remove('text-primary', 'fw-bold');
          link.classList.add('text-dark');
        }
      });

      // Render Featured Article Card
      if (featuredCard) {
        if (filtered.length > 0) {
          featuredCard.style.display = '';
          const feat = filtered[0];
          const bfImg = document.getElementById('bf-img');
          const bfBadge = document.getElementById('bf-badge');
          const bfDate = document.getElementById('bf-date');
          const bfAuthor = document.getElementById('bf-author');
          const bfComments = document.getElementById('bf-comments');
          const bfTitle = document.getElementById('bf-title');
          const bfExcerpt = document.getElementById('bf-excerpt');
          const bfLink = document.getElementById('bf-link');

          if (bfImg) { bfImg.src = feat.image; bfImg.alt = feat.title; }
          if (bfBadge) bfBadge.textContent = feat.badge;
          if (bfDate) bfDate.innerHTML = `<i class="bi bi-calendar-event me-1"></i> ${feat.date}`;
          if (bfAuthor) bfAuthor.innerHTML = `<i class="bi bi-person-fill me-1"></i> ${feat.author}`;
          if (bfComments) bfComments.innerHTML = `<i class="bi bi-chat-dots me-1"></i> ${feat.commentsCount} Comments`;
          if (bfTitle) {
            bfTitle.innerHTML = `<a href="blog-details.html?id=${feat.id}" class="text-dark">${feat.title}</a>`;
          }
          if (bfExcerpt) bfExcerpt.textContent = feat.excerpt;
          if (bfLink) bfLink.setAttribute('href', `blog-details.html?id=${feat.id}`);
        } else {
          featuredCard.style.display = 'none';
        }
      }

      // Render Blog Grid
      if (gridContainer) {
        if (filtered.length === 0) {
          gridContainer.innerHTML = `
            <div class="col-12 text-center py-5">
              <div class="card border-0 bg-gray-100 rounded-4 p-5">
                <i class="bi bi-journal-x text-muted display-4 mb-3"></i>
                <h4 class="fw-bold">No Articles Found</h4>
                <p class="text-muted mb-4">No published articles matched your selected criteria.</p>
                <div>
                  <button type="button" class="btn btn-primary rounded-pill px-4" id="btn-reset-empty-search">
                    <i class="bi bi-arrow-clockwise me-1"></i> View All Articles
                  </button>
                </div>
              </div>
            </div>
          `;
          const resetEmptyBtn = document.getElementById('btn-reset-empty-search');
          if (resetEmptyBtn) {
            resetEmptyBtn.addEventListener('click', () => {
              history.pushState({}, '', 'blog.html');
              renderBlogView('all', null, '');
            });
          }
        } else {
          // If we have a featured card, grid gets items from index 1. If only 1 item, grid shows message or remaining items
          const gridItems = filtered.length > 1 ? filtered.slice(1) : [];
          if (gridItems.length === 0 && filtered.length === 1) {
            gridContainer.innerHTML = `
              <div class="col-12 text-center py-4">
                <div class="card border-0 bg-gray-100 rounded-4 p-4">
                  <p class="text-muted mb-0">Showing the main featured article above for this category.</p>
                </div>
              </div>
            `;
          } else {
            gridContainer.innerHTML = gridItems.map(post => `
              <div class="col-md-6 col-12">
                <div class="blog-card h-100 d-flex flex-column bg-white rounded-4 shadow-sm border overflow-hidden">
                  <div class="blog-thumb-wrap position-relative overflow-hidden">
                    <a href="blog-details.html?id=${post.id}">
                      <img src="${post.image}" alt="${post.title}" class="w-100 blog-thumb-img" loading="lazy">
                    </a>
                    <span class="blog-badge position-absolute top-0 start-0 m-3 px-3 py-1 badge bg-primary">${post.badge}</span>
                  </div>
                  <div class="blog-card-body p-4 d-flex flex-column flex-grow-1">
                    <div class="blog-meta d-flex align-items-center gap-3 text-muted small mb-2">
                      <span><i class="bi bi-calendar3 me-1"></i> ${post.date}</span>
                      <span><i class="bi bi-clock me-1"></i> ${post.readTime}</span>
                    </div>
                    <h3 class="blog-title h5 fw-bold mb-2">
                      <a href="blog-details.html?id=${post.id}" class="text-dark text-decoration-none">${post.title}</a>
                    </h3>
                    <p class="blog-excerpt text-muted small flex-grow-1 mb-3">${post.excerpt}</p>
                    <div>
                      <a href="blog-details.html?id=${post.id}" class="fw-bold text-primary text-decoration-none">
                        Read More <i class="bi bi-arrow-right ms-1"></i>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            `).join('');
          }
        }
      }
    }

    // Attach Category click listeners
    document.querySelectorAll('[data-blog-category]').forEach(el => {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        const cat = this.getAttribute('data-blog-category');
        history.pushState({}, '', cat === 'all' ? 'blog.html' : `blog.html?category=${cat}`);
        renderBlogView(cat, null, '');
      });
    });

    // Attach Tag click listeners
    document.querySelectorAll('[data-blog-tag]').forEach(el => {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        const tag = this.getAttribute('data-blog-tag');
        history.pushState({}, '', `blog.html?tag=${encodeURIComponent(tag)}`);
        renderBlogView('all', tag, '');
      });
    });

    // Clear filter button
    const clearBtn = document.getElementById('btn-clear-blog-filter');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        history.pushState({}, '', 'blog.html');
        renderBlogView('all', null, '');
      });
    }

    // Search form submit
    const searchForm = document.getElementById('blog-search-form');
    const searchInput = document.getElementById('blog-search-input');
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
        history.pushState({}, '', q ? `blog.html?search=${encodeURIComponent(q)}` : 'blog.html');
        renderBlogView('all', null, q);
      });
    }

    // Initial render
    renderBlogView(selectedCat, selectedTag, searchKeyword);
  }

  // --------------------------------------------------------------------------
  // Blog Detail Page Controller
  // --------------------------------------------------------------------------
  function initBlogDetailPage() {
    const contentBox = document.getElementById('bd-content');
    if (!contentBox) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || params.get('post') || params.get('article') || 'dog-nutrition-signs';
    const post = BLOGS_DATABASE[id] || BLOGS_DATABASE['dog-nutrition-signs'];

    // Update document title
    document.title = `${post.title} - Paw Haven Blog`;

    // Update breadcrumb
    const bc = document.getElementById('bd-breadcrumb-active');
    if (bc) bc.textContent = post.title;

    // Update badge
    const badge = document.getElementById('bd-badge');
    if (badge) badge.textContent = post.badge;

    // Update title
    const title = document.getElementById('bd-title');
    if (title) title.textContent = post.title;

    // Update author
    const authName = document.getElementById('bd-author-name');
    if (authName) authName.textContent = post.author;

    const authImg = document.getElementById('bd-author-img');
    if (authImg) { authImg.src = post.authorImg; authImg.alt = post.author; }

    // Update date and read time
    const dt = document.getElementById('bd-date');
    if (dt) dt.innerHTML = `<i class="bi bi-calendar3 me-1"></i> ${post.date}`;

    const rt = document.getElementById('bd-read-time');
    if (rt) rt.innerHTML = `<i class="bi bi-clock me-1"></i> ${post.readTime}`;

    // Update featured image
    const img = document.getElementById('bd-image');
    if (img) { img.src = post.image; img.alt = post.title; }

    // Build article body
    let contentHtml = `<p class="lead text-dark" id="bd-lead">${post.lead}</p>`;
    if (post.sections && post.sections.length > 0) {
      post.sections.forEach((sec, idx) => {
        contentHtml += `<h2 class="h3 fw-bold text-dark mt-4 mb-3">${sec.title}</h2>`;
        contentHtml += `<p>${sec.content}</p>`;
        if (sec.list && sec.list.length > 0) {
          contentHtml += `<ul class="text-dark">`;
          sec.list.forEach(item => {
            contentHtml += `<li>${item}</li>`;
          });
          contentHtml += `</ul>`;
        }
        if (idx === 1 && post.quote) {
          contentHtml += `
            <div class="p-4 my-4 bg-primary-light rounded-4 border-start border-4 border-primary">
              <p class="fst-italic text-dark mb-2 fw-semibold">"${post.quote.text}"</p>
              <small class="text-primary fw-bold">— ${post.quote.author}</small>
            </div>
          `;
        }
      });
    }
    contentBox.innerHTML = contentHtml;

    // Update tags
    const tagsBox = document.getElementById('bd-tags');
    if (tagsBox && post.tags) {
      tagsBox.innerHTML = post.tags.map(t => {
        const cleanTag = t.replace('#', '');
        return `<a href="blog.html?tag=${encodeURIComponent(cleanTag)}" class="badge bg-gray-100 text-dark p-2 text-decoration-none">${t}</a>`;
      }).join('');
    }

    // Update author bio
    const bioImg = document.getElementById('bd-author-bio-img');
    if (bioImg) { bioImg.src = post.authorImg; bioImg.alt = post.author; }

    const bioName = document.getElementById('bd-author-bio-name');
    if (bioName) bioName.textContent = post.author;

    const bioDesc = document.getElementById('bd-author-bio-desc');
    if (bioDesc) bioDesc.textContent = post.authorBio;

    // Update comments
    const commentsCount = document.getElementById('bd-comments-count');
    if (commentsCount) commentsCount.textContent = post.comments ? post.comments.length : 0;

    const commentsList = document.getElementById('bd-comments-list');
    if (commentsList && post.comments) {
      commentsList.innerHTML = post.comments.map(c => `
        <div class="border-bottom pb-3 mb-3">
          <div class="d-flex justify-content-between mb-1">
            <span class="fw-bold text-dark">${c.name}</span>
            <small class="text-muted">${c.date}</small>
          </div>
          <p class="text-muted small mb-0">"${c.text}"</p>
        </div>
      `).join('');
    }

    // Comment form submission
    const commentForm = document.getElementById('bd-comment-form');
    if (commentForm) {
      commentForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const nameInput = document.getElementById('comment-author-name');
        const emailInput = document.getElementById('comment-author-email');
        const textInput = document.getElementById('comment-author-text');
        if (nameInput && nameInput.value.trim() && textInput && textInput.value.trim()) {
          const newComment = {
            name: nameInput.value.trim(),
            date: 'Just now',
            text: textInput.value.trim()
          };
          if (!post.comments) post.comments = [];
          post.comments.push(newComment);

          const commentHtml = `
            <div class="border-bottom pb-3 mb-3 bg-light-subtle p-3 rounded-3">
              <div class="d-flex justify-content-between mb-1">
                <span class="fw-bold text-dark">${newComment.name} <span class="badge bg-success-subtle text-success small ms-2">New</span></span>
                <small class="text-muted">${newComment.date}</small>
              </div>
              <p class="text-muted small mb-0">"${newComment.text}"</p>
            </div>
          `;
          if (commentsList) commentsList.insertAdjacentHTML('beforeend', commentHtml);
          if (commentsCount) commentsCount.textContent = post.comments.length;
          nameInput.value = '';
          if (emailInput) emailInput.value = '';
          textInput.value = '';
          showToast('Thank you! Your comment has been posted.', 'success');
        } else {
          showToast('Please fill in your name and comment.', 'warning');
        }
      });
    }

    // Update recent posts in sidebar
    const recentBox = document.getElementById('bd-recent-posts');
    if (recentBox) {
      const distinctPosts = [
        BLOGS_DATABASE['dog-nutrition-signs'],
        BLOGS_DATABASE['feline-body-language'],
        BLOGS_DATABASE['double-coat-deshedding'],
        BLOGS_DATABASE['canine-oral-hygiene'],
        BLOGS_DATABASE['stop-leash-pulling'],
        BLOGS_DATABASE['seasonal-pet-allergies']
      ].filter(p => p && p.id !== post.id);

      const recentItems = distinctPosts.slice(0, 3);
      recentBox.innerHTML = recentItems.map(p => `
        <div class="d-flex gap-3 align-items-center">
          <a href="blog-details.html?id=${p.id}" class="flex-shrink-0">
            <img src="${p.image}" alt="${p.title}" class="rounded-3" style="width: 65px; height: 65px; object-fit: cover;">
          </a>
          <div>
            <h6 class="mb-1"><a href="blog-details.html?id=${p.id}" class="text-dark text-decoration-none">${p.title}</a></h6>
            <small class="text-muted">${p.date}</small>
          </div>
        </div>
      `).join('');
    }
  }

  // --------------------------------------------------------------------------
  // Appointment Details & Confirmation Modal
  // --------------------------------------------------------------------------
  function showAppointmentConfirmationModal(details) {
    let modalEl = document.getElementById('appointmentConfirmationModal');
    if (!modalEl) {
      const modalHtml = `
        <div class="modal fade" id="appointmentConfirmationModal" tabindex="-1" aria-labelledby="appointmentConfirmationModalLabel" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content border-0 shadow-xl rounded-4 overflow-hidden">
              <div class="modal-header border-bottom bg-gray-100 py-3 px-4">
                <div class="d-flex align-items-center gap-2">
                  <div class="rounded-circle bg-success text-white d-flex align-items-center justify-content-center" style="width: 32px; height: 32px; font-size: 1.1rem;">
                    <i class="bi bi-check-lg"></i>
                  </div>
                  <h5 class="modal-title fw-bold text-dark mb-0" id="appointmentConfirmationModalLabel">Appointment Booking Confirmed</h5>
                </div>
                <button type="button" class="btn-close shadow-none" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body p-4 p-md-5">
                <!-- Top Banner -->
                <div class="text-center p-4 mb-4 rounded-4 bg-secondary-light border border-secondary border-opacity-25">
                  <div class="rounded-circle bg-secondary text-white d-inline-flex align-items-center justify-content-center mb-3 shadow-sm" style="width: 58px; height: 58px; font-size: 1.8rem;">
                    <i class="bi bi-calendar2-check-fill"></i>
                  </div>
                  <h3 class="fw-extrabold text-heading mb-1">Your Pet Consultation is Booked!</h3>
                  <p class="text-muted mb-3">We have reserved your slot and sent an SMS confirmation to your contact number.</p>
                  <div class="d-inline-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill border shadow-xs">
                    <span class="text-muted small">Booking Reference:</span>
                    <strong class="text-primary font-monospace" id="acm-ref">PAW-APT-89240</strong>
                    <span class="badge bg-success rounded-pill ms-1">Confirmed</span>
                  </div>
                </div>

                <!-- Booking Details Grid -->
                <div class="row g-3 mb-4">
                  <div class="col-md-6">
                    <div class="p-3 rounded-3 bg-gray-100 border h-100">
                      <span class="text-muted small text-uppercase fw-semibold d-block mb-1"><i class="bi bi-person-fill text-primary me-1"></i> Pet Parent</span>
                      <h6 class="fw-bold text-dark mb-1" id="acm-name">John Doe</h6>
                      <div class="text-muted small" id="acm-phone">+1 (555) 000-0000</div>
                    </div>
                  </div>

                  <div class="col-md-6">
                    <div class="p-3 rounded-3 bg-gray-100 border h-100">
                      <span class="text-muted small text-uppercase fw-semibold d-block mb-1"><i class="bi bi-heart-pulse-fill text-danger me-1"></i> Pet Details</span>
                      <h6 class="fw-bold text-dark mb-1" id="acm-pet">Dog (Max)</h6>
                      <div class="text-muted small"><span class="badge bg-success-light text-success">VIP Pet Profile Active</span></div>
                    </div>
                  </div>

                  <div class="col-md-6">
                    <div class="p-3 rounded-3 bg-gray-100 border h-100">
                      <span class="text-muted small text-uppercase fw-semibold d-block mb-1"><i class="bi bi-scissors text-secondary me-1"></i> Selected Service</span>
                      <h6 class="fw-bold text-dark mb-1" id="acm-service">Luxury Grooming &amp; Spa</h6>
                      <div class="text-muted small" id="acm-package">Comprehensive Care &amp; Health Triage</div>
                    </div>
                  </div>

                  <div class="col-md-6">
                    <div class="p-3 rounded-3 bg-gray-100 border h-100">
                      <span class="text-muted small text-uppercase fw-semibold d-block mb-1"><i class="bi bi-clock-history text-warning me-1"></i> Date &amp; Time Slot</span>
                      <h6 class="fw-bold text-dark mb-1" id="acm-date">Tomorrow</h6>
                      <div class="text-muted small" id="acm-time">Morning (9:00 AM - 12:00 PM)</div>
                    </div>
                  </div>

                  <div class="col-12">
                    <div class="p-3 rounded-3 bg-gray-100 border">
                      <span class="text-muted small text-uppercase fw-semibold d-block mb-1"><i class="bi bi-geo-alt-fill text-primary me-1"></i> Clinic Venue &amp; Specialist</span>
                      <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
                        <div>
                          <div class="fw-bold text-dark">Paw Haven Veterinary &amp; Spa Center (Main Clinic)</div>
                          <small class="text-muted">124 Pet Care Boulevard, Suite 400 • Free On-site Parking</small>
                        </div>
                        <span class="badge bg-secondary-light text-secondary px-3 py-2 rounded-pill">Assigned: Dr. Emily Watson (DVM)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Pre-Visit Instructions -->
                <div class="alert alert-info border-0 rounded-3 mb-0 d-flex align-items-start gap-2">
                  <i class="bi bi-info-circle-fill text-info fs-5 mt-1"></i>
                  <div class="small">
                    <strong>Pre-Visit Instructions:</strong> Please arrive 5 minutes before your scheduled slot. Bring along previous vaccination records if this is your first visit. Free cancellation or rescheduling available anytime.
                  </div>
                </div>
              </div>
              <div class="modal-footer bg-gray-100 py-3 px-4 border-top d-flex justify-content-between">
                <button type="button" class="btn btn-outline-secondary btn-sm rounded-pill" onclick="window.print()">
                  <i class="bi bi-printer me-1"></i> Print / Save Slip
                </button>
                <div class="d-flex gap-2">
                  <button type="button" class="btn btn-secondary btn-sm rounded-pill px-4" data-bs-dismiss="modal">
                    <i class="bi bi-check2 me-1"></i> Done
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
      modalEl = document.getElementById('appointmentConfirmationModal');
    }

    const ref = details.ref || ('PAW-APT-' + Math.floor(10000 + Math.random() * 90000));
    const refEl = document.getElementById('acm-ref');
    const nameEl = document.getElementById('acm-name');
    const phoneEl = document.getElementById('acm-phone');
    const petEl = document.getElementById('acm-pet');
    const serviceEl = document.getElementById('acm-service');
    const packageEl = document.getElementById('acm-package');
    const dateEl = document.getElementById('acm-date');
    const timeEl = document.getElementById('acm-time');

    if (refEl) refEl.textContent = ref;
    if (nameEl) nameEl.textContent = details.name || 'Pet Parent';
    if (phoneEl) phoneEl.textContent = details.phone || '+1 (555) 000-0000';
    if (petEl) petEl.textContent = details.pet || 'Pet';
    if (serviceEl) serviceEl.textContent = details.service || 'Veterinary Medical Exam';
    if (packageEl) packageEl.textContent = details.package || 'Comprehensive Care & Health Triage';
    if (dateEl) dateEl.textContent = details.date || 'Tomorrow';
    if (timeEl) timeEl.textContent = details.time || 'Morning (9:00 AM - 12:00 PM)';

    if (window.bootstrap && window.bootstrap.Modal) {
      const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      modal.show();
    }
  }

  // --------------------------------------------------------------------------
  // Initialize Appointment Booking Systems (Hero form, quick actions)
  // --------------------------------------------------------------------------
  function initAppointmentBooking() {
    const heroForm = document.getElementById('hero-appointment-form');
    const heroBookBtn = document.getElementById('btn-hero-book-appointment');
    const apptDate = document.getElementById('appt-date');

    // Default minimum date to today and default value to tomorrow
    if (apptDate) {
      const today = new Date();
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const toDateStr = d => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      };

      apptDate.min = toDateStr(today);
      if (!apptDate.value) {
        apptDate.value = toDateStr(tomorrow);
      }
    }

    // Hero "Book an Appointment" button click
    if (heroBookBtn) {
      heroBookBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const apptSection = document.getElementById('appointment-section');
        if (apptSection) {
          apptSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const card = apptSection.querySelector('.card') || apptSection;
          card.classList.add('highlight-pulse');
          setTimeout(() => card.classList.remove('highlight-pulse'), 1000);

          const nameInput = document.getElementById('appt-name');
          if (nameInput) {
            nameInput.focus();
          }
        }
      });
    }

    // Handle Hero Appointment Form Submission
    if (heroForm) {
      heroForm.addEventListener('submit', function (e) {
        e.preventDefault();
        e.stopPropagation();

        const nameInput = document.getElementById('appt-name');
        const phoneInput = document.getElementById('appt-phone');
        const petInput = document.getElementById('appt-pet');
        const serviceSelect = document.getElementById('appt-service');
        const dateInput = document.getElementById('appt-date');
        const timeSelect = document.getElementById('appt-time');

        if (!heroForm.checkValidity()) {
          heroForm.classList.add('was-validated');
          showToast('Please fill in all required appointment fields.', 'warning');
          return;
        }

        const name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Valued Pet Parent';
        const phone = phoneInput && phoneInput.value.trim() ? phoneInput.value.trim() : '+1 (555) 000-0000';
        const pet = petInput && petInput.value.trim() ? petInput.value.trim() : 'Dog / Cat';
        let service = 'Veterinary Medical Exam';
        if (serviceSelect && serviceSelect.selectedIndex >= 0) {
          service = serviceSelect.options[serviceSelect.selectedIndex].text;
        }
        const dateVal = dateInput && dateInput.value ? dateInput.value : 'Tomorrow';
        let time = 'Morning (9:00 AM - 12:00 PM)';
        if (timeSelect && timeSelect.selectedIndex >= 0) {
          time = timeSelect.options[timeSelect.selectedIndex].text;
        }

        let formattedDate = dateVal;
        try {
          if (dateVal.includes('-')) {
            const parts = dateVal.split('-');
            const dObj = new Date(parts[0], parts[1] - 1, parts[2]);
            formattedDate = dObj.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
          }
        } catch (err) {}

        const details = {
          name,
          phone,
          pet,
          service,
          package: 'Consultation & Triage',
          date: formattedDate,
          time,
          ref: 'PAW-APT-' + Math.floor(10000 + Math.random() * 90000)
        };

        // Show rich details modal
        showAppointmentConfirmationModal(details);
        showToast(`Success! Your appointment for <strong>${service}</strong> on <strong>${formattedDate}</strong> is confirmed.`, 'success');

        // Reset form and re-initialize default date
        heroForm.reset();
        heroForm.classList.remove('was-validated');
        if (apptDate) {
          const tom = new Date();
          tom.setDate(tom.getDate() + 1);
          const y = tom.getFullYear();
          const m = String(tom.getMonth() + 1).padStart(2, '0');
          const day = String(tom.getDate()).padStart(2, '0');
          apptDate.value = `${y}-${m}-${day}`;
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // DOM Initialization
  // --------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', function () {
    updateCartUI();
    updateWishlistUI();
    initQuickView();
    initProductGallery();
    initProductDetailPage();
    initServiceDetailPage();
    initBlogListingPage();
    initBlogDetailPage();
    initAppointmentBooking();
    initCounters();
    initCountdown();
    initScrollBehaviors();
    initShopFilters();

    // Newsletter Form Submission Binding
    document.addEventListener('submit', function (e) {
      const newsletterForm = e.target.closest('.newsletter-form');
      if (newsletterForm) {
        e.preventDefault();
        const emailInput = newsletterForm.querySelector('input[type="email"]');
        if (emailInput && emailInput.value.trim() && emailInput.checkValidity()) {
          const emailVal = emailInput.value.trim();
          showToast(`Thank you! <strong>${emailVal}</strong> has been subscribed to the Paw Haven newsletter.`, 'success');
          emailInput.value = '';
          newsletterForm.classList.remove('was-validated');
        } else {
          newsletterForm.classList.add('was-validated');
          showToast('Please enter a valid email address.', 'warning');
        }
      }
    });

    // Global Add to Cart click binding
    document.addEventListener('click', function (e) {
      const addBtn = e.target.closest('[data-add-to-cart]');
      if (addBtn) {
        e.preventDefault();
        const id = addBtn.getAttribute('data-id');
        const name = addBtn.getAttribute('data-name');
        const price = parseFloat(addBtn.getAttribute('data-price') || '0');
        const image = addBtn.getAttribute('data-image');
        addToCart({ id, name, price, image, qty: 1 });
      }

      const wishBtn = e.target.closest('[data-wishlist-toggle]');
      if (wishBtn) {
        e.preventDefault();
        const id = wishBtn.getAttribute('data-id');
        const name = wishBtn.getAttribute('data-name');
        toggleWishlist(id, name);
      }
    });
  });

  // Global window export
  window.PawHaven = {
    showToast,
    addToCart,
    removeFromCart,
    updateQty,
    toggleWishlist,
    getCart,
    getWishlist,
    showAppointmentConfirmationModal,
    renderProductDetails
  };
})();
