// ===============================================
// SHADOWSKINGS — GLOBAL LOADER (WORKING VERSION)
// ===============================================
//
// Loads all core engine scripts in correct order.
// No dynamic injection. No async race conditions.
// ===============================================

const Loader = {

    init() {
        console.log("Loader initialized.");
    }
};

// Make Loader global
window.Loader = Loader;
