const API_URL = 'http://localhost:3000/api';

// Get ID from URL
const urlParams = new URLSearchParams(window.location.search);
const restaurantId = urlParams.get('id');

if (!restaurantId) {
  window.location.href = 'dashboard.html';
}

let allFoods = []; // Menu for this restaurant
let cart = []; // Note: Cart here is separate from dashboard in this simple implementation, ideally it's in localStorage

// Setup cart UI logic
const cartBtn = document.getElementById('cart-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartSidebar = document.getElementById('cart-sidebar');

if (cartBtn) {
  cartBtn.addEventListener('click', () => {
    cartSidebar.classList.add('open');
  });
}

if (closeCartBtn) {
  closeCartBtn.addEventListener('click', () => {
    cartSidebar.classList.remove('open');
  });
}

function addToCart(foodId) {
  const food = allFoods.find(f => f.id === foodId);
  if (food) {
    const existingItem = cart.find(item => item.id === foodId);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...food, quantity: 1 });
    }
    updateCartUI();
    cartSidebar.classList.add('open');
  }
}

function removeFromCart(foodId) {
  cart = cart.filter(item => item.id !== foodId);
  updateCartUI();
}

function updateCartUI() {
  const cartItemsContainer = document.getElementById('cart-items');
  const cartCount = document.getElementById('cart-count');
  const cartTotalPrice = document.getElementById('cart-total-price');

  cartItemsContainer.innerHTML = '';

  let totalCount = 0;
  let totalPrice = 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
  } else {
    cart.forEach(item => {
      totalCount += item.quantity;
      totalPrice += item.price * item.quantity;

      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';
      itemEl.innerHTML = `
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <span class="cart-item-price">$${item.price.toFixed(2)} x ${item.quantity}</span>
        </div>
        <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
      `;
      cartItemsContainer.appendChild(itemEl);
    });
  }

  cartCount.textContent = totalCount;
  cartTotalPrice.textContent = `$${totalPrice.toFixed(2)}`;
}

// Fetch and render restaurant
async function fetchRestaurant() {
  try {
    const res = await fetch(`${API_URL}/restaurants/${restaurantId}`);
    if (!res.ok) {
      window.location.href = 'dashboard.html';
      return;
    }
    const restaurant = await res.json();

    document.getElementById('restaurant-name').textContent = restaurant.name;
    document.getElementById('restaurant-desc').textContent = restaurant.description;
    document.getElementById('restaurant-rating').textContent = restaurant.rating;

    allFoods = restaurant.foods || [];
    renderFoods(allFoods);

  } catch (error) {
    console.error('Error fetching restaurant:', error);
  }
}

function renderFoods(foods) {
  const grid = document.getElementById('foods-grid');
  grid.innerHTML = '';

  if (foods.length === 0) {
    grid.innerHTML = '<p>No menu items available.</p>';
    return;
  }

  foods.forEach(food => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${food.image}" alt="${food.name}">
      <div class="card-content">
        <div class="card-title">${food.name}</div>
        <div class="card-desc">${food.description}</div>
        <div class="card-footer">
          <span class="price">$${food.price.toFixed(2)}</span>
          <button class="add-btn" onclick="addToCart(${food.id})">Add</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

fetchRestaurant();
