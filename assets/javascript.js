const sections = [...document.querySelectorAll(".page-section")];
const navigationLinks = [...document.querySelectorAll(".bottom-bar-link")];
const navigationDock = document.querySelector("#navigation-dock");
const navigationBar = document.querySelector("#main-navigation");
const navigationToggle = document.querySelector("#navigation-toggle");
const mainContent = document.querySelector("#main-content");
const themeChoices = [...document.querySelectorAll('input[name="theme"]')];
const siteNameElements = [...document.querySelectorAll("[data-site-name]")];
const siteInitialElements = [...document.querySelectorAll("[data-site-initial]")];
const proxyForm = document.querySelector("#proxy-form");
const proxyUrlInput = document.querySelector("#proxy-url");
const proxyReloadButton = document.querySelector("#proxy-reload");
const proxyStatus = document.querySelector("#proxy-status");
const proxyIframe = document.querySelector("#proxy-frame");
const proxyStage = document.querySelector("#proxy-stage");
const proxyFullscreenButton = document.querySelector("#proxy-fullscreen");
const proxyHomeButton = document.querySelector("#proxy-home");
const proxyBackButton = document.querySelector("#proxy-back");
const proxyForwardButton = document.querySelector("#proxy-forward");
const proxySettings = document.querySelector("#proxy-settings");
const showToolbarSetting = document.querySelector("#show-toolbar-setting");
const mediaViewer = document.querySelector("#media-viewer");
const mediaViewerStatus = document.querySelector("#media-viewer-status");
const mediaFrameElement = document.querySelector("#media-frame");
const mediaBackButton = document.querySelector("#media-back");
const mediaCategoryList = document.querySelector(".media-category-list");
const petalLayer = document.querySelector("#petal-layer");
const petalIntensityInput = document.querySelector("#petal-intensity");
const petalIntensityValue = document.querySelector("#petal-intensity-value");
const jellyIntensityInput = document.querySelector("#jelly-intensity");
const jellyIntensityValue = document.querySelector("#jelly-intensity-value");
const ambientBgCanvas = document.querySelector("#ambient-bg");
const ambientBgModeSelect = document.querySelector("#ambient-bg-mode");
const ambientBgIntensityInput = document.querySelector("#ambient-bg-intensity");
const ambientBgIntensityValue = document.querySelector("#ambient-bg-intensity-value");
const petalTitle = document.querySelector("[data-petal-title]");
const chatStatus = document.querySelector("#chat-status");
const chatDisplayName = document.querySelector("#chat-display-name");
const chatMessages = document.querySelector("#chat-messages");
const chatForm = document.querySelector("#chat-form");
const chatMessageInput = document.querySelector("#chat-message");
const chatSendButton = document.querySelector("#chat-send");
const homeSearchForm = document.querySelector("#home-search-form");
const homeSearchInput = document.querySelector("#home-search-input");
const homeSearchHint = document.querySelector("#home-search-hint");
const dockLists = [...document.querySelectorAll(".social-link-list, .bottom-bar-list")];
const mediaCategoryButtons = [...document.querySelectorAll("[data-media-url]")];
const gamesSearch = document.querySelector("#game-search");
const gamesGrid = document.querySelector("#games-grid");
const gamesStatus = document.querySelector("#games-status");
const gamesRetryButton = document.querySelector("#games-retry");
const gameFilterButtons = [...document.querySelectorAll("[data-game-filter]")];
const gamePlayer = document.querySelector("#game-player");
const gameFrame = document.querySelector("#game-frame");
const selectedGameName = document.querySelector("#selected-game-name");
const gameFullscreenButton = document.querySelector("#game-fullscreen");
const gameCloseButton = document.querySelector("#game-close");
const hoverEffectSelector = ".rose-glass, .bottom-bar-link, .navigation-toggle, .social-link, .home-search button, .proxy-button, .game-play, .game-action, .game-favorite, .theme-choice";
const loadedScripts = new Map();
const MAX_PETALS = 36;
const MAX_PETALS_PER_BUTTON = 5;
const MAX_CHAT_MESSAGES = 100;
const MAX_RECENT_GAMES = 8;
const FAVORITE_GAMES_KEY = "velvet-favorite-games";
const RECENT_GAMES_KEY = "velvet-recent-games";
const SERAPH_BASE = "https://cdn.jsdelivr.net/gh/gmshelf/seraph";
const rosePetals = [];
const landedRosePetals = new Set();
let proxyInitialization = null;
let proxyFrame = null;
let proxyController = null;
let mediaFrame = null;
let proxyHistory = [];
let proxyHistoryIndex = -1;
let gamesCatalog = [];
let gamesLoading = null;
let gamesLoaded = false;
let gameLoadRequestId = 0;
let favoriteGameIds = new Set();
let recentGameIds = [];
let activeGameFilter = "all";
let gamesStatusMessage = "";
let gamesStatusState = "idle";
const gamesPreferenceWarnings = new Set();
let targetPetals = 0;
let lastPetalSwipe = null;
let suppressNavigationClickUntil = 0;
let chatClient = null;
let chatChannel = null;
let chatInitializing = false;
let chatHistoryLoaded = false;
let chatHistoryFailed = false;
let chatConnected = false;
let chatSending = false;
let pendingChatMessages = [];
const renderedChatMessageIds = new Set();

document.querySelectorAll(".page-section:not(.home-page):not(#games):not(#proxy) > p")
    .forEach((surface) => surface.classList.add("rose-glass"));

function showCurrentPage() {
    const requestedPage = window.location.hash.slice(1);
    const currentPage = sections.some((section) => section.id === requestedPage)
        ? requestedPage
        : "home";

    sections.forEach((section) => {
        section.hidden = section.id !== currentPage;
    });
    mainContent.classList.toggle("proxy-view", currentPage === "proxy");
    mainContent.classList.toggle("media-viewer-mode", currentPage === "shows-tv" && !mediaViewer.hidden);

    navigationLinks.forEach((link) => {
        if (link.hash === `#${currentPage}`) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    if (window.location.hash !== `#${currentPage}`) {
        window.history.replaceState(null, "", `#${currentPage}`);
    }

    const activeHeading = sections.find((section) => section.id === currentPage).querySelector("h1");
    const siteName = document.body.dataset.theme === "delphinium" ? "Delphinium" : "Velvet";
    const pageTitle = currentPage === "home" ? "Home" : activeHeading.textContent;
    document.title = `${siteName} | ${pageTitle}`;

    if (currentPage === "proxy") {
        void initializeProxy();
    } else {
        proxySettings.open = false;
    }

    if (currentPage === "home") {
        homeSearchHint.textContent = "Searches open in the built-in proxy.";
    }

    if (currentPage === "games") {
        void loadGames();
    } else if (!gamePlayer.hidden) {
        closeGame();
    }

    if (currentPage === "chat") {
        void initializeChat();
    }
}

function applyTheme(theme) {
    document.body.dataset.theme = theme;
    const siteName = theme === "delphinium" ? "Delphinium" : "Velvet";
    localStorage.setItem("velvet-theme", theme);
    siteNameElements.forEach((element) => {
        element.textContent = siteName;
    });
    siteInitialElements.forEach((element) => {
        element.textContent = siteName[0];
    });
    wrapHomeTitleLetters();
    refreshAmbientBgColors();
    showCurrentPage();
}

function setProxyStatus(message, isError = false) {
    proxyStatus.textContent = message;
    proxyStatus.dataset.error = String(isError);
}

function setChatStatus(message, isError = false) {
    chatStatus.textContent = message;
    chatStatus.dataset.error = String(isError);
}

function setChatConnection(connected) {
    chatConnected = connected;
    chatMessageInput.disabled = !connected;
    chatSendButton.disabled = !connected || chatSending;
}

function appendChatMessage(message) {
    if (
        !message
        || typeof message.id !== "string"
        || typeof message.display_name !== "string"
        || typeof message.content !== "string"
        || typeof message.created_at !== "string"
    ) {
        console.error("Supabase returned a malformed chat message:", message);
        return;
    }
    if (renderedChatMessageIds.has(message.id)) {
        return;
    }

    const shouldScroll = chatMessages.scrollHeight - chatMessages.scrollTop - chatMessages.clientHeight < 40;
    const item = document.createElement("li");
    item.className = "chat-message";
    item.dataset.messageId = message.id;

    const header = document.createElement("div");
    header.className = "chat-message-header";
    const author = document.createElement("span");
    author.className = "chat-message-author";
    author.textContent = message.display_name;
    const timestamp = document.createElement("time");
    const date = new Date(message.created_at);
    if (Number.isFinite(date.getTime())) {
        timestamp.dateTime = date.toISOString();
        timestamp.textContent = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    }
    header.append(author, timestamp);

    const content = document.createElement("p");
    content.className = "chat-message-content";
    content.textContent = message.content;
    item.append(header, content);
    chatMessages.append(item);
    renderedChatMessageIds.add(message.id);

    while (chatMessages.childElementCount > MAX_CHAT_MESSAGES) {
        const oldestMessage = chatMessages.firstElementChild;
        renderedChatMessageIds.delete(oldestMessage.dataset.messageId);
        oldestMessage.remove();
    }
    if (shouldScroll) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

function receiveChatMessage(message) {
    if (chatHistoryLoaded) {
        appendChatMessage(message);
    } else {
        pendingChatMessages.push(message);
    }
}

async function loadChatHistory() {
    try {
        const { data, error } = await chatClient
            .from("chat_messages")
            .select("id,display_name,content,created_at")
            .order("created_at", { ascending: false })
            .limit(MAX_CHAT_MESSAGES);
        if (error) {
            throw error;
        }
        if (!Array.isArray(data)) {
            throw new Error("Supabase returned an invalid chat history.");
        }
        data.slice().reverse().forEach(appendChatMessage);
    } catch (error) {
        chatHistoryFailed = true;
        console.error("Could not load chat history:", error);
        setChatStatus(`Could not load chat history: ${error.message || "Check the Supabase setup."}`, true);
    } finally {
        chatHistoryLoaded = true;
        pendingChatMessages.forEach(appendChatMessage);
        pendingChatMessages = [];
        if (chatConnected) {
            setChatStatus(
                chatHistoryFailed
                    ? "Connected, but chat history could not be loaded. Check the Supabase table and policies."
                    : "Connected to the live Velvet room."
            );
        }
    }
}

async function initializeChat() {
    if (chatChannel || chatInitializing) {
        return;
    }

    const config = window.VELVET_CHAT_CONFIG || {};
    const projectUrl = typeof config.supabaseUrl === "string" ? config.supabaseUrl.trim() : "";
    const anonKey = typeof config.supabaseAnonKey === "string" ? config.supabaseAnonKey.trim() : "";
    if (!projectUrl || !anonKey) {
        setChatStatus("Chat is not connected yet. Follow chat/chat-setup-instructions.md to configure Supabase.");
        return;
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(projectUrl);
    } catch {
        setChatStatus("Enter a valid Supabase project URL in chat/chat-config.js.", true);
        return;
    }
    const isLocalhost = ["localhost", "127.0.0.1"].includes(parsedUrl.hostname);
    if (parsedUrl.protocol !== "https:" && !(parsedUrl.protocol === "http:" && isLocalhost)) {
        setChatStatus("Use an HTTPS Supabase URL (HTTP is allowed for localhost only).", true);
        return;
    }

    chatInitializing = true;
    chatHistoryLoaded = false;
    chatHistoryFailed = false;
    pendingChatMessages = [];
    setChatStatus("Connecting to the live Velvet room…");

    try {
        const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
        chatClient = createClient(parsedUrl.href, anonKey);
        chatChannel = chatClient
            .channel("velvet-public-chat")
            .on(
                "postgres_changes",
                { event: "INSERT", schema: "public", table: "chat_messages" },
                (payload) => receiveChatMessage(payload.new)
            )
            .subscribe((status, error) => {
                if (status === "SUBSCRIBED") {
                    setChatConnection(true);
                    setChatStatus(
                        chatHistoryLoaded
                            ? chatHistoryFailed
                                ? "Connected, but chat history could not be loaded. Check the Supabase table and policies."
                                : "Connected to the live Velvet room."
                            : "Connected. Loading recent messages…"
                    );
                } else if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status)) {
                    setChatConnection(false);
                    const details = error?.message ? ` ${error.message}` : "";
                    setChatStatus(`Chat connection ${status.toLowerCase()}.${details}`, true);
                }
            });
        await loadChatHistory();
    } catch (error) {
        chatClient = null;
        chatChannel = null;
        console.error("Could not initialize Supabase chat:", error);
        setChatStatus(`Could not connect to Supabase: ${error.message || "Check the project configuration."}`, true);
    } finally {
        chatInitializing = false;
    }
}

async function sendChatMessage(event) {
    event.preventDefault();
    const displayName = chatDisplayName.value.trim();
    const content = chatMessageInput.value.trim();
    if (!displayName || displayName.length > 24) {
        setChatStatus("Enter a display name between 1 and 24 characters.", true);
        chatDisplayName.focus();
        return;
    }
    if (!content || content.length > 500) {
        setChatStatus("Enter a message between 1 and 500 characters.", true);
        chatMessageInput.focus();
        return;
    }
    if (!chatClient || !chatConnected) {
        setChatStatus("Chat is not connected. Check the Supabase setup and try again.", true);
        return;
    }
    if (chatSending) {
        return;
    }

    chatSending = true;
    chatSendButton.disabled = true;
    try {
        const { data, error } = await chatClient
            .from("chat_messages")
            .insert({ display_name: displayName, content })
            .select("id,display_name,content,created_at")
            .single();
        if (error) {
            throw error;
        }
        appendChatMessage(data);
        chatMessageInput.value = "";
        setChatStatus("Message sent.");
    } catch (error) {
        console.error("Could not send chat message:", error);
        setChatStatus(`Could not send message: ${error.message || "Check your connection and try again."}`, true);
    } finally {
        chatSending = false;
        chatSendButton.disabled = !chatConnected;
    }
}

function positionFallingPetal(petal, stagger = false) {
    petal.style.setProperty("--petal-left", `${Math.random() * 100}%`);
    petal.style.setProperty("--petal-size", `${8 + Math.random() * 9}px`);
    petal.style.setProperty("--petal-duration", `${14 + Math.random() * 12}s`);
    petal.style.setProperty("--petal-delay", stagger ? `${Math.random() * -24}s` : "0s");
    petal.style.setProperty("--petal-drift", `${Math.random() * 180 - 90}px`);
}

function positionLandedPetal(petal, fallingPetal = petal) {
    const petalBounds = fallingPetal.getBoundingClientRect();
    const maxLandedPetals = Math.round(navigationLinks.length * MAX_PETALS_PER_BUTTON * targetPetals / MAX_PETALS);
    if (landedRosePetals.size >= maxLandedPetals) {
        return false;
    }

    const screenX = petalBounds.left + petalBounds.width / 2;
    const availableButtons = navigationLinks
        .map((button) => ({
            button,
            count: button.querySelectorAll(".rose-petal.is-landed").length
        }))
        .filter(({ count }) => count < MAX_PETALS_PER_BUTTON);
    if (availableButtons.length === 0) {
        return false;
    }

    const fewestPetals = Math.min(...availableButtons.map(({ count }) => count));
    const targetButton = availableButtons
        .filter(({ count }) => count === fewestPetals)
        .sort((first, second) => {
            const firstBounds = first.button.getBoundingClientRect();
            const secondBounds = second.button.getBoundingClientRect();
            const firstCenter = firstBounds.left + firstBounds.width / 2;
            const secondCenter = secondBounds.left + secondBounds.width / 2;
            return Math.abs(firstCenter - screenX) - Math.abs(secondCenter - screenX);
        })[0].button;

    const bounds = targetButton.getBoundingClientRect();
    const size = Math.max(6, Number.parseFloat(petal.style.getPropertyValue("--petal-size")) * 0.72);
    const scaleX = bounds.width / targetButton.offsetWidth || 1;
    const localX = (screenX - bounds.left) / scaleX;
    const leftLimit = Math.max(0, targetButton.offsetWidth - size);
    const left = Math.max(0, Math.min(leftLimit, localX - size / 2));
    petal.dataset.landingButton = targetButton.hash;
    petal.style.setProperty("--button-petal-left", `${left}px`);
    petal.style.setProperty("--button-petal-top", `${-6 + Math.random() * 4}px`);
    petal.style.setProperty("--button-petal-size", `${size}px`);
    petal.style.setProperty("--button-petal-rotation", `${Math.random() * 150 - 75}deg`);
    targetButton.append(petal);
    landedRosePetals.add(petal);
    return true;
}

function restartRosePetal(petal) {
    petalLayer.append(petal);
    petal.classList.remove("is-landed", "is-falling");
    positionFallingPetal(petal);
    petal.dataset.state = "falling";
    petal.hidden = true;
    void petal.offsetWidth;
    petal.hidden = Number(petal.dataset.index) >= targetPetals;
}

function handleRosePetalAnimationEnd(event) {
    const petal = event.currentTarget;
    if (event.animationName === "rose-fall") {
        if (petal.hidden || Number(petal.dataset.index) >= targetPetals) {
            return;
        }
        const landedPetal = petal.cloneNode(false);
        landedPetal.dataset.state = "landed";
        landedPetal.classList.add("is-landed");
        landedPetal.addEventListener("animationend", handleRosePetalAnimationEnd);
        if (!positionLandedPetal(landedPetal, petal)) {
            landedPetal.remove();
        }
        restartRosePetal(petal);
        return;
    }

    if (event.animationName !== "petal-fall-void") {
        return;
    }

    if (landedRosePetals.has(petal)) {
        landedRosePetals.delete(petal);
        petal.remove();
        return;
    }

    petal.dataset.state = "waiting";
    petal.hidden = true;
    const cycle = Number(petal.dataset.cycle || 0) + 1;
    petal.dataset.cycle = String(cycle);
    window.setTimeout(() => {
        if (petal.dataset.state === "waiting" && petal.dataset.cycle === String(cycle)) {
            restartRosePetal(petal);
        }
    }, 900);
}

function createRosePetals() {
    if (rosePetals.length > 0) {
        return;
    }

    for (let index = 0; index < MAX_PETALS; index += 1) {
        const petal = document.createElement("span");
        petal.className = "rose-petal";
        petal.dataset.index = String(index);
        petal.dataset.state = "falling";
        positionFallingPetal(petal, true);
        petal.addEventListener("animationend", handleRosePetalAnimationEnd);
        petalLayer.append(petal);
        rosePetals.push(petal);
    }
}

function distanceToSwipeSegment(x, y, start, end) {
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const segmentLength = deltaX * deltaX + deltaY * deltaY;
    const projection = segmentLength === 0
        ? 0
        : Math.max(0, Math.min(1, ((x - start.x) * deltaX + (y - start.y) * deltaY) / segmentLength));
    return Math.hypot(x - (start.x + projection * deltaX), y - (start.y + projection * deltaY));
}

function scatterButtonPetals(start, end, speed) {
    if (targetPetals === 0) {
        return;
    }

    const radius = Math.min(96, 38 + speed * 12);
    const direction = Math.sign(end.x - start.x) || 1;
    [...rosePetals, ...landedRosePetals].forEach((petal) => {
        if (petal.hidden || !petal.classList.contains("is-landed") || petal.classList.contains("is-falling")) {
            return;
        }

        const bounds = petal.getBoundingClientRect();
        if (distanceToSwipeSegment(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, start, end) > radius) {
            return;
        }

        const drift = direction * (50 + Math.min(speed, 4) * 20 + Math.random() * 70);
        petal.style.setProperty("--void-drift", `${drift}px`);
        petal.style.setProperty("--void-spin", `${direction * (360 + Math.random() * 540)}deg`);
        petal.dataset.state = "scattering";
        petal.classList.add("is-falling");
    });
}

function updatePetalIntensity(value, save = true) {
    const intensity = Number(value);
    if (!Number.isFinite(intensity) || intensity < 0 || intensity > 100) {
        throw new Error("Petal intensity must be between 0 and 100.");
    }

    const visiblePetals = Math.round(MAX_PETALS * intensity / 100);
    if (petalIntensityInput) {
        petalIntensityInput.value = String(intensity);
    }
    if (petalIntensityValue) {
        petalIntensityValue.value = `${intensity}%`;
        petalIntensityValue.textContent = `${intensity}%`;
    }
    targetPetals = visiblePetals;
    const maxLandedPetals = Math.round(navigationLinks.length * MAX_PETALS_PER_BUTTON * visiblePetals / MAX_PETALS);
    [...landedRosePetals].slice(maxLandedPetals).forEach((petal) => {
        landedRosePetals.delete(petal);
        petal.remove();
    });

    rosePetals.forEach((petal, index) => {
        if (index >= visiblePetals) {
            petal.hidden = true;
        } else if (petal.hidden && petal.dataset.state === "landed") {
            petal.hidden = false;
        } else if (petal.hidden && petal.dataset.state !== "waiting") {
            restartRosePetal(petal);
        }
    });

    if (save) {
        localStorage.setItem("velvet-petal-intensity", String(intensity));
    }
}

function bounceTitleLetter(letter) {
    if (letter.dataset.bouncing === "true" || document.body.dataset.jelly === "off") {
        return;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        return;
    }
    if (typeof letter.animate !== "function") {
        return;
    }
    letter.dataset.bouncing = "true";
    const animation = letter.animate([
        { transform: "translate3d(0, 0, 0) scale(1, 1)" },
        { transform: "translate3d(0, -14px, 0) scale(0.95, 1.08)", offset: 0.42 },
        { transform: "translate3d(0, 0, 0) scale(1, 1)" }
    ], {
        duration: 300,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)"
    });
    animation.finished.finally(() => {
        delete letter.dataset.bouncing;
    });
}

function wrapHomeTitleLetters() {
    const title = petalTitle.textContent;
    petalTitle.parentElement.setAttribute("aria-label", title);
    const letters = [...title].map((character, index) => {
        const letter = document.createElement("span");
        letter.className = "title-letter";
        letter.textContent = character;
        letter.style.setProperty("--letter-delay", `${index * 45}ms`);
        letter.setAttribute("aria-hidden", "true");
        letter.addEventListener("pointerenter", () => bounceTitleLetter(letter));
        return letter;
    });
    petalTitle.replaceChildren(...letters);
}

function updateProxyHistoryButtons() {
    proxyBackButton.disabled = proxyHistoryIndex <= 0;
    proxyForwardButton.disabled = proxyHistoryIndex < 0 || proxyHistoryIndex >= proxyHistory.length - 1;
    proxyReloadButton.disabled = proxyHistoryIndex < 0;
}

function loadClassicScript(source) {
    if (loadedScripts.has(source)) {
        return loadedScripts.get(source);
    }

    const script = document.createElement("script");
    script.src = source;
    const loading = new Promise((resolve, reject) => {
        script.addEventListener("load", resolve, { once: true });
        script.addEventListener("error", () => {
            script.remove();
            reject(new Error(`Could not load ${source}. Check the file and your internet connection.`));
        }, { once: true });
    });

    loadedScripts.set(source, loading);
    document.head.append(script);
    return loading.catch((error) => {
        loadedScripts.delete(source);
        throw error;
    });
}

async function startProxy() {
    if (!window.isSecureContext || !("serviceWorker" in navigator)) {
        throw new Error("The proxy needs a secure site. Open Velvet over HTTPS or from http://localhost.");
    }

    setProxyStatus("Loading Scramjet…");
    await loadClassicScript("/scramjet/scramjet.js");
    await loadClassicScript("/controller/controller.api.js");
    await loadClassicScript("https://cdn.jsdelivr.net/npm/@mercuryworkshop/epoxy-transport@3.0.1/dist/index.js");

    setProxyStatus("Starting the proxy service…");
    const registration = await navigator.serviceWorker.register("/sw.js");
    const readyRegistration = await navigator.serviceWorker.ready;
    const serviceworker = navigator.serviceWorker.controller
        ?? registration.active
        ?? readyRegistration.active;

    if (!serviceworker) {
        throw new Error("The proxy service did not start. Reload the page and try again.");
    }

    const EpoxyTransport = window.EpoxyTransport?.default;
    const Controller = window.$scramjetController?.Controller;
    const scramjetConfig = window.$scramjet?.defaultConfig;

    if (!EpoxyTransport || !Controller || !scramjetConfig) {
        throw new Error("A Scramjet library did not load correctly. Check the browser console.");
    }

    const transport = new EpoxyTransport({
        wisp: "wss://wisp.mercurywork.shop/"
    });
    await transport.init();

    proxyController = new Controller({
        serviceworker,
        transport,
        scramjetConfig
    });
    await proxyController.wait();

    proxyFrame = proxyController.createFrame(proxyIframe);
    setProxyStatus("Ready. Enter a website address to browse.");
}

function initializeProxy() {
    if (proxyFrame) {
        return Promise.resolve(true);
    }

    if (proxyInitialization) {
        return proxyInitialization;
    }

    proxyInitialization = startProxy()
        .then(() => true)
        .catch((error) => {
            console.error("Scramjet failed to initialize:", error);
            setProxyStatus(error.message || "The proxy could not start. Check the browser console.", true);
            return false;
        })
        .finally(() => {
            proxyInitialization = null;
        });

    return proxyInitialization;
}

function getProxyUrl() {
    const value = proxyUrlInput.value.trim();
    if (!value) {
        throw new Error("Enter a website address first.");
    }

    const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(value);
    if (!hasScheme && !/^(localhost|(?:[\w-]+\.)+[a-z]{2,}|(?:\d{1,3}\.){3}\d{1,3})(:\d+)?(?:[/?#].*)?$/i.test(value)) {
        return new URL(`https://www.google.com/search?q=${encodeURIComponent(value)}`);
    }

    const url = new URL(hasScheme ? value : `https://${value}`);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error("Only HTTP and HTTPS websites can be opened.");
    }

    return url;
}

async function navigateToProxy(url, addToHistory = true) {
    if (!await initializeProxy()) {
        return false;
    }

    if (addToHistory) {
        proxyHistory = proxyHistory.slice(0, proxyHistoryIndex + 1);
        if (proxyHistory.at(-1) !== url.href) {
            proxyHistory.push(url.href);
        }
        proxyHistoryIndex = proxyHistory.length - 1;
    }

    proxyUrlInput.value = url.href;
    proxyFrame.go(url.href);
    updateProxyHistoryButtons();
    setProxyStatus(`Opened ${url.hostname}.`);
    return true;
}

async function navigateProxy(event) {
    event?.preventDefault();

    try {
        const url = getProxyUrl();
        await navigateToProxy(url);
    } catch (error) {
        setProxyStatus(error.message || "That address could not be opened.", true);
    }
}

function updateMediaFrameStatus() {
    const bodyText = mediaFrameElement.contentDocument?.body?.textContent?.trim() ?? "";
    if (bodyText.startsWith("Internal Service Worker Error:")) {
        mediaViewerStatus.textContent = "Scramjet couldn't connect to this site. Go back and try again later.";
        mediaViewerStatus.dataset.error = "true";
        return;
    }

    mediaViewerStatus.textContent = "";
    mediaViewerStatus.dataset.error = "false";
}

async function openMediaSite(button) {
    const url = new URL(button.dataset.mediaUrl);
    const label = button.textContent.trim();
    mediaViewer.hidden = false;
    mediaCategoryList.hidden = true;
    mainContent.classList.add("media-viewer-mode");
    mediaFrameElement.title = label;
    mediaViewerStatus.textContent = "";
    mediaViewerStatus.dataset.error = "false";

    if (!await initializeProxy()) {
        mediaViewerStatus.textContent = proxyStatus.textContent;
        mediaViewerStatus.dataset.error = "true";
        return;
    }

    try {
        mediaFrame ??= proxyController.createFrame(mediaFrameElement);
        mediaFrame.go(url.href);
        mediaViewerStatus.textContent = "";
    } catch (error) {
        console.error("Could not open media site in Scramjet:", error);
        mediaViewerStatus.textContent = error.message || `Could not open ${label}.`;
        mediaViewerStatus.dataset.error = "true";
    }
}

async function moveProxyHistory(direction) {
    const nextIndex = proxyHistoryIndex + direction;
    if (nextIndex < 0 || nextIndex >= proxyHistory.length) {
        return;
    }

    proxyHistoryIndex = nextIndex;
    const url = new URL(proxyHistory[proxyHistoryIndex]);
    proxyUrlInput.value = url.href;
    if (await navigateToProxy(url, false)) {
        setProxyStatus(`Opened ${url.hostname}.`);
    }
}

async function toggleProxyFullscreen() {
    try {
        if (document.fullscreenElement === proxyStage) {
            await document.exitFullscreen();
        } else if (proxyStage.requestFullscreen) {
            await proxyStage.requestFullscreen();
        } else {
            throw new Error("Fullscreen is not supported by this browser.");
        }
    } catch (error) {
        console.error("Could not change proxy fullscreen mode:", error);
        setProxyStatus(error.message || "Could not change fullscreen mode.", true);
    }
}

function updateProxyFullscreenButton() {
    const fullscreen = document.fullscreenElement === proxyStage;
    const label = fullscreen ? "Exit fullscreen" : "Enter fullscreen";
    proxyFullscreenButton.setAttribute("aria-label", label);
    proxyFullscreenButton.title = label;
    proxyFullscreenButton.querySelector("span").textContent = fullscreen ? "⤢" : "⛶";
}

function renderGames(query = "") {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const gameById = new Map(gamesCatalog.map((game) => [game.id, game]));
    const filterLabels = {
        all: { singular: "game", plural: "games" },
        favorites: { singular: "favorite", plural: "favorites" },
        recent: { singular: "recently played game", plural: "recently played games" }
    };
    const filterLabel = filterLabels[activeGameFilter] || filterLabels.all;
    const labelForCount = (count) => count === 1 ? filterLabel.singular : filterLabel.plural;
    const candidateGames = activeGameFilter === "favorites"
        ? gamesCatalog.filter((game) => favoriteGameIds.has(game.id))
        : activeGameFilter === "recent"
            ? recentGameIds.map((id) => gameById.get(id)).filter(Boolean)
            : gamesCatalog;
    const filteredGames = candidateGames.filter((game) =>
        game.name.toLocaleLowerCase().includes(normalizedQuery)
    );

    gamesGrid.replaceChildren();
    setGamesStatus(normalizedQuery
        ? `Showing ${filteredGames.length} ${labelForCount(filteredGames.length)} of ${candidateGames.length} ${labelForCount(candidateGames.length)}`
        : `${candidateGames.length} ${labelForCount(candidateGames.length)}`);
    gameFilterButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.gameFilter === activeGameFilter));
    });

    if (filteredGames.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "games-empty rose-glass";
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "games-empty-message";
        if (normalizedQuery) {
            emptyMessage.textContent = `No ${filterLabel.plural} match "${query.trim()}". Try another title.`;
        } else if (activeGameFilter === "favorites") {
            emptyMessage.textContent = "No favorites yet. Click Favorite on a game to save it here.";
        } else if (activeGameFilter === "recent") {
            emptyMessage.textContent = "No recently played games yet. Start a game to build your history.";
        } else {
            emptyMessage.textContent = "No games are available right now.";
        }
        emptyState.append(emptyMessage);

        if (normalizedQuery || activeGameFilter !== "all") {
            const emptyAction = document.createElement("button");
            emptyAction.className = "game-action";
            emptyAction.type = "button";
            emptyAction.textContent = normalizedQuery ? "Clear search" : "Browse all games";
            emptyAction.addEventListener("click", () => {
                if (normalizedQuery) {
                    gamesSearch.value = "";
                } else {
                    activeGameFilter = "all";
                }
                renderGames(gamesSearch.value);
            });
            emptyState.append(emptyAction);
        }

        gamesGrid.append(emptyState);
        return;
    }

    const fragment = document.createDocumentFragment();
    filteredGames.forEach((game) => {
        const card = document.createElement("article");
        card.className = "game-card rose-glass";

        if (game.icon) {
            const art = document.createElement("div");
            art.className = "game-card-art";
            const image = document.createElement("img");
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            image.src = game.icon;
            image.addEventListener("error", () => {
                art.remove();
            }, { once: true });
            art.append(image);
            card.append(art);
        }

        const body = document.createElement("div");
        body.className = "game-card-body";

        const title = document.createElement("h2");
        title.textContent = game.name;

        const actions = document.createElement("div");
        actions.className = "game-card-actions";

        const playButton = document.createElement("button");
        playButton.className = "game-play";
        playButton.type = "button";
        playButton.textContent = "Play";
        playButton.setAttribute("aria-label", `Play ${game.name}`);
        playButton.addEventListener("click", () => openGame(game));

        const favoriteButton = document.createElement("button");
        const isFavorite = favoriteGameIds.has(game.id);
        favoriteButton.className = "game-favorite";
        favoriteButton.type = "button";
        favoriteButton.textContent = isFavorite ? "Favorited" : "Favorite";
        favoriteButton.setAttribute("aria-pressed", String(isFavorite));
        favoriteButton.setAttribute(
            "aria-label",
            `${isFavorite ? "Remove" : "Add"} ${game.name} ${isFavorite ? "from" : "to"} favorites`
        );
        favoriteButton.addEventListener("click", () => toggleGameFavorite(game));

        actions.append(playButton, favoriteButton);
        body.append(title, actions);
        card.append(body);
        fragment.append(card);
    });
    gamesGrid.append(fragment);
}

function setGamesStatus(message, state = "ready") {
    gamesStatusMessage = message;
    gamesStatusState = state;
    gamesStatus.textContent = [message, ...gamesPreferenceWarnings].filter(Boolean).join(" ");
    gamesStatus.dataset.state = state;
    gamesRetryButton.hidden = state !== "error";
}

function restoreGameIds(storageKey, label, validGameIds) {
    const storedIds = localStorage.getItem(storageKey);
    if (storedIds === null) {
        return [];
    }

    try {
        const parsedIds = JSON.parse(storedIds);
        if (!Array.isArray(parsedIds) || parsedIds.some((id) => typeof id !== "string")) {
            throw new TypeError("Saved game IDs are not a list of strings.");
        }
        return [...new Set(parsedIds.filter((id) => validGameIds.has(id)))];
    } catch (error) {
        console.error(`Could not restore saved ${label}:`, error);
        gamesPreferenceWarnings.add(`Saved ${label} were invalid and have been cleared.`);
        localStorage.removeItem(storageKey);
        return [];
    }
}

function saveGameIds(storageKey, ids, label) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(ids));
    } catch (error) {
        console.error(`Could not save ${label}:`, error);
        gamesPreferenceWarnings.add(`${label} could not be saved and may not persist after reload.`);
        setGamesStatus(gamesStatusMessage, "warning");
    }
}

function toggleGameFavorite(game) {
    if (favoriteGameIds.has(game.id)) {
        favoriteGameIds.delete(game.id);
    } else {
        favoriteGameIds.add(game.id);
    }
    saveGameIds(FAVORITE_GAMES_KEY, [...favoriteGameIds], "favorites");
    renderGames(gamesSearch.value);
}

function recordRecentlyPlayed(game) {
    recentGameIds = [game.id, ...recentGameIds.filter((id) => id !== game.id)].slice(0, MAX_RECENT_GAMES);
    saveGameIds(RECENT_GAMES_KEY, recentGameIds, "recently played games");
}

function resolveSeraphAsset(path) {
    const baseUrl = new URL(`${SERAPH_BASE}/`);
    const assetUrl = new URL(path.replace(/^\/+/, ""), baseUrl);
    if (assetUrl.origin !== baseUrl.origin || !assetUrl.pathname.startsWith(baseUrl.pathname)) {
        throw new Error("The Seraph catalog contains an asset outside its CDN path.");
    }
    return assetUrl.href;
}

async function loadSeraphGames() {
    const response = await fetch(`${SERAPH_BASE}/seraph.json`, { credentials: "omit" });
    if (!response.ok) {
        throw new Error(`Could not load the Seraph catalog (HTTP ${response.status}).`);
    }

    const entries = await response.json();
    if (!Array.isArray(entries)) {
        throw new Error("The Seraph catalog has an unexpected format.");
    }

    const seenGameIds = new Set();
    return entries.map((entry, index) => {
        if (
            typeof entry.name !== "string"
            || !entry.name.trim()
            || typeof entry.url !== "string"
            || !entry.url.trim()
            || (entry.img != null && typeof entry.img !== "string")
        ) {
            throw new Error(`Seraph game entry ${index + 1} is missing a name, URL, or valid cover path.`);
        }

        const name = entry.name.trim();
        const url = resolveSeraphAsset(entry.url.trim());
        const id = `${name.toLocaleLowerCase()}|${url}`;
        if (seenGameIds.has(id)) {
            throw new Error(`Seraph game entry ${index + 1} has a duplicate name and URL.`);
        }
        seenGameIds.add(id);

        const coverPath = entry.img?.trim() || "";
        const hasCover = coverPath && !/(^|\/)placeholder\.png(?:[?#]|$)/i.test(coverPath);
        let playUrl = "";
        if (typeof entry.playUrl === "string" && entry.playUrl.trim()) {
            try {
                const parsedPlayUrl = new URL(entry.playUrl.trim());
                if (parsedPlayUrl.protocol === "http:" || parsedPlayUrl.protocol === "https:") {
                    playUrl = parsedPlayUrl.href;
                }
            } catch {
                playUrl = "";
            }
        }
        return {
            id,
            name,
            url,
            playUrl,
            icon: hasCover ? resolveSeraphAsset(coverPath) : ""
        };
    });
}

function loadGames() {
    if (gamesLoaded) {
        renderGames(gamesSearch.value);
        return Promise.resolve();
    }

    if (gamesLoading) {
        return gamesLoading;
    }

    setGamesStatus("Loading games…", "loading");
    gamesSearch.disabled = true;
    gameFilterButtons.forEach((button) => {
        button.disabled = true;
    });
    gamesLoading = loadSeraphGames()
        .then((games) => {
            gamesCatalog = games;
            const validGameIds = new Set(gamesCatalog.map((game) => game.id));
            favoriteGameIds = new Set(restoreGameIds(FAVORITE_GAMES_KEY, "favorites", validGameIds));
            recentGameIds = restoreGameIds(RECENT_GAMES_KEY, "recently played games", validGameIds)
                .slice(0, MAX_RECENT_GAMES);
            gamesLoaded = true;
            gamesSearch.disabled = false;
            gamesSearch.placeholder = `Search ${gamesCatalog.length} games...`;
            gameFilterButtons.forEach((button) => {
                button.disabled = false;
            });
            renderGames(gamesSearch.value);
        })
        .catch((error) => {
            console.error("Could not load the games catalog:", error);
            setGamesStatus(`Could not load the games catalog. ${error.message || "Please try again."}`, "error");
        })
        .finally(() => {
            gamesLoading = null;
        });

    return gamesLoading;
}

function injectBaseTag(html, baseUrl) {
    const escapedBaseUrl = baseUrl.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
    const baseTag = `<base href="${escapedBaseUrl}">`;
    if (/<head\b[^>]*>/i.test(html)) {
        return html.replace(/<head\b[^>]*>/i, (match) => `${match}${baseTag}`);
    }
    if (/<html\b[^>]*>/i.test(html)) {
        return html.replace(/<html\b[^>]*>/i, (match) => `${match}<head>${baseTag}</head>`);
    }
    return `${baseTag}${html}`;
}

async function openGame(game) {
    const requestId = ++gameLoadRequestId;
    recordRecentlyPlayed(game);
    selectedGameName.textContent = game.name;
    gameFrame.title = `${game.name} game`;
    gamePlayer.hidden = false;
    gamePlayer.scrollIntoView({ behavior: "smooth", block: "start" });

    if (game.playUrl) {
        gameFrame.removeAttribute("srcdoc");
        gameFrame.src = game.playUrl;
        return;
    }

    gameFrame.removeAttribute("srcdoc");
    gameFrame.src = "about:blank";
    setGamesStatus(`Loading ${game.name}…`, "loading");

    try {
        const response = await fetch(game.url, { credentials: "omit" });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const html = await response.text();
        if (requestId !== gameLoadRequestId) {
            return;
        }
        const baseUrl = new URL("./", game.url).href;
        gameFrame.srcdoc = injectBaseTag(html, baseUrl);
        setGamesStatus(`Playing ${game.name}`, "ready");
    } catch (error) {
        if (requestId !== gameLoadRequestId) {
            return;
        }
        console.error(`Could not load ${game.name}:`, error);
        setGamesStatus(`Could not load ${game.name}. ${error.message || "Please try again."}`, "error");
    }
}

function closeGame() {
    gameLoadRequestId += 1;
    if (document.fullscreenElement === gamePlayer) {
        void document.exitFullscreen();
    }
    gameFrame.removeAttribute("srcdoc");
    gameFrame.src = "about:blank";
    gamePlayer.hidden = true;
}

async function toggleGameFullscreen() {
    try {
        if (document.fullscreenElement === gamePlayer) {
            await document.exitFullscreen();
        } else {
            await gamePlayer.requestFullscreen();
        }
    } catch (error) {
        console.error("Could not change game fullscreen mode:", error);
    }
}

proxyForm.addEventListener("submit", navigateProxy);
mediaFrameElement.addEventListener("load", updateMediaFrameStatus);
mediaCategoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        void openMediaSite(button);
    });
});
mediaBackButton.addEventListener("click", () => {
    mediaViewer.hidden = true;
    mediaCategoryList.hidden = false;
    mainContent.classList.remove("media-viewer-mode");
});
navigationToggle.addEventListener("click", () => {
    if (!navigationDock.classList.contains("is-minimized")) {
        navigationBar.style.setProperty("--navigation-expanded-width", `${navigationBar.getBoundingClientRect().width}px`);
    }
    const minimized = navigationDock.classList.toggle("is-minimized");
    const label = minimized ? "Expand navigation" : "Minimize navigation";
    navigationToggle.setAttribute("aria-expanded", String(!minimized));
    navigationToggle.setAttribute("aria-label", label);
    navigationToggle.title = label;
});
navigationBar.addEventListener("transitionend", (event) => {
    if (event.propertyName === "width" && !navigationDock.classList.contains("is-minimized")) {
        navigationBar.style.removeProperty("--navigation-expanded-width");
    }
});
homeSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = homeSearchInput.value.trim();
    if (!query) {
        homeSearchHint.textContent = "Type a search or website to get started.";
        homeSearchInput.focus();
        return;
    }

    homeSearchHint.textContent = "Opening your search in the proxy…";
    proxyUrlInput.value = query;
    window.location.hash = "proxy";
    void navigateProxy();
});
homeSearchInput.addEventListener("input", () => {
    homeSearchHint.textContent = "Searches open in the built-in proxy.";
});
proxyHomeButton.addEventListener("click", () => {
    void navigateToProxy(new URL("https://www.google.com/"));
});
proxyBackButton.addEventListener("click", () => {
    void moveProxyHistory(-1);
});
proxyForwardButton.addEventListener("click", () => {
    void moveProxyHistory(1);
});
proxyReloadButton.addEventListener("click", () => {
    if (proxyHistoryIndex < 0) {
        return;
    }
    const url = new URL(proxyHistory[proxyHistoryIndex]);
    proxyUrlInput.value = url.href;
    proxyFrame.go(url.href);
    setProxyStatus(`Reloaded ${url.hostname}.`);
});
proxyFullscreenButton.addEventListener("click", toggleProxyFullscreen);
document.addEventListener("fullscreenchange", updateProxyFullscreenButton);
gamesSearch.addEventListener("input", () => {
    if (gamesLoaded) {
        renderGames(gamesSearch.value);
    }
});
gameFilterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        activeGameFilter = button.dataset.gameFilter;
        renderGames(gamesSearch.value);
    });
});
gamesRetryButton.addEventListener("click", () => {
    void loadGames();
});
gameFullscreenButton.addEventListener("click", toggleGameFullscreen);
gameCloseButton.addEventListener("click", closeGame);
function updateJellyIntensity(value, save = true) {
    const intensity = Number(value);
    if (!Number.isFinite(intensity) || intensity < 0 || intensity > 100) {
        return;
    }

    const amount = intensity / 100;
    const rootStyle = document.documentElement.style;
    if (jellyIntensityInput) {
        jellyIntensityInput.value = String(intensity);
    }
    if (jellyIntensityValue) {
        jellyIntensityValue.value = `${intensity}%`;
        jellyIntensityValue.textContent = `${intensity}%`;
    }

    document.body.dataset.jelly = intensity === 0 ? "off" : "on";
    rootStyle.setProperty("--jelly-amount", amount.toFixed(2));
    rootStyle.setProperty("--jelly-duration", `${(0.32 + amount * 0.36).toFixed(2)}s`);
    rootStyle.setProperty("--jelly-press-x", (1 + amount * 0.1).toFixed(3));
    rootStyle.setProperty("--jelly-press-y", (1 - amount * 0.12).toFixed(3));
    rootStyle.setProperty("--jelly-hover-scale", (1 + amount * 0.045).toFixed(3));
    const overshoot = (1 + amount * 0.78).toFixed(2);
    rootStyle.setProperty("--jelly-ease", intensity === 0
        ? "cubic-bezier(0.25, 0.8, 0.25, 1)"
        : `cubic-bezier(0.34, ${overshoot}, 0.64, 1)`);

    if (save) {
        localStorage.setItem("velvet-jelly-intensity", String(intensity));
    }
}

const jellyPopSelector = ".game-card, .game-play, .game-action, .game-favorite, .bottom-bar-link, .navigation-toggle, .social-link, .home-search button, .proxy-button, .theme-choice, .chat-send-button, .petal-options input";

function triggerJellyPop(element) {
    if (!element || document.body.dataset.jelly === "off") {
        return;
    }
    const amount = Number(document.documentElement.style.getPropertyValue("--jelly-amount")) || 0.7;
    if (typeof element.animate === "function") {
        element.animate([
            { transform: "scale(1, 1)" },
            { transform: `scale(${(1 + 0.11 * amount).toFixed(3)}, ${(1 - 0.1 * amount).toFixed(3)})`, offset: 0.22 },
            { transform: `scale(${(1 - 0.065 * amount).toFixed(3)}, ${(1 + 0.075 * amount).toFixed(3)})`, offset: 0.44 },
            { transform: `scale(${(1 + 0.038 * amount).toFixed(3)}, ${(1 - 0.036 * amount).toFixed(3)})`, offset: 0.66 },
            { transform: `scale(${(1 - 0.015 * amount).toFixed(3)}, ${(1 + 0.016 * amount).toFixed(3)})`, offset: 0.84 },
            { transform: "scale(1, 1)" }
        ], {
            duration: Math.round(320 + amount * 360),
            easing: "cubic-bezier(0.22, 1, 0.36, 1)"
        });
    }
}

// Lightweight live canvas background (Rain, Fireflies, Aurora waves)
const ambientBgCtx = ambientBgCanvas?.getContext("2d", { alpha: true }) || null;
let ambientBgMode = "rain";
let ambientBgIntensity = 60;
let ambientBgFrame = 0;
let ambientBgWidth = 0;
let ambientBgHeight = 0;
let ambientBgDpr = 1;
let ambientBgAccent = "#ff9db5";
let ambientBgAccentDark = "#a92d4e";
let ambientBgParticles = [];
let ambientBgRipples = [];
let ambientBgTime = 0;
let ambientBgLastTime = 0;

function refreshAmbientBgColors() {
    const styles = getComputedStyle(document.body);
    ambientBgAccent = styles.getPropertyValue("--accent").trim() || "#ff9db5";
    ambientBgAccentDark = styles.getPropertyValue("--accent-dark").trim() || "#a92d4e";
}

function resizeAmbientBg() {
    if (!ambientBgCanvas || !ambientBgCtx) {
        return;
    }
    ambientBgDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    ambientBgWidth = window.innerWidth;
    ambientBgHeight = window.innerHeight;
    ambientBgCanvas.width = Math.round(ambientBgWidth * ambientBgDpr);
    ambientBgCanvas.height = Math.round(ambientBgHeight * ambientBgDpr);
    ambientBgCtx.setTransform(ambientBgDpr, 0, 0, ambientBgDpr, 0, 0);
    seedAmbientBgParticles();
}

function seedAmbientBgParticles() {
    ambientBgRipples = [];
    const density = ambientBgIntensity / 100;
    if (ambientBgMode === "rain") {
        const count = Math.round(density * 110);
        ambientBgParticles = Array.from({ length: count }, () => ({
            x: Math.random() * ambientBgWidth,
            y: Math.random() * ambientBgHeight,
            len: 12 + Math.random() * 18,
            speed: 520 + Math.random() * 380,
            alpha: 0.14 + Math.random() * 0.24
        }));
    } else if (ambientBgMode === "fireflies") {
        const count = Math.round(density * 52);
        ambientBgParticles = Array.from({ length: count }, () => ({
            x: Math.random() * ambientBgWidth,
            y: Math.random() * ambientBgHeight,
            r: 1.4 + Math.random() * 2.6,
            vx: (Math.random() - 0.5) * 26,
            vy: -10 - Math.random() * 22,
            phase: Math.random() * Math.PI * 2,
            twinkle: 1.2 + Math.random() * 1.8
        }));
    } else {
        ambientBgParticles = [];
    }
}

function stopAmbientBg() {
    if (ambientBgFrame) {
        cancelAnimationFrame(ambientBgFrame);
        ambientBgFrame = 0;
    }
    ambientBgCtx?.clearRect(0, 0, ambientBgWidth, ambientBgHeight);
}

function drawAmbientBgFrame(now) {
    ambientBgFrame = 0;
    if (document.hidden || !ambientBgCtx || ambientBgMode === "none" || ambientBgIntensity <= 0) {
        return;
    }

    const dt = ambientBgLastTime ? Math.min((now - ambientBgLastTime) / 1000, 0.05) : 0.016;
    ambientBgLastTime = now;
    ambientBgTime += dt;
    const strength = ambientBgIntensity / 100;

    ambientBgCtx.clearRect(0, 0, ambientBgWidth, ambientBgHeight);

    if (ambientBgMode === "rain") {
        ambientBgCtx.strokeStyle = ambientBgAccent;
        ambientBgCtx.lineWidth = 1.1;
        ambientBgCtx.lineCap = "round";
        for (let i = 0; i < ambientBgParticles.length; i += 1) {
            const drop = ambientBgParticles[i];
            drop.y += drop.speed * dt;
            drop.x += drop.speed * 0.14 * dt;
            if (drop.y > ambientBgHeight) {
                if (ambientBgRipples.length < 18 && Math.random() < 0.32) {
                    ambientBgRipples.push({
                        x: Math.max(0, Math.min(ambientBgWidth, drop.x)),
                        y: ambientBgHeight - 6 - Math.random() * 24,
                        r: 1,
                        maxR: 12 + Math.random() * 14,
                        alpha: 0.28 * strength
                    });
                }
                drop.y = -drop.len - Math.random() * 60;
                drop.x = Math.random() * ambientBgWidth - 40;
            }
            ambientBgCtx.globalAlpha = drop.alpha * (0.55 + strength * 0.45);
            ambientBgCtx.beginPath();
            ambientBgCtx.moveTo(drop.x, drop.y);
            ambientBgCtx.lineTo(drop.x - drop.len * 0.14, drop.y - drop.len);
            ambientBgCtx.stroke();
        }
        for (let i = ambientBgRipples.length - 1; i >= 0; i -= 1) {
            const ripple = ambientBgRipples[i];
            ripple.r += 34 * dt;
            ripple.alpha -= 0.42 * dt;
            if (ripple.alpha <= 0 || ripple.r >= ripple.maxR) {
                ambientBgRipples.splice(i, 1);
                continue;
            }
            ambientBgCtx.globalAlpha = ripple.alpha;
            ambientBgCtx.beginPath();
            ambientBgCtx.ellipse(ripple.x, ripple.y, ripple.r, ripple.r * 0.32, 0, 0, Math.PI * 2);
            ambientBgCtx.stroke();
        }
        ambientBgCtx.globalAlpha = 1;
    } else if (ambientBgMode === "fireflies") {
        ambientBgCtx.fillStyle = ambientBgAccent;
        for (let i = 0; i < ambientBgParticles.length; i += 1) {
            const orb = ambientBgParticles[i];
            orb.x += (orb.vx + Math.sin(ambientBgTime * 0.9 + orb.phase) * 14) * dt;
            orb.y += orb.vy * dt;
            if (orb.y < -12) {
                orb.y = ambientBgHeight + 12;
                orb.x = Math.random() * ambientBgWidth;
            }
            if (orb.x < -12) {
                orb.x = ambientBgWidth + 12;
            } else if (orb.x > ambientBgWidth + 12) {
                orb.x = -12;
            }
            const pulse = 0.45 + 0.55 * Math.sin(ambientBgTime * orb.twinkle + orb.phase);
            ambientBgCtx.globalAlpha = (0.14 + pulse * 0.46) * (0.45 + strength * 0.55);
            ambientBgCtx.beginPath();
            ambientBgCtx.arc(orb.x, orb.y, orb.r * (0.85 + pulse * 0.3), 0, Math.PI * 2);
            ambientBgCtx.fill();
            ambientBgCtx.globalAlpha = (0.06 + pulse * 0.14) * strength;
            ambientBgCtx.beginPath();
            ambientBgCtx.arc(orb.x, orb.y, orb.r * 3.1, 0, Math.PI * 2);
            ambientBgCtx.fill();
        }
        ambientBgCtx.globalAlpha = 1;
    } else if (ambientBgMode === "aurora") {
        const ribbons = 3;
        const step = Math.max(24, Math.round(ambientBgWidth / 48));
        for (let r = 0; r < ribbons; r += 1) {
            const baseY = ambientBgHeight * (0.24 + r * 0.24);
            const amp = (28 + r * 14) * (0.5 + strength * 0.65);
            ambientBgCtx.fillStyle = r % 2 === 0 ? ambientBgAccent : ambientBgAccentDark;
            ambientBgCtx.globalAlpha = (0.06 + r * 0.015) * (0.45 + strength * 0.75);
            ambientBgCtx.beginPath();
            ambientBgCtx.moveTo(0, ambientBgHeight);
            for (let x = 0; x <= ambientBgWidth + step; x += step) {
                const wave = Math.sin(x * 0.0028 + ambientBgTime * (0.45 + r * 0.12) + r * 1.8) * amp
                    + Math.cos(x * 0.0052 - ambientBgTime * 0.3 + r) * (amp * 0.35);
                ambientBgCtx.lineTo(x, baseY + wave);
            }
            ambientBgCtx.lineTo(ambientBgWidth, ambientBgHeight);
            ambientBgCtx.closePath();
            ambientBgCtx.fill();
        }
        ambientBgCtx.globalAlpha = 1;
    }

    ambientBgFrame = requestAnimationFrame(drawAmbientBgFrame);
}

function startAmbientBg() {
    if (!ambientBgCtx || document.hidden || ambientBgMode === "none" || ambientBgMode === "petals" || ambientBgIntensity <= 0) {
        stopAmbientBg();
        return;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        stopAmbientBg();
        return;
    }
    if (!ambientBgFrame) {
        ambientBgLastTime = 0;
        ambientBgFrame = requestAnimationFrame(drawAmbientBgFrame);
    }
}

function updateAmbientBg(mode, intensity, save = true) {
    const allowedModes = new Set(["none", "petals", "rain", "fireflies", "aurora"]);
    ambientBgMode = allowedModes.has(mode) ? mode : "rain";
    const numericIntensity = Number(intensity);
    ambientBgIntensity = Number.isFinite(numericIntensity) && numericIntensity >= 0 && numericIntensity <= 100
        ? Math.round(numericIntensity / 5) * 5
        : 60;

    if (ambientBgModeSelect) {
        ambientBgModeSelect.value = ambientBgMode;
    }
    if (ambientBgIntensityInput) {
        ambientBgIntensityInput.value = String(ambientBgIntensity);
    }
    if (ambientBgIntensityValue) {
        ambientBgIntensityValue.value = `${ambientBgIntensity}%`;
        ambientBgIntensityValue.textContent = `${ambientBgIntensity}%`;
    }

    if (save) {
        localStorage.setItem("velvet-bg-mode", ambientBgMode);
        localStorage.setItem("velvet-bg-intensity", String(ambientBgIntensity));
    }

    if (ambientBgMode === "petals") {
        stopAmbientBg();
        updatePetalIntensity(ambientBgIntensity, false);
        return;
    }

    updatePetalIntensity(0, false);
    refreshAmbientBgColors();
    seedAmbientBgParticles();
    startAmbientBg();
}

ambientBgModeSelect?.addEventListener("change", () => {
    updateAmbientBg(ambientBgModeSelect.value, ambientBgIntensity);
});
ambientBgIntensityInput?.addEventListener("input", () => {
    updateAmbientBg(ambientBgMode, ambientBgIntensityInput.value);
});
window.addEventListener("resize", resizeAmbientBg, { passive: true });
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        stopAmbientBg();
    } else {
        startAmbientBg();
    }
});

petalIntensityInput?.addEventListener("input", () => {
    updatePetalIntensity(petalIntensityInput.value);
});
jellyIntensityInput?.addEventListener("input", () => {
    updateJellyIntensity(jellyIntensityInput.value);
});
document.addEventListener("pointerdown", (event) => {
    const target = event.target.closest(jellyPopSelector);
    if (target) {
        triggerJellyPop(target);
    }
}, { passive: true });
chatForm?.addEventListener("submit", sendChatMessage);

let pendingPointerEvent = null;
let pointerMoveFrame = 0;

function flushPointerMove() {
    pointerMoveFrame = 0;
    const event = pendingPointerEvent;
    pendingPointerEvent = null;
    if (!event) {
        return;
    }

    const hoveredDockList = event.target.closest(".social-link-list, .bottom-bar-list");
    if (hoveredDockList) {
        const links = [...hoveredDockList.querySelectorAll(".social-link, .bottom-bar-link")];
        const measurements = links.map((link) => ({
            link,
            bounds: link.getBoundingClientRect(),
            width: link.offsetWidth
        }));
        hoveredDockList.classList.add("is-magnifying");
        measurements.forEach(({ link, bounds, width }) => {
            const distance = Math.hypot(
                event.clientX - (bounds.left + bounds.width / 2),
                event.clientY - (bounds.top + bounds.height / 2)
            );
            const scale = 1 + 0.5 * Math.max(0, 1 - distance / 200);
            const extraSpace = width * (scale - 1);
            link.style.setProperty("--dock-scale", scale.toFixed(3));
            link.style.setProperty("--dock-gap", `${(extraSpace / 2).toFixed(2)}px`);
            link.style.zIndex = String(Math.round(scale * 100));
        });
    }

    const control = event.target.closest(hoverEffectSelector);
    if (!control) {
        return;
    }

    const bounds = control.getBoundingClientRect();
    control.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
    control.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
}

document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") {
        return;
    }

    pendingPointerEvent = event;
    if (!pointerMoveFrame) {
        pointerMoveFrame = requestAnimationFrame(flushPointerMove);
    }
}, { passive: true });

document.addEventListener("pointerdown", (event) => {
    lastPetalSwipe = {
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
        pointerId: event.pointerId,
        didSwipe: false
    };
});

document.addEventListener("pointermove", (event) => {
    if (!lastPetalSwipe || lastPetalSwipe.pointerId !== event.pointerId) {
        return;
    }
    if (event.pointerType === "mouse" && event.buttons === 0) {
        lastPetalSwipe = null;
        return;
    }

    const nextPoint = { x: event.clientX, y: event.clientY };
    const now = performance.now();
    const distance = Math.hypot(nextPoint.x - lastPetalSwipe.x, nextPoint.y - lastPetalSwipe.y);
    const elapsed = Math.max(now - lastPetalSwipe.time, 1);
    const speed = distance / elapsed;
    const didSwipe = lastPetalSwipe.didSwipe || (distance >= 30 && speed >= 0.6);
    if (distance >= 30 && speed >= 0.6) {
        scatterButtonPetals(lastPetalSwipe, nextPoint, speed);
    }

    lastPetalSwipe = { ...nextPoint, time: now, pointerId: event.pointerId, didSwipe };
});

document.addEventListener("pointerup", (event) => {
    if (lastPetalSwipe?.pointerId === event.pointerId && lastPetalSwipe.didSwipe) {
        const suppressUntil = performance.now() + 500;
        suppressNavigationClickUntil = suppressUntil;
        window.setTimeout(() => {
            if (suppressNavigationClickUntil === suppressUntil) {
                suppressNavigationClickUntil = 0;
            }
        }, 500);
    }
    lastPetalSwipe = null;
});
document.addEventListener("pointercancel", () => {
    lastPetalSwipe = null;
});

dockLists.forEach((dockList) => {
    dockList.addEventListener("pointerleave", () => {
        dockList.classList.remove("is-magnifying");
        dockList.querySelectorAll(".social-link, .bottom-bar-link").forEach((link) => {
            link.style.removeProperty("--dock-scale");
            link.style.removeProperty("--dock-gap");
            link.style.removeProperty("z-index");
        });
    });
});

document.addEventListener("click", (event) => {
    if (performance.now() < suppressNavigationClickUntil && event.target.closest(".bottom-bar-link")) {
        event.preventDefault();
        suppressNavigationClickUntil = 0;
    }
    if (!proxySettings.contains(event.target)) {
        proxySettings.open = false;
    }
});

document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
        event.preventDefault();
        window.location.hash = "proxy";
        window.setTimeout(() => {
            proxyUrlInput.focus();
            proxyUrlInput.select();
        }, 0);
    }

    if (event.key === "Escape") {
        proxySettings.open = false;
        if (document.fullscreenElement === proxyStage) {
            void document.exitFullscreen().catch((error) => {
                console.error("Could not exit proxy fullscreen:", error);
                setProxyStatus("Could not exit fullscreen mode.", true);
            });
        }
    }
});

showToolbarSetting.addEventListener("change", () => {
    proxyStage.classList.toggle("always-show-toolbar", showToolbarSetting.checked);
    localStorage.setItem("velvet-proxy-toolbar", String(showToolbarSetting.checked));
});

themeChoices.forEach((choice) => {
    choice.addEventListener("change", () => {
        if (choice.checked) {
            applyTheme(choice.value);
        }
    });
});

window.addEventListener("hashchange", showCurrentPage);
createRosePetals();
const savedJellyIntensity = localStorage.getItem("velvet-jelly-intensity");
const parsedJellyIntensity = savedJellyIntensity === null ? 70 : Number(savedJellyIntensity);
const initialJellyIntensity = Number.isFinite(parsedJellyIntensity) && parsedJellyIntensity >= 0 && parsedJellyIntensity <= 100
    ? Math.round(parsedJellyIntensity / 5) * 5
    : 70;
updateJellyIntensity(initialJellyIntensity, false);
showToolbarSetting.checked = localStorage.getItem("velvet-proxy-toolbar") === "true";
proxyStage.classList.toggle("always-show-toolbar", showToolbarSetting.checked);
updateProxyHistoryButtons();
updateProxyFullscreenButton();
const savedTheme = localStorage.getItem("velvet-theme");
const initialTheme = themeChoices.some((choice) => choice.value === savedTheme)
    ? savedTheme
    : "velvet";
themeChoices.find((choice) => choice.value === initialTheme).checked = true;
applyTheme(initialTheme);
resizeAmbientBg();
const savedAmbientBgMode = localStorage.getItem("velvet-bg-mode") || "rain";
const savedAmbientBgIntensity = localStorage.getItem("velvet-bg-intensity");
updateAmbientBg(savedAmbientBgMode, savedAmbientBgIntensity === null ? 60 : savedAmbientBgIntensity, false);