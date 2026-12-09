document.addEventListener("DOMContentLoaded", function () {
    const SELECTED_BOX_KEY = "dd_selected_box_v1";
    const FLAVOR_SELECTION_KEY = "dd_flavor_selection_v1";

    const flavorConfigs = [
        { id: "chocolate", label: "Chocolate", doughnutId: 1 },
        { id: "whiteChocolate", label: "White Chocolate", doughnutId: 2 },
        { id: "ube", label: "Ube", doughnutId: 3 },
        { id: "strawberry", label: "Strawberry", doughnutId: 4 },
        { id: "matcha", label: "Matcha", doughnutId: 5 }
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
            totalPieces.textContent =total;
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
            addToCartBtn.addEventListener("click", async function () {
                const counts = getFlavorCounts();
                const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

                if (total !== 21) return;

                let savedBox = null;

                try {
                    savedBox = JSON.parse(
                        localStorage.getItem(SELECTED_BOX_KEY) || "null"
                    );
                } catch (err) {
                    savedBox = null;
                }

                if (!savedBox || !savedBox.name) {
                    alert("Please select a box first.");
                    return;
                }

                try {
                    addToCartBtn.disabled = true;

                    const selectedFlavors = flavorConfigs
                        .filter(cfg => (counts[cfg.id] || 0) > 0)
                        .map(cfg => ({
                            name: cfg.label,
                            qty: counts[cfg.id]
                        }));

                    const databaseItems =
                        await FlavorStock.buildOrderItems(selectedFlavors);

                    const chosenFlavors = databaseItems.map(item => ({
                        doughnutId: item.doughnutId,
                        name: item.flavorName,
                        qty: item.quantity
                    }));

                    localStorage.setItem(FLAVOR_SELECTION_KEY, JSON.stringify({
                        boxName: savedBox.name,
                        maxPieces: 21,
                        totalPieces: total,
                        items: chosenFlavors
                    }));

                    window.location.href = "/customer/checkout.html";

                } catch (err) {
                    alert(err.message);
                    addToCartBtn.disabled = false;
                }
            });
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

            let savedBox = null;
            try {
                savedBox = JSON.parse(localStorage.getItem(SELECTED_BOX_KEY) || "null");
            } catch (err) {
                savedBox = null;
            }

            if (!savedBox || !savedBox.name) return;

            const chosenFlavors = flavorConfigs
                .filter(cfg => (counts[cfg.id] || 0) > 0)
                .map(cfg => ({
                    doughnutId: cfg.doughnutId,
                    name: cfg.label,
                    qty: counts[cfg.id] || 0
                }));

            localStorage.setItem(FLAVOR_SELECTION_KEY, JSON.stringify({
                boxName: savedBox.name,
                maxPieces: 21,
                totalPieces: total,
                items: chosenFlavors
            }));

            window.location.href = "/customer/checkout.html";
        });
    }
});