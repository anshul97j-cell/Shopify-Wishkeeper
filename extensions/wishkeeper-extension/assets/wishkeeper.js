// WishKeeper - Wishlist Logic
// Handles both guest (IP-based) and logged-in customers

const WishKeeper = {
  // ─── Config ───────────────────────────────────────
  apiBase: "https://charleston-telling-investigator-episode.trycloudflare.com/apps/wishkeeper",
  shop: window.Shopify?.shop || "",
  customerWishlist: [],

  // ─── Initialize ───────────────────────────────────
  async init() {
    await this.loadCustomerWishlist();
    this.bindButtons();
    this.updateAllButtons();
    this.handleMergeOnLogin();
  },

  async loadCustomerWishlist() {
    const buttons = document.querySelectorAll(".wk-btn");
    if (buttons.length === 0) return;

    const customerId = buttons[0].dataset.customerId || null;
    if (!customerId) return;

    const res = await fetch(
      `${this.apiBase}/list?customerId=${customerId}&shop=${this.shop}`
    );
    const data = await res.json();
    this.customerWishlist = data.items || [];
  },

  // ─── Get Guest Wishlist from LocalStorage ─────────
  getGuestWishlist() {
    return JSON.parse(localStorage.getItem("wishkeeper_guest") || "[]");
  },

  // ─── Save Guest Wishlist to LocalStorage ──────────
  saveGuestWishlist(items) {
    localStorage.setItem("wishkeeper_guest", JSON.stringify(items));
  },

  // ─── Check if product is in wishlist ──────────────
  isInWishlist(productId) {
    const buttons = document.querySelectorAll(".wk-btn");
    const customerId = buttons[0]?.dataset.customerId || null;

    if (customerId) {
      return this.customerWishlist.some((item) => item.productId === productId);
    }
    return this.getGuestWishlist().some((item) => item.productId === productId);
  },

  // ─── Add to Wishlist ──────────────────────────────
  async addToWishlist(button) {
    const productId = button.dataset.productId;
    const productTitle = button.dataset.productTitle;
    const productImage = button.dataset.productImage;
    const productPrice = button.dataset.productPrice;
    const productHandle = button.dataset.productHandle;
    const customerId = button.dataset.customerId || null;

    // If logged in → call API
    if (customerId) {
      await fetch(`${this.apiBase}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          productId,
          productTitle,
          productImage,
          productPrice,
          productHandle,
          shop: this.shop,
        }),
      });
      this.customerWishlist.push({ productId });
    } else {
      // Guest → LocalStorage + DB
      const items = this.getGuestWishlist();
      if (!items.some((i) => i.productId === productId)) {
        items.push({
          productId,
          productTitle,
          productImage,
          productPrice,
          productHandle,
        });
        this.saveGuestWishlist(items);
      }

      await fetch(`${this.apiBase}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          productTitle,
          productImage,
          productPrice,
          productHandle,
          shop: this.shop,
        }),
      });
    }

    this.setButtonState(button, true);
  },

  // ─── Remove from Wishlist ─────────────────────────
  async removeFromWishlist(button) {
    const productId = button.dataset.productId;
    const customerId = button.dataset.customerId || null;

    if (customerId) {
      await fetch(`${this.apiBase}/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          productId,
          shop: this.shop,
        }),
      });
      this.customerWishlist = this.customerWishlist.filter(i => i.productId !== productId);
    } else {
      const items = this.getGuestWishlist().filter(
        (i) => i.productId !== productId
      );
      this.saveGuestWishlist(items);

      await fetch(`${this.apiBase}/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          shop: this.shop,
        }),
      });
    }

    this.setButtonState(button, false);
  },

  // ─── Toggle Wishlist ──────────────────────────────
  async toggle(button) {
    const productId = button.dataset.productId;
    const inWishlist = this.isInWishlist(productId);

    if (inWishlist) {
      await this.removeFromWishlist(button);
    } else {
      await this.addToWishlist(button);
    }
  },

  // ─── Update button UI state ───────────────────────
  setButtonState(button, isWished) {
    const icon = button.querySelector(".wk-icon");
    const label = button.querySelector(".wk-label");
    if (isWished) {
      button.classList.add("wk-active");
      if (icon) icon.textContent = "♥";
      if (label) label.textContent = "Wishlisted";
      button.title = "Remove from Wishlist";
    } else {
      button.classList.remove("wk-active");
      if (icon) icon.textContent = "♡";
      if (label) label.textContent = "Add to Wishlist";
      button.title = "Add to Wishlist";
    }
  },

  // ─── Update all buttons on page load ─────────────
  updateAllButtons() {
    const buttons = document.querySelectorAll(".wk-btn");
    buttons.forEach((button) => {
      const productId = button.dataset.productId;
      const inWishlist = this.isInWishlist(productId);
      this.setButtonState(button, inWishlist);
    });
  },

  // ─── Merge guest wishlist on login ────────────────
  async handleMergeOnLogin() {
    const buttons = document.querySelectorAll(".wk-btn");
    if (buttons.length === 0) return;

    const customerId = buttons[0].dataset.customerId || null;
    if (!customerId) return;

    const guestItems = this.getGuestWishlist();
    if (guestItems.length === 0) return;

    await fetch(`${this.apiBase}/merge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId,
        shop: this.shop,
        guestItems, // ← send items directly
      }),
    });

    localStorage.removeItem("wishkeeper_guest");
  },

  // ─── Bind click events ────────────────────────────
  bindButtons() {
    document.addEventListener("click", (e) => {
      const button = e.target.closest(".wk-btn");
      if (button) {
        e.preventDefault();
        this.toggle(button);
      }
    });
  },
};

// ─── Run on DOM ready ─────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  WishKeeper.init();
});