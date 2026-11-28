document.addEventListener("DOMContentLoaded", function () {
    const SELECTED_BOX_KEY = "dd_selected_box_v1";
    const FLAVOR_SELECTION_KEY = "dd_flavor_selection_v1";

    const flavorConfigs = [
        { id: "chocolate", label: "Chocolate" },
        { id: "whiteChocolate", label: "White Chocolate" },
        { id: "ube", label: "Ube" },
        { id: "strawberry", label: "Strawberry" },
        { id: "matcha", label: "Matcha" }
    ];

    const flavorInputs = flavorConfigs
        .map(cfg => ({ ...cfg, el: document.getElementById(cfg.id) }))
        .filter(item => item.el !== null);

    const totalPieces = document.getElementById("totalPieces");
    const selectionMessage = document.getElementById("selectionMessage");
    const addToCartBtn = document.getElementById("addToCartBtn");

    function getFlavorCounts() {
        const counts = {};
        flavorInputs.forEach(item => {
            counts[item.id] = Math.max(0, Number(item.el.value) || 0);
        });
        return counts;
    }

    function updateTotal() {
        if (!flavorInputs.length) return;

        const total = flavorInputs.reduce((sum, item) => {
            return sum + (Math.max(0, Number(item.el.value) || 0));
        }, 0);

        if (totalPieces) {
            totalPieces.textContent = total;
        }

        if (selectionMessage) {
            if (total === 21) {
                selectionMessage.textContent = "Your 21-piece box is complete!";
            } else if (total < 21) {
                selectionMessage.textContent = `Choose ${21 - total} more doughnuts.`;
            } else {
                selectionMessage.textContent = "Your selection exceeds 21 pieces.";
            }
        }

        if (addToCartBtn) {
            addToCartBtn.disabled = total !== 21;
        }
    }

    if (flavorInputs.length) {
        flavorInputs.forEach(item => {
            item.el.addEventListener("input", function () {
                let value = Number(this.value);

                if (Number.isNaN(value) || value < 0 || this.value === "") {
                    value = 0;
                }

                const otherTotal = flavorInputs.reduce((sum, other) => {
                    if (other.el === this) return sum;
                    return sum + (Math.max(0, Number(other.el.value) || 0));
                }, 0);

                if (otherTotal + value > 21) {
                    value = Math.max(0, 21 - otherTotal);
                }

                this.value = Math.floor(value);
                updateTotal();
            });
        });

        updateTotal();
    }

    if (addToCartBtn) {
        addToCartBtn.addEventListener("click", function () {
            const counts = getFlavorCounts();
            const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

            if (total !== 21) return;

            const savedBox = (() => {
                try {
                    return JSON.parse(localStorage.getItem(SELECTED_BOX_KEY) || "null");
                } catch (err) {
                    return null;
                }
            })();

            localStorage.setItem(FLAVOR_SELECTION_KEY, JSON.stringify({
                boxName: savedBox?.name || "21-Piece Doughnut Box",
                price: savedBox?.price ?? 450.00,
                totalPieces: total,
                flavors: flavorConfigs.map(cfg => ({
                    id: cfg.id,
                    label: cfg.label,
                    quantity: counts[cfg.id] || 0
                }))
            }));

            window.location.href = "/customer/checkout.html";
        });
    }

    // Populate checkout page if present
    const checkoutFlavors = document.getElementById("checkoutFlavors");
    const checkoutTotal = document.getElementById("checkoutTotal");

    if (checkoutFlavors || checkoutTotal) {
        let selection = null;
        try {
            selection = JSON.parse(localStorage.getItem(FLAVOR_SELECTION_KEY) || "null");
        } catch (err) {
            selection = null;
        }

        if (checkoutFlavors) {
            if (selection && Array.isArray(selection.flavors)) {
                const chosen = selection.flavors.filter(f => f.quantity > 0);
                if (chosen.length) {
                    checkoutFlavors.innerHTML = chosen
                        .map(f => `<div><strong>${f.label}:</strong> ${f.quantity} pcs</div>`)
                        .join("");
                } else {
                    checkoutFlavors.innerHTML = "<p>No flavor selection found.</p>";
                }
            }
        }

        if (checkoutTotal) {
            const pieces = selection?.totalPieces ?? 0;
            checkoutTotal.textContent = `${pieces} / 21`;
        }
    }
});