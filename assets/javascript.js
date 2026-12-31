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
const dockLists = [...document.querySelectorAll(".bottom-bar-list")];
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
const dockPosButtons = [...document.querySelectorAll("[data-dock-pos]")];
const welcomeOverlay = document.querySelector("#welcome-overlay");
const welcomeSteps = [...document.querySelectorAll("[data-welcome-step]")];
const welcomeDots = [...document.querySelectorAll("[data-welcome-dot]")];
const welcomeBackButton = document.querySelector("#welcome-back");
const welcomeNextButton = document.querySelector("#welcome-next");
const welcomeSkipButton = document.querySelector("#welcome-skip");
const welcomeReplayButton = document.querySelector("#replay-welcome");
const welcomeScreenPreview = document.querySelector("#welcome-screen-preview");
const welcomeThemeGrid = document.querySelector("#welcome-theme-grid");
const welcomeAtmoButtons = [...document.querySelectorAll("[data-welcome-atmo]")];
const welcomeBgIntensityInput = document.querySelector("#welcome-bg-intensity");
const welcomeBgIntensityValue = document.querySelector("#welcome-bg-intensity-value");
const welcomeJellyIntensityInput = document.querySelector("#welcome-jelly-intensity");
const welcomeJellyIntensityValue = document.querySelector("#welcome-jelly-intensity-value");
const hoverEffectSelector = ".rose-glass, .bottom-bar-link, .navigation-toggle, .home-search button, .proxy-button, .game-play, .game-action, .game-favorite, .theme-choice, .dock-pos-button, .welcome-atmo-button, .welcome-theme-button";
const loadedScripts = new Map();
const MAX_PETALS = 36;
const MAX_PETALS_PER_BUTTON = 5;
const MAX_CHAT_MESSAGES = 100;
const MAX_RECENT_GAMES = 8;
const FAVORITE_GAMES_KEY = "velvet-favorite-games";
const RECENT_GAMES_KEY = "velvet-recent-games";
const DOCK_POSITION_KEY = "velvet-dock-position";
const ONBOARDED_KEY = "velvet-onboarded";
let currentWelcomeStep = 0;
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

function applyDockPosition(position, save = true) {
    const allowedPositions = new Set(["top", "bottom", "left", "right"]);
    const nextPosition = allowedPositions.has(position) ? position : "bottom";
    navigationDock.dataset.dockPosition = nextPosition;
    document.body.dataset.dockPosition = nextPosition;
    navigationBar.style.removeProperty("--navigation-expanded-width");
    navigationBar.style.removeProperty("--navigation-expanded-height");
    dockPosButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.dockPos === nextPosition));
    });
    if (welcomeScreenPreview) {
        welcomeScreenPreview.dataset.previewPos = nextPosition;
    }
    if (save) {
        localStorage.setItem(DOCK_POSITION_KEY, nextPosition);
    }
}

function buildWelcomeThemeButtons() {
    if (!welcomeThemeGrid || welcomeThemeGrid.childElementCount > 0) {
        return;
    }
    const swatches = {
        velvet: "linear-gradient(135deg, #16070d 45%, #ff9db5 55%)",
        light: "linear-gradient(135deg, #fff7f9 45%, #c1325b 55%)",
        delphinium: "linear-gradient(135deg, #080f24 45%, #94b5ff 55%)",
        aurora: "linear-gradient(135deg, #071a1a 45%, #76e6c6 55%)",
        ember: "linear-gradient(135deg, #1b1008 45%, #ffc16b 55%)",
        nocturne: "linear-gradient(135deg, #130b20 45%, #d1a2ff 55%)",
        sakura: "linear-gradient(135deg, #fff3f6 45%, #e05780 55%)",
        matcha: "linear-gradient(135deg, #0c1610 45%, #95d5a6 55%)",
        cyber: "linear-gradient(135deg, #090d16 45%, #38f2ff 55%)",
        sunset: "linear-gradient(135deg, #190a18 45%, #ff8a75 55%)"
    };
    themeChoices.forEach((input) => {
        const label = input.closest(".theme-choice");
        const title = label?.querySelector("strong")?.textContent || input.value;
        const subtitle = label?.querySelector("small")?.textContent || "";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "welcome-theme-button";
        button.dataset.welcomeTheme = input.value;
        button.setAttribute("aria-pressed", String(input.checked));

        const swatch = document.createElement("span");
        swatch.className = "theme-swatch";
        swatch.setAttribute("aria-hidden", "true");
        if (swatches[input.value]) {
            swatch.style.background = swatches[input.value];
        }

        const textWrap = document.createElement("span");
        textWrap.className = "theme-label";
        const strong = document.createElement("strong");
        strong.textContent = title;
        textWrap.append(strong);
        if (subtitle) {
            const small = document.createElement("small");
            small.textContent = subtitle;
            textWrap.append(small);
        }

        button.append(swatch, textWrap);
        button.addEventListener("click", () => {
            input.checked = true;
            applyTheme(input.value);
        });
        welcomeThemeGrid.append(button);
    });
}

function setWelcomeStep(step) {
    currentWelcomeStep = Math.max(0, Math.min(welcomeSteps.length - 1, step));
    welcomeSteps.forEach((panel, index) => {
        panel.hidden = index !== currentWelcomeStep;
        panel.classList.toggle("is-active", index === currentWelcomeStep);
    });
    welcomeDots.forEach((dot, index) => {
        dot.classList.toggle("is-active", index === currentWelcomeStep);
    });
    if (welcomeBackButton) {
        welcomeBackButton.hidden = currentWelcomeStep === 0;
    }
    if (welcomeNextButton) {
        if (currentWelcomeStep === 0) {
            welcomeNextButton.textContent = "Get started";
        } else if (currentWelcomeStep === welcomeSteps.length - 1) {
            welcomeNextButton.textContent = "Finish";
        } else {
            welcomeNextButton.textContent = "Next";
        }
    }
}

function openWelcomeModal() {
    if (!welcomeOverlay) {
        return;
    }
    buildWelcomeThemeButtons();
    setWelcomeStep(0);
    welcomeOverlay.hidden = false;
    welcomeNextButton?.focus();
}

function closeWelcomeModal() {
    if (!welcomeOverlay) {
        return;
    }
    welcomeOverlay.hidden = true;
    localStorage.setItem(ONBOARDED_KEY, "true");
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
    document.querySelectorAll("[data-welcome-theme]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.welcomeTheme === theme));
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
    petal.style.translate = "";
    delete petal.dataset.driftX;
    delete petal.dataset.driftY;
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
    const isVertical = navigationDock.dataset.dockPosition === "left" || navigationDock.dataset.dockPosition === "right";
    if (!navigationDock.classList.contains("is-minimized")) {
        const rect = navigationBar.getBoundingClientRect();
        if (isVertical) {
            navigationBar.style.setProperty("--navigation-expanded-height", `${rect.height}px`);
        } else {
            navigationBar.style.setProperty("--navigation-expanded-width", `${rect.width}px`);
        }
    }
    const minimized = navigationDock.classList.toggle("is-minimized");
    const label = minimized ? "Expand navigation" : "Minimize navigation";
    navigationToggle.setAttribute("aria-expanded", String(!minimized));
    navigationToggle.setAttribute("aria-label", label);
    navigationToggle.title = label;
});
navigationBar.addEventListener("transitionend", (event) => {
    if ((event.propertyName === "width" || event.propertyName === "height") && !navigationDock.classList.contains("is-minimized")) {
        navigationBar.style.removeProperty("--navigation-expanded-width");
        navigationBar.style.removeProperty("--navigation-expanded-height");
    }
});
dockPosButtons.forEach((button) => {
    button.addEventListener("click", () => {
        applyDockPosition(button.dataset.dockPos);
    });
});
welcomeAtmoButtons.forEach((button) => {
    button.addEventListener("click", () => {
        updateAmbientBg(button.dataset.welcomeAtmo, ambientBgIntensity);
    });
});
welcomeBackButton?.addEventListener("click", () => {
    setWelcomeStep(currentWelcomeStep - 1);
});
welcomeNextButton?.addEventListener("click", () => {
    if (currentWelcomeStep >= welcomeSteps.length - 1) {
        closeWelcomeModal();
    } else {
        setWelcomeStep(currentWelcomeStep + 1);
    }
});
welcomeSkipButton?.addEventListener("click", closeWelcomeModal);
welcomeReplayButton?.addEventListener("click", openWelcomeModal);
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
        jellyIntensityInput.style.setProperty("--slider-progress", `${intensity}%`);
    }
    if (jellyIntensityValue) {
        jellyIntensityValue.value = `${intensity}%`;
        jellyIntensityValue.textContent = `${intensity}%`;
    }
    if (welcomeJellyIntensityInput) {
        welcomeJellyIntensityInput.value = String(intensity);
        welcomeJellyIntensityInput.style.setProperty("--slider-progress", `${intensity}%`);
    }
    if (welcomeJellyIntensityValue) {
        welcomeJellyIntensityValue.value = `${intensity}%`;
        welcomeJellyIntensityValue.textContent = `${intensity}%`;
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

const jellyPopSelector = ".game-card, .game-play, .game-action, .game-favorite, .bottom-bar-link, .navigation-toggle, .social-link, .home-search button, .proxy-button, .theme-choice, .chat-send-button, .dock-pos-button, .welcome-replay-button, .welcome-atmo-button, .welcome-theme-button, .welcome-primary, .welcome-secondary";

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

// Lightweight live canvas background (Rain, Rain & Trees, Fireflies, Aurora waves)
const ambientBgCtx = ambientBgCanvas?.getContext("2d", { alpha: true }) || null;
let ambientBgMode = "rain";
let ambientBgIntensity = 60;
let ambientBgFrame = 0;
let ambientBgWidth = 0;
let ambientBgHeight = 0;
let ambientBgDpr = 1;
let ambientBgAccent = "#ff9db5";
let ambientBgAccentDark = "#a92d4e";
let ambientBgBackground = "#16070d";
let ambientBgPanel = "#260d17";
let ambientBgIsLight = false;
let ambientBgParticles = [];
let ambientBgRipples = [];
let ambientBgTrees = [];
let ambientBgTime = 0;
let ambientBgLastTime = 0;
let ambientBgWind = 0.22;
let ambientBgThunder = 0;
let ambientBgThunderNext = 5 + Math.random() * 7;
let ambientBgThunderFollowup = 0;
let ambientBgThunderBolt = null;
const ambientCursor = {
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    lastX: null,
    lastY: null,
    lastTime: 0,
    active: false,
    auroraX: 0,
    auroraY: 0
};

function parseHexColor(color) {
    const hex = color.trim().replace("#", "");
    if (hex.length === 3) {
        return [
            parseInt(hex[0] + hex[0], 16),
            parseInt(hex[1] + hex[1], 16),
            parseInt(hex[2] + hex[2], 16)
        ];
    }
    if (hex.length >= 6) {
        return [
            parseInt(hex.slice(0, 2), 16),
            parseInt(hex.slice(2, 4), 16),
            parseInt(hex.slice(4, 6), 16)
        ];
    }
    return [22, 7, 13];
}

function mixRgb(a, b, t) {
    return [
        Math.round(a[0] + (b[0] - a[0]) * t),
        Math.round(a[1] + (b[1] - a[1]) * t),
        Math.round(a[2] + (b[2] - a[2]) * t)
    ];
}

function rgbString(rgb, alpha = 1) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

function createSeededRandom(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function refreshAmbientBgColors(rebakeTrees = true) {
    const styles = getComputedStyle(document.body);
    ambientBgAccent = styles.getPropertyValue("--accent").trim() || "#ff9db5";
    ambientBgAccentDark = styles.getPropertyValue("--accent-dark").trim() || "#a92d4e";
    ambientBgBackground = styles.getPropertyValue("--background").trim() || "#16070d";
    ambientBgPanel = styles.getPropertyValue("--panel").trim() || "#260d17";
    const bgRgb = parseHexColor(ambientBgBackground);
    const luminance = (0.2126 * bgRgb[0] + 0.7152 * bgRgb[1] + 0.0722 * bgRgb[2]) / 255;
    ambientBgIsLight = luminance > 0.52;
    if (rebakeTrees && ambientBgMode === "rain-trees" && ambientBgWidth > 0 && ambientBgHeight > 0) {
        seedAmbientBgTrees();
    }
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

function getTreePalette() {
    const bg = parseHexColor(ambientBgBackground);
    const panel = parseHexColor(ambientBgPanel);
    const accent = parseHexColor(ambientBgAccent);
    const accentDark = parseHexColor(ambientBgAccentDark);
    if (ambientBgIsLight) {
        return {
            barkDeep: rgbString(mixRgb(accentDark, [28, 18, 28], 0.55), 0.72),
            barkMid: rgbString(mixRgb(accentDark, [48, 32, 46], 0.35), 0.62),
            barkRim: rgbString(accent, 0.24),
            leafBack: rgbString(mixRgb(accentDark, bg, 0.32), 0.36),
            leafMid: rgbString(mixRgb(accentDark, [36, 22, 34], 0.38), 0.46),
            leafFront: rgbString(mixRgb(accentDark, [20, 12, 22], 0.55), 0.52),
            leafRim: rgbString(accent, 0.32)
        };
    }
    return {
        barkDeep: rgbString(mixRgb(bg, [5, 3, 6], 0.45), 0.92),
        barkMid: rgbString(mixRgb(panel, accentDark, 0.22), 0.78),
        barkRim: rgbString(accent, 0.22),
        leafBack: rgbString(mixRgb(bg, accentDark, 0.32), 0.52),
        leafMid: rgbString(mixRgb(bg, accentDark, 0.16), 0.68),
        leafFront: rgbString(mixRgb(bg, [4, 2, 5], 0.5), 0.78),
        leafRim: rgbString(accent, 0.22)
    };
}

function traceTaperedBranch(ctx, pts, rStart, rEnd) {
    const leftSide = [];
    const rightSide = [];
    const count = pts.length;
    for (let i = 0; i < count; i += 1) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(count - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const t = i / Math.max(count - 1, 1);
        const radius = rStart + (rEnd - rStart) * Math.pow(t, 0.85);
        leftSide.push({ x: pts[i].x + nx * radius, y: pts[i].y + ny * radius });
        rightSide.push({ x: pts[i].x - nx * radius, y: pts[i].y - ny * radius });
    }
    ctx.beginPath();
    ctx.moveTo(leftSide[0].x, leftSide[0].y);
    for (let i = 1; i < leftSide.length; i += 1) {
        const prev = leftSide[i - 1];
        const cur = leftSide[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + cur.x) * 0.5, (prev.y + cur.y) * 0.5);
    }
    const lastL = leftSide[leftSide.length - 1];
    ctx.lineTo(lastL.x, lastL.y);
    for (let i = rightSide.length - 1; i >= 0; i -= 1) {
        const cur = rightSide[i];
        const next = rightSide[Math.max(0, i - 1)];
        ctx.quadraticCurveTo(cur.x, cur.y, (cur.x + next.x) * 0.5, (cur.y + next.y) * 0.5);
    }
    ctx.closePath();
}

function sampleCurveBranch(x0, y0, x1, y1, angle, length, curve, rand, steps = 8) {
    const pts = [{ x: x0, y: y0 }];
    let cx = x0;
    let cy = y0;
    let a = angle;
    const stepLen = length / steps;
    for (let i = 1; i <= steps; i += 1) {
        const t = i / steps;
        a += curve * (0.4 + t * 0.9) + (rand() - 0.5) * 0.14;
        cx += Math.cos(a) * stepLen;
        cy += Math.sin(a) * stepLen;
        if (i === steps && x1 !== null && y1 !== null) {
            pts.push({ x: (cx + x1) * 0.5, y: (cy + y1) * 0.5 });
        } else {
            pts.push({ x: cx, y: cy });
        }
    }
    return { pts, endAngle: a };
}

function paintLeafCluster(ctx, x, y, rx, ry, density, dir, palette, rand) {
    const layers = [
        { color: palette.leafBack, scale: 1.15, count: Math.round(density * 0.55), offsetY: -ry * 0.12 },
        { color: palette.leafMid, scale: 1.0, count: Math.round(density * 0.75), offsetY: 0 },
        { color: palette.leafFront, scale: 0.78, count: Math.round(density * 0.55), offsetY: ry * 0.14 }
    ];
    layers.forEach((layer) => {
        ctx.fillStyle = layer.color;
        for (let i = 0; i < layer.count; i += 1) {
            const ang = rand() * Math.PI * 2;
            const dist = Math.pow(rand(), 0.62);
            const lx = x + Math.cos(ang) * rx * dist * layer.scale;
            const ly = y + layer.offsetY + Math.sin(ang) * ry * dist * layer.scale;
            const leafLen = (7 + rand() * 14) * (0.72 + (1 - dist) * 0.48);
            const leafWid = leafLen * (0.38 + rand() * 0.24);
            const rot = Math.atan2(ly - y, lx - x) + (rand() - 0.5) * 1.4;
            ctx.beginPath();
            ctx.ellipse(lx, ly, leafLen, leafWid, rot, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    // Subtle rain-lit leaf highlights facing the open center sky
    ctx.fillStyle = palette.leafRim;
    const rimCount = Math.max(6, Math.round(density * 0.22));
    for (let i = 0; i < rimCount; i += 1) {
        const ang = (dir === 1 ? -0.9 : Math.PI - 0.9) + (rand() - 0.5) * 1.9;
        const dist = 0.38 + rand() * 0.52;
        const lx = x + Math.cos(ang) * rx * dist;
        const ly = y - ry * 0.18 + Math.sin(ang) * ry * dist * 0.7;
        const leafLen = 6 + rand() * 9;
        ctx.beginPath();
        ctx.ellipse(lx, ly, leafLen, leafLen * 0.34, ang + 0.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawBarkAndBranch(ctx, pts, rStart, rEnd, dir, palette, rand, addRidges = false) {
    traceTaperedBranch(ctx, pts, rStart, rEnd);
    ctx.fillStyle = palette.barkDeep;
    ctx.fill();

    // Subtle inner sky-facing rim highlight
    ctx.strokeStyle = palette.barkRim;
    ctx.lineWidth = Math.max(0.8, rStart * 0.08);
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 1) {
        const t = i / Math.max(pts.length - 1, 1);
        const r = (rStart + (rEnd - rStart) * t) * 0.86;
        const px = pts[i].x + dir * r;
        const py = pts[i].y - r * 0.22;
        if (i === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }
    ctx.stroke();

    // Subtle curved bark grain ridges on the heavy main trunk
    if (addRidges) {
        ctx.strokeStyle = palette.barkMid;
        ctx.lineCap = "round";
        for (let r = 0; r < 6; r += 1) {
            const offset = -0.68 + r * 0.27;
            ctx.lineWidth = Math.max(1, rStart * (0.04 + rand() * 0.04));
            ctx.beginPath();
            for (let i = 0; i < pts.length; i += 1) {
                const t = i / Math.max(pts.length - 1, 1);
                const rad = rStart + (rEnd - rStart) * Math.pow(t, 0.85);
                const px = pts[i].x + offset * rad + Math.sin(t * 7 + r) * 3;
                const py = pts[i].y;
                if (i === 0) {
                    ctx.moveTo(px, py);
                } else {
                    ctx.lineTo(px, py);
                }
            }
            ctx.stroke();
        }
    }
}

function buildBigTree(side, palette) {
    const W = ambientBgWidth;
    const H = ambientBgHeight;
    const dpr = ambientBgDpr;
    const dir = side === "left" ? 1 : -1;
    const rand = createSeededRandom(side === "left" ? 419283 : 982731);
    const scale = Math.max(0.65, Math.min(1.22, Math.min(W, H * 1.38) / 900));

    // Anchor off-edge slightly so each tree looks massive & natural
    const baseX = side === "left" ? Math.max(-20, W * 0.02 - 10) : Math.min(W + 20, W * 0.98 + 10);
    const baseY = H + 28;
    const trunkH = H * (0.86 + rand() * 0.08);
    const trunkR = 64 * scale;

    const trunkCanvas = document.createElement("canvas");
    trunkCanvas.width = Math.max(1, Math.round(W * dpr));
    trunkCanvas.height = Math.max(1, Math.round(H * dpr));
    const tCtx = trunkCanvas.getContext("2d");
    tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Sweeping curved main trunk reaching upward and gently inward
    const trunkPts = [];
    const steps = 12;
    for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const lean = dir * (Math.pow(t, 1.35) * W * 0.068 + Math.sin(t * Math.PI * 1.3) * 14 * scale);
        trunkPts.push({
            x: baseX + lean,
            y: baseY - t * trunkH
        });
    }

    // Root flares gripping the bottom edge
    for (let f = 0; f < 4; f += 1) {
        const angle = (f - 1.2) * 0.34 + (dir === 1 ? 0.3 : Math.PI - 0.3);
        const rootPts = [
            { x: baseX + Math.cos(angle) * trunkR * 0.1, y: baseY - trunkH * (0.1 + rand() * 0.08) },
            { x: baseX + Math.cos(angle) * trunkR * 0.72, y: baseY - trunkH * 0.03 },
            { x: baseX + Math.cos(angle) * trunkR * (1.45 + rand() * 0.65), y: baseY + 12 }
        ];
        drawBarkAndBranch(tCtx, rootPts, trunkR * 0.36, trunkR * 0.08, dir, palette, rand);
    }

    drawBarkAndBranch(tCtx, trunkPts, trunkR, trunkR * 0.24, dir, palette, rand, true);

    // Articulated swaying bough groups anchored along the trunk
    const boughs = [];
    const limbSpecs = [
        { t: 0.34, angle: dir === 1 ? -0.34 : Math.PI + 0.34, len: 230, r: 22, curve: -dir * 0.06, droop: 0.14, flex: 0.032 },
        { t: 0.50, angle: dir === 1 ? -0.42 : Math.PI + 0.42, len: 310, r: 26, curve: dir * 0.05, droop: 0.16, flex: 0.038 },
        { t: 0.66, angle: dir === 1 ? -0.28 : Math.PI + 0.28, len: 350, r: 24, curve: dir * 0.08, droop: 0.18, flex: 0.044 },
        { t: 0.80, angle: dir === 1 ? -0.52 : Math.PI + 0.52, len: 300, r: 20, curve: dir * 0.09, droop: 0.14, flex: 0.05 },
        { t: 0.94, angle: dir === 1 ? -0.78 : Math.PI + 0.78, len: 240, r: 16, curve: dir * 0.11, droop: 0.1, flex: 0.055 }
    ];

    // Allocate a compact offscreen canvas weighted toward the inward growth direction
    const treeDpr = 1;
    limbSpecs.forEach((spec, index) => {
        const idx = Math.min(trunkPts.length - 1, Math.round(spec.t * (trunkPts.length - 1)));
        const pivot = trunkPts[idx];
        const boughLen = spec.len * scale * (0.9 + rand() * 0.2);

        const margin = Math.round(boughLen * 0.55);
        const reachX = Math.round(boughLen * 1.38);
        const width = reachX + margin;
        const height = Math.round(boughLen * 1.58);
        const originX = dir === 1 ? margin : reachX;
        const originY = Math.round(boughLen * 1.16);
        const bCanvas = document.createElement("canvas");
        bCanvas.width = Math.max(120, width * treeDpr);
        bCanvas.height = Math.max(120, height * treeDpr);
        const bCtx = bCanvas.getContext("2d");
        bCtx.setTransform(treeDpr, 0, 0, treeDpr, 0, 0);
        bCtx.translate(originX, originY);

        // Primary arching limb
        const primary = sampleCurveBranch(0, 0, null, null, spec.angle, boughLen, spec.curve, rand, 9);
        drawBarkAndBranch(bCtx, primary.pts, spec.r * scale, Math.max(3, spec.r * 0.22 * scale), dir, palette, rand);

        // Secondary & weeping tertiary twigs
        const foliageSpots = [];
        for (let i = 2; i < primary.pts.length; i += 1) {
            const p = primary.pts[i];
            const ratio = i / (primary.pts.length - 1);
            const subCount = i === primary.pts.length - 1 ? 2 : (rand() < 0.72 ? 1 : 0);
            for (let s = 0; s < subCount; s += 1) {
                const branchDir = s === 0 ? (rand() < 0.5 ? -1 : 1) : -1;
                const subAngle = primary.endAngle + branchDir * (0.4 + rand() * 0.52);
                const subLen = boughLen * (0.28 + rand() * 0.26) * (0.7 + ratio * 0.4);
                const sub = sampleCurveBranch(p.x, p.y, null, null, subAngle, subLen, dir * (rand() - 0.35) * 0.09, rand, 6);
                const subR = Math.max(2.2, spec.r * (0.48 - ratio * 0.2) * scale);
                drawBarkAndBranch(bCtx, sub.pts, subR, Math.max(1.2, subR * 0.22), dir, palette, rand);

                // Delicate weeping twig hanging slightly down from the tip
                const tip = sub.pts[sub.pts.length - 1];
                const twigLen = (34 + rand() * 44) * scale;
                bCtx.strokeStyle = palette.barkDeep;
                bCtx.lineWidth = Math.max(1, 1.5 * scale);
                bCtx.beginPath();
                bCtx.moveTo(tip.x, tip.y);
                bCtx.quadraticCurveTo(
                    tip.x + dir * (10 + rand() * 14) * scale,
                    tip.y + twigLen * 0.55,
                    tip.x + dir * (18 + rand() * 20) * scale,
                    tip.y + twigLen
                );
                bCtx.stroke();

                foliageSpots.push({
                    x: tip.x,
                    y: tip.y,
                    rx: (48 + rand() * 46) * scale,
                    ry: (32 + rand() * 34) * scale,
                    density: Math.round(38 + rand() * 24)
                });
            }
        }

        // Crown puff along the tip of the main limb
        const limbTip = primary.pts[primary.pts.length - 1];
        foliageSpots.push({
            x: limbTip.x,
            y: limbTip.y,
            rx: (68 + rand() * 42) * scale,
            ry: (44 + rand() * 32) * scale,
            density: 58
        });

        // Paint lush multi-layered leaf sprays onto the bough canvas
        foliageSpots.forEach((spot) => {
            paintLeafCluster(bCtx, spot.x, spot.y, spot.rx, spot.ry, spot.density, dir, palette, rand);
        });

        boughs.push({
            canvas: bCanvas,
            pivotX: pivot.x,
            pivotY: pivot.y,
            originX,
            originY,
            width,
            height,
            flex: spec.flex,
            speed: 0.72 + rand() * 0.45,
            phase: index * 1.15 + rand() * 1.4,
            tipOffsetX: Math.cos(spec.angle) * boughLen * 0.65,
            tipOffsetY: Math.sin(spec.angle) * boughLen * 0.65,
            cursorAngle: 0
        });
    });

    // Subtle secondary crown canopy peeking right off the top outer corner
    paintLeafCluster(
        tCtx,
        side === "left" ? 36 * scale : W - 36 * scale,
        Math.max(10, H * 0.08),
        130 * scale,
        92 * scale,
        92,
        dir,
        palette,
        rand
    );

    return {
        side,
        dir,
        trunkCanvas,
        boughs
    };
}

function seedAmbientBgTrees() {
    if (ambientBgWidth <= 0 || ambientBgHeight <= 0) {
        ambientBgTrees = [];
        return;
    }
    const palette = getTreePalette();
    ambientBgTrees = [
        buildBigTree("left", palette),
        buildBigTree("right", palette)
    ];
}

function spawnThunderBolt() {
    const startX = ambientBgWidth * (0.2 + Math.random() * 0.6);
    const endY = ambientBgHeight * (0.48 + Math.random() * 0.28);
    const segments = 9 + Math.floor(Math.random() * 5);
    const points = [{ x: startX, y: -10 }];
    const forks = [];
    let x = startX;
    let y = -10;
    const stepY = endY / segments;
    for (let i = 1; i <= segments; i += 1) {
        x += (Math.random() - 0.5) * 72;
        y += stepY * (0.75 + Math.random() * 0.5);
        points.push({ x, y });
        if (i >= 2 && i <= segments - 2 && forks.length < 2 && Math.random() < 0.36) {
            const forkPts = [{ x, y }];
            let fx = x;
            let fy = y;
            const forkDir = Math.random() < 0.5 ? -1 : 1;
            for (let f = 0; f < 4; f += 1) {
                fx += forkDir * (14 + Math.random() * 28);
                fy += 24 + Math.random() * 34;
                forkPts.push({ x: fx, y: fy });
            }
            forks.push(forkPts);
        }
    }
    return { points, forks };
}

function updateAndDrawThunder(dt, strength) {
    ambientBgThunderNext -= dt;
    if (ambientBgThunderFollowup > 0) {
        ambientBgThunderFollowup -= dt;
        if (ambientBgThunderFollowup <= 0) {
            ambientBgThunder = Math.max(ambientBgThunder, 0.35 + Math.random() * 0.38);
        }
    } else if (ambientBgThunderNext <= 0) {
        ambientBgThunder = 0.58 + Math.random() * 0.42;
        ambientBgThunderBolt = spawnThunderBolt();
        if (Math.random() < 0.48) {
            ambientBgThunderFollowup = 0.13 + Math.random() * 0.1;
        }
        ambientBgThunderNext = 7.5 + Math.random() * 11;
    }

    if (ambientBgThunder <= 0.004) {
        ambientBgThunder = 0;
        ambientBgThunderBolt = null;
        return;
    }

    const flash = ambientBgThunder;
    const flashOpacity = (0.09 + strength * 0.08) * flash;

    // Transparent sheet-lightning wash across the upper sky
    const flashGrad = ambientBgCtx.createLinearGradient(0, 0, 0, ambientBgHeight * 0.85);
    flashGrad.addColorStop(0, ambientBgIsLight ? "#ffffff" : ambientBgAccent);
    flashGrad.addColorStop(0.55, ambientBgAccent);
    flashGrad.addColorStop(1, "transparent");
    ambientBgCtx.fillStyle = flashGrad;
    ambientBgCtx.globalAlpha = flashOpacity;
    ambientBgCtx.fillRect(0, 0, ambientBgWidth, ambientBgHeight);

    // Translucent distant jagged bolt
    if (ambientBgThunderBolt) {
        const drawPath = (pts) => {
            ambientBgCtx.beginPath();
            ambientBgCtx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < pts.length; i += 1) {
                ambientBgCtx.lineTo(pts[i].x, pts[i].y);
            }
            ambientBgCtx.stroke();
        };

        ambientBgCtx.lineCap = "round";
        ambientBgCtx.lineJoin = "round";
        ambientBgCtx.strokeStyle = ambientBgAccent;
        ambientBgCtx.lineWidth = 7;
        ambientBgCtx.globalAlpha = flash * 0.11;
        drawPath(ambientBgThunderBolt.points);

        ambientBgCtx.strokeStyle = ambientBgIsLight ? ambientBgAccentDark : "#ffffff";
        ambientBgCtx.lineWidth = 1.6;
        ambientBgCtx.globalAlpha = flash * 0.28;
        drawPath(ambientBgThunderBolt.points);

        ambientBgCtx.lineWidth = 1;
        ambientBgCtx.globalAlpha = flash * 0.18;
        ambientBgThunderBolt.forks.forEach(drawPath);
    }

    ambientBgThunder = Math.max(0, ambientBgThunder - dt * 2.05);
}

function drawRainDropsAndRipples(dt, strength, layerFilter = null) {
    // Variable wind pushes rain faster and steeper during gusts
    const speedMult = 0.82 + ambientBgWind * 0.95;
    const slant = 0.08 + ambientBgWind * 0.36;
    const lenMult = 0.85 + ambientBgWind * 0.72;
    const cursorSpeed = Math.hypot(ambientCursor.vx, ambientCursor.vy);
    const umbrellaRadius = 112;

    if ((layerFilter === null || layerFilter === 1) && ambientCursor.active) {
        // Subtle air-pocket halo where the cursor parts the rain
        const haloGrad = ambientBgCtx.createRadialGradient(
            ambientCursor.x, ambientCursor.y, 4,
            ambientCursor.x, ambientCursor.y, umbrellaRadius
        );
        haloGrad.addColorStop(0, ambientBgAccent);
        haloGrad.addColorStop(1, "transparent");
        ambientBgCtx.fillStyle = haloGrad;
        ambientBgCtx.globalAlpha = (0.032 + Math.min(cursorSpeed / 2200, 0.04)) * strength;
        ambientBgCtx.beginPath();
        ambientBgCtx.arc(ambientCursor.x, ambientCursor.y, umbrellaRadius, 0, Math.PI * 2);
        ambientBgCtx.fill();

        // Moving quickly through rain kicks off tiny splash ripples along the cursor
        if (cursorSpeed > 320 && ambientBgRipples.length < 28 && Math.random() < Math.min(0.45, cursorSpeed / 1600)) {
            ambientBgRipples.push({
                x: ambientCursor.x + (Math.random() - 0.5) * 34,
                y: ambientCursor.y + (Math.random() - 0.5) * 26,
                r: 1.5,
                maxR: 10 + Math.random() * 14,
                alpha: 0.24 * strength
            });
        }
    }

    ambientBgCtx.strokeStyle = ambientBgAccent;
    ambientBgCtx.lineWidth = layerFilter === 0 ? 0.9 : 1.15;
    ambientBgCtx.lineCap = "round";
    for (let i = 0; i < ambientBgParticles.length; i += 1) {
        const drop = ambientBgParticles[i];
        if (layerFilter !== null && drop.layer !== layerFilter) {
            continue;
        }
        const vSpeed = drop.speed * speedMult;
        const streakLen = drop.len * lenMult;
        drop.y += vSpeed * dt;
        drop.x += vSpeed * slant * dt;

        // Cursor parts raindrops smoothly around an invisible umbrella
        if (ambientCursor.active) {
            const dx = drop.x - ambientCursor.x;
            const dy = drop.y - ambientCursor.y;
            const dist = Math.hypot(dx, dy);
            const radius = layerFilter === 0 ? umbrellaRadius * 0.72 : umbrellaRadius;
            if (dist < radius && dist > 1) {
                const force = Math.pow(1 - dist / radius, 1.5);
                const pushDir = dx >= 0 ? 1 : -1;
                drop.x += (pushDir * 240 + ambientCursor.vx * 0.26) * force * dt;
                drop.y += ambientCursor.vy * 0.1 * force * dt;
                // Tiny splash sparkle when a foreground drop hits the top edge of the cursor
                if ((layerFilter === null || layerFilter === 1) && dy < 0 && dist < 44 && ambientBgRipples.length < 28 && Math.random() < 0.08) {
                    ambientBgRipples.push({
                        x: drop.x,
                        y: drop.y,
                        r: 1,
                        maxR: 7 + Math.random() * 6,
                        alpha: 0.26 * strength
                    });
                }
            }
        }

        if (drop.y > ambientBgHeight || drop.x > ambientBgWidth + 60) {
            if (ambientBgRipples.length < 22 && drop.y > ambientBgHeight && Math.random() < 0.32) {
                ambientBgRipples.push({
                    x: Math.max(0, Math.min(ambientBgWidth, drop.x)),
                    y: ambientBgHeight - 6 - Math.random() * 24,
                    r: 1,
                    maxR: 12 + Math.random() * 14,
                    alpha: (0.26 + ambientBgThunder * 0.14) * strength
                });
            }
            drop.y = -streakLen - Math.random() * 80;
            drop.x = (Math.random() * 1.45 - 0.38) * ambientBgWidth;
        }
        ambientBgCtx.globalAlpha = Math.min(0.65, drop.alpha * (0.55 + strength * 0.45) + ambientBgThunder * 0.14);
        ambientBgCtx.beginPath();
        ambientBgCtx.moveTo(drop.x, drop.y);
        ambientBgCtx.lineTo(drop.x - streakLen * slant, drop.y - streakLen);
        ambientBgCtx.stroke();
    }
    if (layerFilter === null || layerFilter === 1) {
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
    }
}

function seedAmbientBgParticles() {
    ambientBgRipples = [];
    ambientBgTrees = [];
    ambientBgThunder = 0;
    ambientBgThunderFollowup = 0;
    ambientBgThunderBolt = null;
    ambientBgThunderNext = 4.5 + Math.random() * 7;
    const density = ambientBgIntensity / 100;
    if (ambientBgMode === "rain" || ambientBgMode === "rain-trees") {
        const count = Math.round(density * 120);
        ambientBgParticles = Array.from({ length: count }, () => {
            const isBack = ambientBgMode === "rain-trees" && Math.random() < 0.42;
            return {
                x: (Math.random() * 1.45 - 0.38) * ambientBgWidth,
                y: Math.random() * ambientBgHeight,
                len: isBack ? 9 + Math.random() * 12 : 12 + Math.random() * 18,
                speed: isBack ? 390 + Math.random() * 240 : 520 + Math.random() * 380,
                alpha: isBack ? 0.08 + Math.random() * 0.12 : 0.14 + Math.random() * 0.24,
                layer: isBack ? 0 : 1
            };
        });
        if (ambientBgMode === "rain-trees") {
            seedAmbientBgTrees();
        }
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

    // Smooth variable wind with periodic gusts for rain & trees
    if (ambientBgMode === "rain" || ambientBgMode === "rain-trees") {
        const breeze = 0.2 + 0.16 * Math.sin(ambientBgTime * 0.24) + 0.1 * Math.cos(ambientBgTime * 0.57 + 1.3);
        const gustWave = Math.max(0, Math.sin(ambientBgTime * 0.13 - 0.8) * Math.sin(ambientBgTime * 0.41));
        const targetWind = Math.max(0.08, Math.min(1, breeze + gustWave * 0.72));
        ambientBgWind += (targetWind - ambientBgWind) * Math.min(1, dt * 1.4);
    }

    ambientBgCtx.clearRect(0, 0, ambientBgWidth, ambientBgHeight);

    if (ambientBgMode === "rain") {
        updateAndDrawThunder(dt, strength);
        drawRainDropsAndRipples(dt, strength);
        ambientBgCtx.globalAlpha = 1;
    } else if (ambientBgMode === "rain-trees") {
        // Distant thunder flash & bolt behind the forest silhouette
        updateAndDrawThunder(dt, strength);

        // Soft mist glow at the bottom horizon
        const mistGrad = ambientBgCtx.createLinearGradient(0, ambientBgHeight * 0.52, 0, ambientBgHeight);
        mistGrad.addColorStop(0, "transparent");
        mistGrad.addColorStop(1, ambientBgAccent);
        ambientBgCtx.fillStyle = mistGrad;
        ambientBgCtx.globalAlpha = 0.07 + strength * 0.05 + ambientBgThunder * 0.08;
        ambientBgCtx.fillRect(0, ambientBgHeight * 0.52, ambientBgWidth, ambientBgHeight * 0.48);

        // Back rain behind the trees
        drawRainDropsAndRipples(dt, strength, 0);

        // Two large articulated framing trees with wind- & cursor-reactive boughs
        const treeAlpha = 0.72 + strength * 0.18;
        for (let t = 0; t < ambientBgTrees.length; t += 1) {
            const tree = ambientBgTrees[t];
            ambientBgCtx.globalAlpha = treeAlpha;
            ambientBgCtx.drawImage(tree.trunkCanvas, 0, 0, ambientBgWidth, ambientBgHeight);
            for (let b = 0; b < tree.boughs.length; b += 1) {
                const bough = tree.boughs[b];
                if (ambientCursor.active) {
                    const boughX = bough.pivotX + bough.tipOffsetX;
                    const boughY = bough.pivotY + bough.tipOffsetY;
                    const dist = Math.hypot(ambientCursor.x - boughX, ambientCursor.y - boughY);
                    if (dist < 220) {
                        const influence = 1 - dist / 220;
                        const push = Math.max(-0.14, Math.min(0.14, ambientCursor.vx * 0.00016 + (ambientCursor.x - boughX) * -0.00022)) * influence;
                        bough.cursorAngle += (push - bough.cursorAngle) * Math.min(1, dt * 8);
                    } else {
                        bough.cursorAngle *= Math.max(0, 1 - dt * 3.2);
                    }
                } else {
                    bough.cursorAngle *= Math.max(0, 1 - dt * 3.2);
                }
                const windPush = ambientBgWind * bough.flex * (tree.side === "left" ? 1 : 0.78);
                const sway = Math.sin(ambientBgTime * bough.speed + bough.phase) * bough.flex * (0.45 + ambientBgWind * 0.85);
                const angle = windPush + sway + bough.cursorAngle;
                ambientBgCtx.save();
                ambientBgCtx.translate(bough.pivotX, bough.pivotY);
                ambientBgCtx.rotate(angle);
                ambientBgCtx.drawImage(bough.canvas, -bough.originX, -bough.originY, bough.width, bough.height);
                ambientBgCtx.restore();
            }
        }

        // Foreground wind-blown rain & ripples in front of the trees
        drawRainDropsAndRipples(dt, strength, 1);
        ambientBgCtx.globalAlpha = 1;
    } else if (ambientBgMode === "fireflies") {
        const cursorSpeed = Math.hypot(ambientCursor.vx, ambientCursor.vy);
        // Soft warm lantern glow around the cursor
        if (ambientCursor.active) {
            const lanternGrad = ambientBgCtx.createRadialGradient(
                ambientCursor.x, ambientCursor.y, 4,
                ambientCursor.x, ambientCursor.y, 170
            );
            lanternGrad.addColorStop(0, ambientBgAccent);
            lanternGrad.addColorStop(1, "transparent");
            ambientBgCtx.fillStyle = lanternGrad;
            ambientBgCtx.globalAlpha = 0.09 * strength;
            ambientBgCtx.beginPath();
            ambientBgCtx.arc(ambientCursor.x, ambientCursor.y, 170, 0, Math.PI * 2);
            ambientBgCtx.fill();
        }
        ambientBgCtx.fillStyle = ambientBgAccent;
        for (let i = 0; i < ambientBgParticles.length; i += 1) {
            const orb = ambientBgParticles[i];
            let extraVx = 0;
            let extraVy = 0;
            let nearBoost = 0;
            if (ambientCursor.active) {
                const dx = ambientCursor.x - orb.x;
                const dy = ambientCursor.y - orb.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 240 && dist > 1) {
                    const pull = 1 - dist / 240;
                    nearBoost = pull;
                    const nx = dx / dist;
                    const ny = dy / dist;
                    if (cursorSpeed > 820) {
                        // Fast swipe playfully scatters fireflies outward
                        extraVx = -nx * 190 * pull;
                        extraVy = -ny * 190 * pull;
                    } else {
                        // Gentle lantern orbit/attraction toward the cursor
                        extraVx = (nx * 46 - ny * 38) * pull;
                        extraVy = (ny * 46 + nx * 38) * pull;
                    }
                }
            }
            orb.x += (orb.vx + Math.sin(ambientBgTime * 0.9 + orb.phase) * 14 + extraVx) * dt;
            orb.y += (orb.vy + extraVy) * dt;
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
            ambientBgCtx.globalAlpha = Math.min(0.95, (0.14 + pulse * 0.46 + nearBoost * 0.34) * (0.45 + strength * 0.55));
            ambientBgCtx.beginPath();
            ambientBgCtx.arc(orb.x, orb.y, orb.r * (0.85 + pulse * 0.3 + nearBoost * 0.45), 0, Math.PI * 2);
            ambientBgCtx.fill();
            ambientBgCtx.globalAlpha = Math.min(0.45, (0.06 + pulse * 0.14 + nearBoost * 0.16) * strength);
            ambientBgCtx.beginPath();
            ambientBgCtx.arc(orb.x, orb.y, orb.r * (3.1 + nearBoost * 1.4), 0, Math.PI * 2);
            ambientBgCtx.fill();
        }
        ambientBgCtx.globalAlpha = 1;
    } else if (ambientBgMode === "aurora") {
        // Smoothly lag cursor position so aurora curtains flow like silk
        const targetAx = ambientCursor.active ? ambientCursor.x : ambientBgWidth * 0.5;
        const targetAy = ambientCursor.active ? ambientCursor.y : ambientBgHeight * 0.4;
        if (!ambientCursor.auroraX && !ambientCursor.auroraY) {
            ambientCursor.auroraX = targetAx;
            ambientCursor.auroraY = targetAy;
        }
        ambientCursor.auroraX += (targetAx - ambientCursor.auroraX) * Math.min(1, dt * 3.8);
        ambientCursor.auroraY += (targetAy - ambientCursor.auroraY) * Math.min(1, dt * 3.8);

        const ribbons = 3;
        const step = Math.max(24, Math.round(ambientBgWidth / 48));
        const cursorSpread = Math.max(180, ambientBgWidth * 0.18);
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
                let cursorPull = 0;
                if (ambientCursor.active) {
                    const dx = (x - ambientCursor.auroraX) / cursorSpread;
                    const gauss = Math.exp(-(dx * dx));
                    const pullStrength = 0.48 - r * 0.08;
                    cursorPull = (ambientCursor.auroraY - baseY) * gauss * pullStrength * (0.65 + strength * 0.35);
                }
                ambientBgCtx.lineTo(x, baseY + wave + cursorPull);
            }
            ambientBgCtx.lineTo(ambientBgWidth, ambientBgHeight);
            ambientBgCtx.closePath();
            ambientBgCtx.fill();
        }
        // Soft shimmer veil trailing the cursor across the aurora
        if (ambientCursor.active) {
            const veilGrad = ambientBgCtx.createRadialGradient(
                ambientCursor.auroraX, ambientCursor.auroraY, 8,
                ambientCursor.auroraX, ambientCursor.auroraY, 260
            );
            veilGrad.addColorStop(0, ambientBgAccent);
            veilGrad.addColorStop(1, "transparent");
            ambientBgCtx.fillStyle = veilGrad;
            ambientBgCtx.globalAlpha = 0.085 * strength;
            ambientBgCtx.beginPath();
            ambientBgCtx.arc(ambientCursor.auroraX, ambientCursor.auroraY, 260, 0, Math.PI * 2);
            ambientBgCtx.fill();
        }
        ambientBgCtx.globalAlpha = 1;
    }

    // Dampen cursor velocity smoothly when the pointer stops moving
    ambientCursor.vx *= Math.max(0, 1 - dt * 5);
    ambientCursor.vy *= Math.max(0, 1 - dt * 5);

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
    const allowedModes = new Set(["none", "petals", "rain", "rain-trees", "fireflies", "aurora"]);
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
        ambientBgIntensityInput.style.setProperty("--slider-progress", `${ambientBgIntensity}%`);
    }
    if (ambientBgIntensityValue) {
        ambientBgIntensityValue.value = `${ambientBgIntensity}%`;
        ambientBgIntensityValue.textContent = `${ambientBgIntensity}%`;
    }
    if (welcomeBgIntensityInput) {
        welcomeBgIntensityInput.value = String(ambientBgIntensity);
        welcomeBgIntensityInput.style.setProperty("--slider-progress", `${ambientBgIntensity}%`);
    }
    if (welcomeBgIntensityValue) {
        welcomeBgIntensityValue.value = `${ambientBgIntensity}%`;
        welcomeBgIntensityValue.textContent = `${ambientBgIntensity}%`;
    }
    welcomeAtmoButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.welcomeAtmo === ambientBgMode));
    });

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
    refreshAmbientBgColors(false);
    seedAmbientBgParticles();
    startAmbientBg();
}

ambientBgModeSelect?.addEventListener("change", () => {
    updateAmbientBg(ambientBgModeSelect.value, ambientBgIntensity);
});
ambientBgIntensityInput?.addEventListener("input", () => {
    updateAmbientBg(ambientBgMode, ambientBgIntensityInput.value);
});
welcomeBgIntensityInput?.addEventListener("input", () => {
    updateAmbientBg(ambientBgMode, welcomeBgIntensityInput.value);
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
welcomeJellyIntensityInput?.addEventListener("input", () => {
    updateJellyIntensity(welcomeJellyIntensityInput.value);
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

    // Track global cursor position and velocity for reactive atmospheres
    const now = performance.now();
    if (ambientCursor.lastX !== null && ambientCursor.lastTime > 0) {
        const elapsed = Math.max((now - ambientCursor.lastTime) / 1000, 0.008);
        const rawVx = (event.clientX - ambientCursor.lastX) / elapsed;
        const rawVy = (event.clientY - ambientCursor.lastY) / elapsed;
        ambientCursor.vx = ambientCursor.vx * 0.45 + Math.max(-2200, Math.min(2200, rawVx)) * 0.55;
        ambientCursor.vy = ambientCursor.vy * 0.45 + Math.max(-2200, Math.min(2200, rawVy)) * 0.55;
    }
    ambientCursor.x = event.clientX;
    ambientCursor.y = event.clientY;
    ambientCursor.lastX = event.clientX;
    ambientCursor.lastY = event.clientY;
    ambientCursor.lastTime = now;
    ambientCursor.active = true;

    // Gentle cursor breeze wake on falling petals
    if (ambientBgMode === "petals" && targetPetals > 0) {
        const radius = 128;
        const pushScale = Math.min(1.6, 0.55 + Math.hypot(ambientCursor.vx, ambientCursor.vy) / 900);
        for (let i = 0; i < rosePetals.length; i += 1) {
            const petal = rosePetals[i];
            if (petal.hidden || petal.classList.contains("is-landed")) {
                continue;
            }
            const rect = petal.getBoundingClientRect();
            const px = rect.left + rect.width * 0.5;
            const py = rect.top + rect.height * 0.5;
            const dx = px - event.clientX;
            const dy = py - event.clientY;
            const dist = Math.hypot(dx, dy);
            if (dist < radius && dist > 1) {
                const force = (1 - dist / radius) * pushScale;
                const driftX = (Number(petal.dataset.driftX) || 0) + (dx / dist) * 34 * force + ambientCursor.vx * 0.028 * force;
                const driftY = (Number(petal.dataset.driftY) || 0) + (dy / dist) * 18 * force + ambientCursor.vy * 0.015 * force;
                const clampedX = Math.max(-180, Math.min(180, driftX));
                const clampedY = Math.max(-90, Math.min(110, driftY));
                petal.dataset.driftX = clampedX.toFixed(1);
                petal.dataset.driftY = clampedY.toFixed(1);
                petal.style.translate = `${clampedX.toFixed(1)}px ${clampedY.toFixed(1)}px`;
            }
        }
    }

    const hoveredDockList = event.target.closest(".bottom-bar-list");
    if (hoveredDockList) {
        const isVerticalDock = (navigationDock.dataset.dockPosition === "left" || navigationDock.dataset.dockPosition === "right")
            && window.innerWidth > 700;
        const links = [...hoveredDockList.querySelectorAll(".bottom-bar-link")];
        const measurements = links.map((link) => ({
            link,
            bounds: link.getBoundingClientRect(),
            size: isVerticalDock ? link.offsetHeight : link.offsetWidth
        }));
        hoveredDockList.classList.add("is-magnifying");
        measurements.forEach(({ link, bounds, size }) => {
            const distance = Math.hypot(
                event.clientX - (bounds.left + bounds.width / 2),
                event.clientY - (bounds.top + bounds.height / 2)
            );
            const scale = 1 + 0.5 * Math.max(0, 1 - distance / 200);
            const extraSpace = size * (scale - 1);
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
    ambientCursor.active = false;
    ambientCursor.lastX = null;
    ambientCursor.lastY = null;
});
document.addEventListener("pointerleave", () => {
    ambientCursor.active = false;
    ambientCursor.lastX = null;
    ambientCursor.lastY = null;
});
window.addEventListener("blur", () => {
    ambientCursor.active = false;
    ambientCursor.lastX = null;
    ambientCursor.lastY = null;
});

dockLists.forEach((dockList) => {
    dockList.addEventListener("pointerleave", () => {
        dockList.classList.remove("is-magnifying");
        dockList.querySelectorAll(".bottom-bar-link").forEach((link) => {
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
        if (welcomeOverlay && !welcomeOverlay.hidden) {
            closeWelcomeModal();
            return;
        }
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
const savedDockPosition = localStorage.getItem(DOCK_POSITION_KEY) || "bottom";
applyDockPosition(savedDockPosition, false);
resizeAmbientBg();
const savedAmbientBgMode = localStorage.getItem("velvet-bg-mode") || "rain";
const savedAmbientBgIntensity = localStorage.getItem("velvet-bg-intensity");
updateAmbientBg(savedAmbientBgMode, savedAmbientBgIntensity === null ? 60 : savedAmbientBgIntensity, false);
if (!localStorage.getItem(ONBOARDED_KEY)) {
    openWelcomeModal();
}