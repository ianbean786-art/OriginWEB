if (localStorage.getItem("originSetupWizardComplete") === "1") {
    addNotification(
        "/OriginWEB/originData/iconPacks/origin_icon/system_settings.png",
        "OriginWEB",
        `Welcome to OriginWEB V${vst}`,
        "app_settings"
    );
} else {
    const styleLink = document.createElement("link");
    styleLink.rel = "stylesheet";
    styleLink.href = "/OriginWEB/css/setupWizard.css";
    document.head.appendChild(styleLink);

    const wizard = document.createElement("section");
    wizard.className = "setupWizard";
    wizard.setAttribute("role", "dialog");
    wizard.setAttribute("aria-modal", "true");
    wizard.setAttribute("aria-labelledby", "setupWizardTitle");
    wizard.innerHTML = `
        <div class="setupWizard__card">
            <div class="setupWizard__topline">ORIGINOS WEB</div>
            <div class="setupWizard__progress" aria-hidden="true"><span></span></div>
            <div class="setupWizard__step" data-step="0">
                <div class="setupWizard__orb" aria-hidden="true">O</div>
                <p class="setupWizard__eyebrow">A fresh start</p>
                <h1 id="setupWizardTitle">Welcome</h1>
                <p class="setupWizard__copy">Set up your OriginOS WEB experience. These choices stay in this browser.</p>
            </div>
            <div class="setupWizard__step" data-step="1" hidden>
                <p class="setupWizard__eyebrow">Connectivity</p>
                <h1>Wi-Fi</h1>
                <p class="setupWizard__copy">This is a visual demo. The browser cannot connect to real Wi-Fi networks.</p>
                <div class="setupWizard__options" role="group" aria-label="Demo Wi-Fi choice">
                    <button class="setupWizard__option is-selected" type="button" data-wifi="Home network">
                        <span><strong>Home network</strong><small>Connected for this demo</small></span><span aria-hidden="true">●</span>
                    </button>
                    <button class="setupWizard__option" type="button" data-wifi="Skip Wi-Fi">
                        <span><strong>Set up offline</strong><small>Continue without a network</small></span><span aria-hidden="true">○</span>
                    </button>
                </div>
            </div>
            <div class="setupWizard__step" data-step="2" hidden>
                <p class="setupWizard__eyebrow">Profile</p>
                <h1>Set up your account</h1>
                <p class="setupWizard__copy">OriginOS WEB has no account service. Add a local display name only; don’t enter a real password.</p>
                <label class="setupWizard__label" for="setupWizardName">Display name</label>
                <input class="setupWizard__input" id="setupWizardName" maxlength="30" autocomplete="nickname" placeholder="Your name" />
                <p class="setupWizard__hint">Saved only in this browser.</p>
            </div>
            <div class="setupWizard__step" data-step="3" hidden>
                <p class="setupWizard__eyebrow">Bring your stuff</p>
                <h1>Transfer data</h1>
                <p class="setupWizard__copy">There is no cloud restore in this web demo. Your existing browser settings and home-screen layout stay where they are.</p>
                <div class="setupWizard__note">No data will be uploaded or transferred.</div>
            </div>
            <div class="setupWizard__step" data-step="4" hidden>
                <p class="setupWizard__eyebrow">Ready when you are</p>
                <h1>Make it yours</h1>
                <p class="setupWizard__copy">You can change your wallpaper, icons, navigation, and appearance later in Settings.</p>
                <div class="setupWizard__note">Setup choices can be changed later. Enjoy exploring OriginOS WEB.</div>
            </div>
            <div class="setupWizard__footer">
                <button class="setupWizard__back" type="button" hidden>Back</button>
                <button class="setupWizard__next" type="button">Get started</button>
            </div>
            <button class="setupWizard__skip" type="button">Skip setup</button>
        </div>
    `;
    document.body.appendChild(wizard);

    const steps = Array.from(wizard.querySelectorAll(".setupWizard__step"));
    const progress = wizard.querySelector(".setupWizard__progress span");
    const next = wizard.querySelector(".setupWizard__next");
    const back = wizard.querySelector(".setupWizard__back");
    const skip = wizard.querySelector(".setupWizard__skip");
    const nameInput = wizard.querySelector("#setupWizardName");
    let stepIndex = 0;
    let selectedWifi = "Home network";

    wizard.querySelectorAll("[data-wifi]").forEach((option) => {
        option.addEventListener("click", () => {
            selectedWifi = option.dataset.wifi;
            wizard.querySelectorAll("[data-wifi]").forEach((item) => {
                item.classList.toggle("is-selected", item === option);
                item.lastElementChild.textContent = item === option ? "●" : "○";
            });
        });
    });

    function renderStep() {
        steps.forEach((step, index) => {
            step.hidden = index !== stepIndex;
        });
        progress.style.width = `${((stepIndex + 1) / steps.length) * 100}%`;
        back.hidden = stepIndex === 0;
        next.textContent = stepIndex === 0 ? "Get started" : stepIndex === steps.length - 1 ? "Finish" : "Continue";
    }

    function finishSetup(skipped = false) {
        const name = nameInput.value.trim();
        if (name) {
            localStorage.setItem("originSetupDisplayName", name);
            localStorage.setItem("phoneName", name);
        }
        localStorage.setItem("originSetupWifiChoice", selectedWifi);
        localStorage.setItem("originSetupWizardComplete", "1");
        wizard.classList.add("is-closing");
        setTimeout(() => wizard.remove(), 220);
        addNotification(
            "/OriginWEB/originData/iconPacks/origin_icon/system_settings.png",
            "OriginWEB",
            skipped ? "Setup skipped. You can explore Settings anytime." : `Setup complete. Welcome${name ? `, ${name}` : ""}!`,
            "app_settings"
        );
    }

    next.addEventListener("click", () => {
        if (stepIndex === steps.length - 1) {
            finishSetup();
            return;
        }
        stepIndex = Math.min(stepIndex + 1, steps.length - 1);
        renderStep();
    });
    back.addEventListener("click", () => {
        stepIndex = Math.max(stepIndex - 1, 0);
        renderStep();
    });
    skip.addEventListener("click", () => finishSetup(true));
    wizard.addEventListener("keydown", (event) => {
        if (event.key === "Escape") finishSetup(true);
    });
    renderStep();
}
