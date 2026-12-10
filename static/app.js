
document.addEventListener("DOMContentLoaded", () => {
    // Form elements
    const profileForm = document.getElementById("profileForm");
    const nameInput = document.getElementById("name");
    const bioInput = document.getElementById("bio");
    const imageInput = document.getElementById("imageUrl");

    // Counter elements
    const nameCount = document.getElementById("nameCount");
    const bioCount = document.getElementById("bioCount");

    // Profile card elements
    const cardImage = document.getElementById("cardImage");
    const cardName = document.getElementById("cardName");
    const cardBio = document.getElementById("cardBio");

    // Message elements
    const errorBox = document.getElementById("errorBox");
    const successMessage = document.getElementById("successMessage");

    // Buttons
    const generateBtn = document.getElementById("generateBtn");
    const resetBtn = document.getElementById("resetBtn");

    // Completion indicator elements
    const completionPercent = document.getElementById("completionPercent");
    const completionBar = document.getElementById("completionBar");
    const nameStatus = document.getElementById("nameStatus");
    const bioStatus = document.getElementById("bioStatus");
    const photoStatus = document.getElementById("photoStatus");
    const completionMessage = document.getElementById("completionMessage");

    // Success popup elements
    const successPopup = document.getElementById("successPopup");
    const fireworksContainer = document.getElementById("fireworksContainer");
    const closeSuccessPopup = document.getElementById("closeSuccessPopup");

    const DEFAULT_AVATAR =
        "https://api.dicebear.com/9.x/avataaars/svg?seed=Profile";

    let uploadedPhoto = "";
    let fireworksTimers = [];

    // Live character counters
    function updateCounters() {
        nameCount.textContent = `${nameInput.value.length}/60`;
        bioCount.textContent = `${bioInput.value.length}/280`;
    }

    // Clear messages
    function clearMessages() {
        errorBox.textContent = "";
        errorBox.style.display = "none";
        successMessage.textContent = "";
        successMessage.style.display = "none";
    }

    // Profile completion indicator
    function updateCompletion() {
        const hasName = nameInput.value.trim().length > 0;
        const hasBio = bioInput.value.trim().length > 0;
        const hasPhoto = uploadedPhoto !== "";

        let percentage = 0;

        if (hasName) percentage += 33;
        if (hasBio) percentage += 33;
        if (hasPhoto) percentage += 34;

        completionPercent.textContent = percentage + "%";
        completionBar.style.width = percentage + "%";

        nameStatus.textContent = hasName ? "✓ Name" : "○ Name";
        bioStatus.textContent = hasBio ? "✓ Bio" : "○ Bio";
        photoStatus.textContent = hasPhoto ? "✓ Photo" : "○ Photo";

        nameStatus.className = hasName
            ? "completion-done"
            : "completion-pending";

        bioStatus.className = hasBio
            ? "completion-done"
            : "completion-pending";

        photoStatus.className = hasPhoto
            ? "completion-done"
            : "completion-pending";

        if (percentage === 100) {
            completionMessage.textContent =
                "🎉 Your profile is ready!";
        } else if (percentage >= 66) {
            completionMessage.textContent =
                "Almost there! Complete your profile.";
        } else if (percentage >= 33) {
            completionMessage.textContent =
                "Good start! Add the remaining details.";
        } else {
            completionMessage.textContent =
                "Start filling your profile!";
        }
    }

    // Live name preview
    nameInput.addEventListener("input", () => {
        cardName.textContent =
            nameInput.value.trim() || "Your Name";

        updateCounters();
        updateCompletion();
        clearMessages();
    });

    // Live bio preview
    bioInput.addEventListener("input", () => {
        cardBio.textContent =
            bioInput.value.trim() || "Your bio will appear here...";

        updateCounters();
        updateCompletion();
        clearMessages();
    });

    // Profile photo URL preview
    imageInput.addEventListener("input", () => {
        clearMessages();

        uploadedPhoto = imageInput.value.trim();

        cardImage.src = uploadedPhoto || DEFAULT_AVATAR;

        updateCompletion();
    });

    // Handle invalid image URL
    cardImage.addEventListener("error", () => {
        if (cardImage.src !== DEFAULT_AVATAR) {
            cardImage.src = DEFAULT_AVATAR;
        }
    });

    // Theme selection
    const themeButtons = document.querySelectorAll(".theme-choice");

    themeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selectedTheme = button.dataset.theme;

            document.body.dataset.theme = selectedTheme;

            themeButtons.forEach((item) => {
                item.classList.remove("active");
            });

            button.classList.add("active");
        });
    });

    // Fireworks animation
    function launchFirework() {
        const rocket = document.createElement("div");
        rocket.className = "firework";

        const x = Math.random() * 80 + 10;
        rocket.style.left = x + "%";

        fireworksContainer.appendChild(rocket);

        const burstTimer = setTimeout(() => {
            const burstY =
                window.innerHeight * (0.2 + Math.random() * 0.35);

            const colors = [
                "#facc15",
                "#fb7185",
                "#22d3ee",
                "#a78bfa",
                "#4ade80",
                "#ffffff"
            ];

            for (let i = 0; i < 35; i++) {
                const spark = document.createElement("div");
                spark.className = "spark";

                const angle = (Math.PI * 2 * i) / 35;
                const distance = 60 + Math.random() * 90;

                spark.style.left = x + "%";
                spark.style.top = burstY + "px";

                spark.style.background =
                    colors[Math.floor(Math.random() * colors.length)];

                spark.style.setProperty(
                    "--x",
                    Math.cos(angle) * distance + "px"
                );

                spark.style.setProperty(
                    "--y",
                    Math.sin(angle) * distance + "px"
                );

                fireworksContainer.appendChild(spark);

                setTimeout(() => spark.remove(), 1300);
            }

            rocket.remove();
        }, 950);

        fireworksTimers.push(burstTimer);
    }

    // Show success popup
    function showSuccessPopup() {
        fireworksContainer.innerHTML = "";
        successPopup.classList.add("show");

        for (let i = 0; i < 9; i++) {
            const timer = setTimeout(() => {
                launchFirework();
            }, i * 350);

            fireworksTimers.push(timer);
        }
    }

    // Close success popup
    closeSuccessPopup.addEventListener("click", () => {
        successPopup.classList.remove("show");

        fireworksTimers.forEach((timer) => clearTimeout(timer));
        fireworksTimers = [];

        fireworksContainer.innerHTML = "";
    });

    // Generate profile
    profileForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        clearMessages();

        const name = nameInput.value.trim();
        const bio = bioInput.value.trim();
        const imageUrl = imageInput.value.trim() || DEFAULT_AVATAR;

        if (!name || !bio) {
            errorBox.textContent =
                "Please enter both your name and bio.";

            errorBox.style.display = "block";
            return;
        }

        if (name.length > 60 || bio.length > 280) {
            errorBox.textContent =
                "Please check the character limits.";

            errorBox.style.display = "block";
            return;
        }

        if (
            imageUrl !== DEFAULT_AVATAR &&
            !imageUrl.startsWith("https://")
        ) {
            errorBox.textContent =
                "Please enter a valid HTTPS image URL.";

            errorBox.style.display = "block";
            return;
        }

        generateBtn.disabled = true;
        generateBtn.textContent = "Generating...";

        try {
            const response = await fetch("/profile", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    bio: bio,
                    image_url: imageUrl
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                errorBox.textContent =
                    result.errors
                        ? result.errors.join(" ")
                        : result.message || "Something went wrong.";

                errorBox.style.display = "block";
                return;
            }

            // Show fireworks and success popup
            successMessage.style.display = "none";
            showSuccessPopup();

        } catch (error) {
            errorBox.textContent =
                "Unable to connect to the server. Please try again.";

            errorBox.style.display = "block";

        } finally {
            generateBtn.disabled = false;
            generateBtn.textContent = "Generate Profile";
        }
    });

    // Reset everything
    resetBtn.addEventListener("click", () => {
        profileForm.reset();

        uploadedPhoto = "";

        cardName.textContent = "Your Name";
        cardBio.textContent = "Your bio will appear here...";
        cardImage.src = DEFAULT_AVATAR;

        document.body.dataset.theme = "violet";

        themeButtons.forEach((button) => {
            button.classList.toggle(
                "active",
                button.dataset.theme === "violet"
            );
        });

        updateCounters();
        updateCompletion();
        clearMessages();

        successPopup.classList.remove("show");
        fireworksContainer.innerHTML = "";

        fireworksTimers.forEach((timer) => clearTimeout(timer));
        fireworksTimers = [];
    });

    // Initial setup
    cardImage.src = DEFAULT_AVATAR;

    updateCounters();
    updateCompletion();
});
