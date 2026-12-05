const DD_API = {
    SESSION_KEY: "dd_session",
    CURRENT_USER_KEY: "dd_current_user_v1",
    CART_KEY: "dd_cart",

    formatPhp(amount) {
        const num = Number(amount || 0);
        return "₱" + num.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },

    getCart() {
        try { return JSON.parse(localStorage.getItem(this.CART_KEY) || "[]"); } catch { return []; }
    },

    setCart(items) {
        localStorage.setItem(this.CART_KEY, JSON.stringify(items));
    },

    addToCart(item, qty = 1) {
        if ((item.stockQuantity ?? 0) <= 0) return;
        const cart = this.getCart();
        const existing = cart.find((c) => c.doughnutItemId === item.id);
        if (existing) {
            existing.quantity = Math.min(item.stockQuantity, existing.quantity + qty);
            existing.price = item.price;
            existing.imageUrl = item.imageUrl || "";
        } else {
            cart.push({
                doughnutItemId: item.id,
                name: item.name,
                price: item.price,
                quantity: Math.min(item.stockQuantity, qty),
                imageUrl: item.imageUrl || ""
            });
        }
        this.setCart(cart);
    },

    normalizeRole(rawRole) {
        return String(rawRole || "").trim().toUpperCase();
    },

    isAdminOrStaffRole(rawRole) {
        const role = this.normalizeRole(rawRole);
        return role === "ROLE_ADMIN" || role === "ROLE_STAFF" || role === "ADMIN" || role === "STAFF";
    },

    getSession() {
        try {
            const session = JSON.parse(localStorage.getItem(this.SESSION_KEY) || "null");
            if (session) return session;
            return JSON.parse(localStorage.getItem(this.CURRENT_USER_KEY) || "null");
        } catch {
            return null;
        }
    },

    setSession(session) {
        if (!session) {
            localStorage.removeItem(this.SESSION_KEY);
            localStorage.removeItem(this.CURRENT_USER_KEY);
            return;
        }
        const normalized = {
            ...session,
            role: this.normalizeRole(session.role) || "ROLE_USER"
        };
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(normalized));
        localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(normalized));
    },

    redirectByRole(rawRole) {
        const target = this.isAdminOrStaffRole(rawRole)
            ? "/admin/dashboard.html"
            : "/customer/menu.html";
        window.location.replace(target);
    },

    guardCustomerPage() {
        const session = this.getSession();
        if (session && this.isAdminOrStaffRole(session.role)) {
            window.location.replace("/admin/dashboard.html");
            return true;
        }
        return false;
    },

    authHeaders() {
        const s = this.getSession();
        const headers = { "Content-Type": "application/json" };
        if (s && s.authHeader) headers["Authorization"] = s.authHeader;
        return headers;
    },

    stockBadgeHtml(item) {
        const qty = Number(item.stockQuantity ?? 0);
        if (qty <= 0) return `<span class="badge badge-out">Sold Out</span>`;
        if (qty <= 5) return `<span class="badge badge-warn">Low Stock – Only ${qty} left!</span>`;
        return `<span class="badge badge-ok">In Stock (${qty})</span>`;
    }
};