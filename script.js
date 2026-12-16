
// North Star Bakery - Touchstone 4

// Array containing bakery product information.
const products = [
    { id: "breads", name: "Breads" },
    { id: "pastries", name: "Pastries" },
    { id: "cakes", name: "Cakes" },
    { id: "signature-loaf", name: "Signature Loaf" }
];

// Load saved information from browser storage.
function loadData(key, defaultValue) {
    try {
        const savedData = localStorage.getItem(key);

        return savedData === null
            ? defaultValue
            : JSON.parse(savedData);
    } catch (error) {
        return defaultValue;
    }
}

// Save information to browser storage.
function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        return false;
    }
}

// Array containing the user's saved favorites.
let favoriteIds = loadData("northStarFavorites", []);

if (!Array.isArray(favoriteIds)) {
    favoriteIds = [];
}

favoriteIds = favoriteIds.filter(id =>
    products.some(product => product.id === id)
);

// Update the favorites list and buttons.
function displayFavorites() {
    const favoriteList = document.getElementById("favorite-list");
    const favoriteStatus = document.getElementById("favorite-status");
    const buttons = document.querySelectorAll(".favorite-btn");

    if (!favoriteList || !favoriteStatus) {
        return;
    }

    favoriteList.replaceChildren();

    products.forEach(product => {
        if (favoriteIds.includes(product.id)) {
            const listItem = document.createElement("li");

            listItem.textContent = product.name;
            favoriteList.appendChild(listItem);
        }
    });

    favoriteStatus.textContent = favoriteIds.length === 0
        ? "You have not selected any favorites yet."
        : "Your favorites: " + favoriteIds.length;

    buttons.forEach(button => {
        const product = products.find(item =>
            item.id === button.dataset.productId
        );

        if (!product) {
            return;
        }

        const isFavorite = favoriteIds.includes(product.id);

        button.textContent = isFavorite
            ? "★ Favorite " + product.name
            : "☆ Favorite " + product.name;

        button.classList.toggle("is-favorite", isFavorite);

        button.setAttribute("aria-pressed", String(isFavorite));
        button.setAttribute("aria-label", "Favorite " + product.name);
    });
}

// Add or remove a favorite when its button is clicked.
function toggleFavorite(productId) {
    if (favoriteIds.includes(productId)) {
        favoriteIds = favoriteIds.filter(id => id !== productId);
    } else {
        favoriteIds.push(productId);
    }

    const saved = saveData("northStarFavorites", favoriteIds);

    displayFavorites();

    if (!saved) {
        document.getElementById("favorite-status").textContent +=
            " Browser storage is unavailable. Changes may not be remembered.";
    }
}

// Set up the interactive favorites feature.
function setupFavorites() {
    const panel = document.getElementById("favorite-panel");

    if (!panel) {
        return;
    }

    panel.hidden = false;

    document.querySelectorAll(".favorite-btn").forEach(button => {
        button.hidden = false;

        button.addEventListener("click", function() {
            toggleFavorite(button.dataset.productId);
        });
    });

    displayFavorites();
}

// Form validation rules.
const validationRules = [
    {
        id: "name",
        check: value => value.trim() === ""
            ? "Please enter your full name."
            : ""
    },
    {
        id: "email",
        check: value => {
            if (value.trim() === "") {
                return "Please enter your email address.";
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(value.trim())) {
                return "Please enter a valid email address.";
            }

            return "";
        }
    },
    {
        id: "request-type",
        check: value => value === ""
            ? "Please select a request type."
            : ""
    },
    {
        id: "item-details",
        check: value => {
            if (value.trim() === "") {
                return "Please enter your item details or question.";
            }

            if (value.trim().length < 10) {
                return "Please enter at least 10 characters.";
            }

            return "";
        }
    }
];

// Validate an individual field and display feedback.
function validateField(rule) {
    const field = document.getElementById(rule.id);
    const errorMessage = document.getElementById(rule.id + "-error");

    const message = rule.check(field.value);

    errorMessage.textContent = message;

    field.classList.toggle("invalid-field", message !== "");

    if (message !== "") {
        field.setAttribute("aria-invalid", "true");
    } else {
        field.removeAttribute("aria-invalid");
    }

    return message === "";
}

// Remember the user's request type preference.
function setupRequestPreference() {
    const requestType = document.getElementById("request-type");
    const preferenceStatus = document.getElementById("preference-status");

    const savedType = loadData("northStarRequestType", "");

    if (savedType === "pre-order" || savedType === "general") {
        requestType.value = savedType;

        preferenceStatus.textContent =
            "Your previous request type has been restored.";
    }

    requestType.addEventListener("change", function() {
        const saved = saveData(
            "northStarRequestType",
            requestType.value
        );

        if (!saved) {
            preferenceStatus.textContent =
                "Your preference could not be saved.";
        } else if (requestType.value === "") {
            preferenceStatus.textContent =
                "Your saved preference has been cleared.";
        } else {
            preferenceStatus.textContent =
                "Your request type has been saved for your next visit.";
        }
    });
}

// Set up form validation and submission feedback.
function setupForm() {
    const form = document.getElementById("request-form");

    if (!form) {
        return;
    }

    const formStatus = document.getElementById("form-status");

    // Use custom JavaScript feedback instead of default popups.
    form.noValidate = true;

    setupRequestPreference();

    validationRules.forEach(rule => {
        const field = document.getElementById(rule.id);

        const eventType = field.tagName === "SELECT"
            ? "change"
            : "input";

        field.addEventListener(eventType, function() {
            formStatus.textContent = "";
            formStatus.className = "";

            if (field.getAttribute("aria-invalid") === "true") {
                validateField(rule);
            }
        });
    });

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        let firstInvalidField = null;

        validationRules.forEach(rule => {
            const isValid = validateField(rule);

            if (!isValid && firstInvalidField === null) {
                firstInvalidField = document.getElementById(rule.id);
            }
        });

        if (firstInvalidField) {
            formStatus.textContent =
                "Please correct the highlighted fields before submitting.";

            formStatus.className = "error-status";

            firstInvalidField.focus();
            return;
        }

        formStatus.textContent =
            "Thank you! Your demo request passed validation. No request was sent to a server.";

        formStatus.className = "success-status";
    });
}

// Initialize features when the page is ready.
setupFavorites();
setupForm();
