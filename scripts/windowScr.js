const navigationEntry = performance.getEntriesByType("navigation")[0];

const isReload =
    navigationEntry && navigationEntry.type === "reload";

if (isReload) {
    // Remove all saved window positions
    Object.keys(sessionStorage)
        .filter(key => key.startsWith("window-"))
        .forEach(key => {
            sessionStorage.removeItem(key);
        });
}

const windows = document.querySelectorAll(".window");
const navButtons = document.querySelectorAll("[data-window]")
let zIndexCounter = 1;

const params = new URLSearchParams(window.location.search);
const closedWindow = params.get("closed");

if (closedWindow) {
    const windowElement = document.getElementById(closedWindow);

    if (windowElement) {
        windowElement.style.display = "none";
    }

    window.history.replaceState({}, "", "index.html");
}

    // if all windows are closed set background blure to 0 and grayscale to 0
    function updateBackground() {
        const allClosed = [...windows].every(
            windowElement => windowElement.style.display === "none"
        );

        const background = document.querySelector(".background");

        if (allClosed) {
            background.classList.add("no-effects");
        } else {
            background.classList.remove("no-effects");
        }
    }

windows.forEach((windowElement) => {
    const bar = windowElement.querySelector(".window-bar");
    const closeButton = windowElement.querySelector(".close-btn");
    const maximizeButton = windowElement.querySelector(".maximize-btn");
    const restoreButton = windowElement.querySelector(".restore-btn");
    const windowId = windowElement.id;

    const savedPosition =
        sessionStorage.getItem(`window-${windowId}`);

    if (savedPosition) {

        const position = JSON.parse(savedPosition);

        windowElement.style.left = `${position.left}px`;
        windowElement.style.top = `${position.top}px`;
    }

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;


    // =========================
    // BRING WINDOW TO FRONT
    // =========================
  
    function bringToFront() {
        zIndexCounter++;
        windowElement.style.zIndex = zIndexCounter;
    }


    windowElement.addEventListener("mousedown", () => {
        bringToFront();
    });

    // =========================
    // CLOSE BUTTON
    // =========================

    if (closeButton) {
        closeButton.addEventListener("click", (event) => {
            event.stopPropagation();

            // Are we on a maximized page?
            if (restoreButton) {

                const params = new URLSearchParams(window.location.search);
                const windowId = params.get("window");

                if (windowId) {
                    window.location.href = `../index.html?closed=${windowId}`;
                } else {
                    window.location.href = "../index.html";
                }

            } else {

                // We are on index.html
                windowElement.style.display = "none";
                updateBackground();

            }
        });
    }


    // =========================
    // MAXIMIZE BUTTON
    // =========================

    if (maximizeButton) {
        maximizeButton.addEventListener("click", (event) => {
            event.stopPropagation();

            const targetPage = windowElement.dataset.page;
            const windowId = windowElement.id;

            if (targetPage) {
                const rect = windowElement.getBoundingClientRect();

                const windowPosition = {
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height
                };

                sessionStorage.setItem(
                    `window-${windowId}`,
                    JSON.stringify(windowPosition)
                );

                window.location.href =
                    `${targetPage}?window=${windowId}`;
            }
        });
    }

    // =========================
    // RESTORE BUTTON
    // =========================
    if (restoreButton) {
        restoreButton.addEventListener("click", (event) => {
        event.stopPropagation();

        const params = new URLSearchParams(window.location.search);
        const windowId = params.get("window");

        window.location.href = `../index.html?open=${windowId}`;
        });
    }

    
    // =========================
    // START DRAGGING
    // =========================

    bar.addEventListener("mousedown", (event) => {

        // Don't start dragging when clicking a button
        if (event.target.closest(".window-buttons")) {
            return;
        }

        // Don't drag while maximized
        if (windowElement.classList.contains("maximized")) {
            return;
        }

        bringToFront();

        dragging = true;

        const rect = windowElement.getBoundingClientRect();

        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        bar.style.cursor = "grabbing";
    });


    // =========================
    // DRAG WINDOW
    // =========================

    document.addEventListener("mousemove", (event) => {

        if (!dragging) {
            return;
        }

        windowElement.style.left =
            `${event.clientX - offsetX}px`;

        windowElement.style.top =
            `${event.clientY - offsetY}px`;
    });


    // =========================
    // STOP DRAGGING
    // =========================

    document.addEventListener("mouseup", () => {

        if (!dragging) {
            return;
        }

        
        dragging = false;
        bar.style.cursor = "grab";

        const windowId = windowElement.id;

        const position = {
            left: windowElement.offsetLeft,
            top: windowElement.offsetTop
        };

        sessionStorage.setItem(
            `window-${windowId}`,
            JSON.stringify(position)
        );
    });
});


navButtons.forEach((button) => {
    button.addEventListener("click", () => {

        const windowId = button.dataset.window;
        const windowElement = document.getElementById(windowId);

        if (windowElement) {
            // Show the window if it's hidden
            windowElement.style.display = "block";

            zIndexCounter++;
            windowElement.style.zIndex = zIndexCounter;

            updateBackground();
        }
    });
});

    
const currentPage = window.location.pathname;

document.querySelectorAll(".side-nav-links a").forEach((link) => {

    const linkPath = new URL(link.href).pathname;

    if (currentPage === linkPath) {
        link.classList.add("active");
    }

});