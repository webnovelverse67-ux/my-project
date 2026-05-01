const API_URL = 'http://localhost:3000/api';

// Check auth
const user = JSON.parse(localStorage.getItem('user'));
if (!user) {
  window.location.href = 'index.html';
}

document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('user');
  window.location.href = 'index.html';
});

let allFoods = [];

// Fetch foods from API
async function fetchFoods() {
  try {
    const res = await fetch(`${API_URL}/foods`);
    allFoods = await res.json();
    renderFoods(allFoods);
  } catch (error) {
    console.error('Error fetching foods:', error);
  }
}

// Render foods to the grid
function renderFoods(foods) {
  const grid = document.getElementById('foods-grid');
  grid.innerHTML = '';

  if (foods.length === 0) {
    grid.innerHTML = '<p>No foods found.</p>';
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

// Search Logic
const searchInput = document.getElementById('search-input');
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredFoods = allFoods.filter(food =>
      food.name.toLowerCase().includes(searchTerm) ||
      food.description.toLowerCase().includes(searchTerm)
    );
    renderFoods(filteredFoods);
  });
}

// Shopping Cart Logic
let cart = [];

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

    // Open sidebar automatically to show item added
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

// Dice Logic
const diceBtn = document.getElementById('dice-btn');
if (diceBtn) {
  diceBtn.addEventListener('click', async () => {
    try {
      const res = await fetch(`${API_URL}/restaurants`);
      const restaurants = await res.json();
      if (restaurants.length > 0) {
        const randomIndex = Math.floor(Math.random() * restaurants.length);
        const randomRestaurant = restaurants[randomIndex];
        window.location.href = `restaurant.html?id=${randomRestaurant.id}`;
      }
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    }
  });
}

// Initialize
fetchFoods();
