document.addEventListener("DOMContentLoaded", () => {
  const phoneFrame = document.querySelector(".phone-frame");
  const topTabs = Array.from(document.querySelectorAll(".screen-tab"));
  const screens = Array.from(document.querySelectorAll(".screen"));

  const bottomNavInHome = document.querySelector('.screen[data-screen-id="home"] .bottom-nav');
  if (phoneFrame && bottomNavInHome) {
    // Move the bottom nav so it's visible across screens (still positioned absolutely).
    phoneFrame.appendChild(bottomNavInHome);
  }

  const bottomNav = document.querySelector(".bottom-nav");
  const bottomNavItems = bottomNav ? Array.from(bottomNav.querySelectorAll(".bottom-nav__item")) : [];

  let currentScreenId = "onboarding";

  const setActiveScreen = (screenId) => {
    currentScreenId = screenId;

    // Hide modal if switching pages (keeps prototype predictable).
    const reflectionModal = document.getElementById("reflectionModal");
    if (reflectionModal && !reflectionModal.classList.contains("hidden")) {
      closeReflectionModal();
    }

    topTabs.forEach((t) => t.classList.toggle("screen-tab--active", t.dataset.screen === screenId));
    screens.forEach((s) => s.classList.toggle("screen--active", s.dataset.screenId === screenId));

    if (bottomNav) {
      const shouldShow = bottomNavItems.some((it) => it.dataset.screen === screenId);
      bottomNav.classList.toggle("hidden", !shouldShow);
      bottomNavItems.forEach((it) => it.classList.toggle("bottom-nav__item--active", it.dataset.screen === screenId));
    }
  };

  // Top tabs navigation
  topTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveScreen(tab.getAttribute("data-screen"));
    });
  });

  // Bottom nav navigation
  bottomNavItems.forEach((item) => {
    item.addEventListener("click", () => setActiveScreen(item.dataset.screen));
  });

  // Main screen CTAs
  const newGoalBtn = document.getElementById("newGoalBtn");
  const openInsightsBtn = document.getElementById("openInsightsBtn");
  const viewFoodActivityBtn = document.getElementById("viewFoodActivityBtn");
  const setSoftLimitBtn = document.getElementById("setSoftLimitBtn");

  if (newGoalBtn) newGoalBtn.addEventListener("click", () => setActiveScreen("goals"));
  if (openInsightsBtn) openInsightsBtn.addEventListener("click", () => setActiveScreen("insights"));

  if (viewFoodActivityBtn) {
    viewFoodActivityBtn.addEventListener("click", () => {
      setActiveScreen("activity");
      const foodChip = activityChips.find((c) => c.dataset.filter === "Food");
      if (foodChip) foodChip.click();
    });
  }

  if (setSoftLimitBtn) {
    setSoftLimitBtn.addEventListener("click", () => {
      setActiveScreen("goals");
      // Lightweight prototype feedback: briefly highlight the first goal card.
      const firstGoal = document.querySelector('.screen[data-screen-id="goals"] .card.goal-card');
      if (firstGoal) {
        firstGoal.classList.add("card--highlight");
        setTimeout(() => firstGoal.classList.remove("card--highlight"), 1200);
      }
    });
  }

  /* ---------------- Onboarding ---------------- */
  const onboardingScreen = document.querySelector('.screen[data-screen-id="onboarding"]');
  const onboardingSteps = onboardingScreen ? Array.from(onboardingScreen.querySelectorAll(".onboarding-step")) : [];
  const onboardingSkipBtn = document.getElementById("onboardingSkipBtn");
  const onboardingNextBtn = document.getElementById("onboardingNextBtn");
  const onboardingProgressPill = document.getElementById("onboardingProgressPill");
  const onboardingTitle = document.getElementById("onboardingTitle");

  const onboardingTitleByStep = {
    1: "Meet Luma",
    2: "See where your money goes",
    3: "Gentle goals",
    4: "Weekly Money Reflection",
  };

  let onboardingStepIndex = 1;

  const updateOnboarding = (stepIndex) => {
    onboardingStepIndex = stepIndex;
    if (!onboardingSteps.length) return;

    onboardingSteps.forEach((s) => {
      const step = Number(s.dataset.step);
      s.classList.toggle("onboarding-step--active", step === stepIndex);
    });

    if (onboardingProgressPill) onboardingProgressPill.textContent = `${stepIndex} of 4`;
    if (onboardingTitle) onboardingTitle.textContent = onboardingTitleByStep[stepIndex] || "Meet Luma";

    if (onboardingNextBtn) onboardingNextBtn.textContent = stepIndex === 4 ? "Get Started" : "Continue";
  };

  updateOnboarding(1);

  if (onboardingSkipBtn) {
    onboardingSkipBtn.addEventListener("click", () => setActiveScreen("home"));
  }

  if (onboardingNextBtn) {
    onboardingNextBtn.addEventListener("click", () => {
      if (onboardingStepIndex < 4) {
        updateOnboarding(onboardingStepIndex + 1);
      } else {
        setActiveScreen("home");
      }
    });
  }

  /* ---------------- Activity filters + swipe ---------------- */
  const activityScreen = document.querySelector('.screen[data-screen-id="activity"]');
  const activityChips = activityScreen ? Array.from(activityScreen.querySelectorAll('.chip[data-filter]')) : [];
  const activityTransactions = activityScreen ? Array.from(activityScreen.querySelectorAll(".transaction")) : [];

  activityChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      activityChips.forEach((c) => c.classList.remove("chip--selected"));
      chip.classList.add("chip--selected");

      const filter = chip.dataset.filter;
      activityTransactions.forEach((tx) => {
        const cat = tx.dataset.category;
        const shouldShow = filter === "All" || cat === filter;
        tx.style.display = shouldShow ? "" : "none";
      });
    });
  });

  // Simple left swipe to reveal action buttons
  const openTx = (tx) => {
    activityTransactions.forEach((t) => t.classList.remove("transaction--swiped"));
    if (tx) tx.classList.add("transaction--swiped");
  };
  const closeTx = () => activityTransactions.forEach((t) => t.classList.remove("transaction--swiped"));

  activityTransactions.forEach((tx) => {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    tx.addEventListener("touchstart", (e) => {
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      startX = touch.clientX;
      startY = touch.clientY;
      tracking = true;
    });

    tx.addEventListener("touchend", (e) => {
      if (!tracking) return;
      tracking = false;

      const touch = e.changedTouches && e.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (absDx > absDy && dx < -45) {
        openTx(tx);
      } else if (dx > 60) {
        closeTx();
      }
    });

    tx.addEventListener("click", () => {
      // Prototype convenience: click toggles the action reveal.
      const isOpen = tx.classList.contains("transaction--swiped");
      if (isOpen) closeTx();
      else openTx(tx);
    });

    // Swipe actions
    const actions = Array.from(tx.querySelectorAll(".swipe-action"));
    actions.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const action = btn.dataset.action;

        if (action === "hide") {
          tx.style.display = "none";
        } else if (action === "reclassify") {
          const cycle = ["Food", "Rides", "Shopping", "Bills"];
          const current = tx.dataset.category;
          const idx = cycle.indexOf(current);
          const next = cycle[(idx + 1 + cycle.length) % cycle.length];

          tx.dataset.category = next;

          const subtitleEl = tx.querySelector(".item-subtitle");
          if (subtitleEl) {
            const original = subtitleEl.textContent;
            if (original.includes("•")) {
              const prefix = original.split("•")[0].trim();
              subtitleEl.textContent = `${prefix} • ${next}`;
            } else {
              subtitleEl.textContent = next === "Rides" ? "Rides" : next;
            }
          }

          const selectedChip = activityChips.find((c) => c.classList.contains("chip--selected"));
          const filter = selectedChip ? selectedChip.dataset.filter : "All";
          const shouldShow = filter === "All" || next === filter;
          tx.style.display = shouldShow ? "" : "none";
        }
        closeTx();
      });
    });
  });

  if (activityScreen) {
    activityScreen.addEventListener("click", (e) => {
      const target = e.target;
      if (!target) return;
      if (!target.closest(".transaction")) closeTx();
    });
  }

  /* ---------------- Insights segmented control ---------------- */
  const insightsScreen = document.querySelector('.screen[data-screen-id="insights"]');
  const periodButtons = insightsScreen ? Array.from(insightsScreen.querySelectorAll(".segmented-control__btn")) : [];
  periodButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      periodButtons.forEach((b) => b.classList.remove("segmented-control__btn--active"));
      btn.classList.add("segmented-control__btn--active");
    });
  });

  /* ---------------- Weekly Money Reflection modal ---------------- */
  const reflectionModal = document.getElementById("reflectionModal");
  const startReflectionBtn = document.getElementById("startReflectionBtn");
  const reflectionBackBtn = document.getElementById("reflectionBackBtn");
  const reflectionCloseBtn = document.getElementById("reflectionCloseBtn");
  const reflectionNext1Btn = document.getElementById("reflectionNext1Btn");
  const reflectionNext2Btn = document.getElementById("reflectionNext2Btn");
  const reflectionMaybeBtn = document.getElementById("reflectionMaybeBtn");
  const reflectionAcceptBtn = document.getElementById("reflectionAcceptBtn");
  const reflectionDoneBtn = document.getElementById("reflectionDoneBtn");
  const reflectionProgressPill = document.getElementById("reflectionProgressPill");

  const reflectionSteps = reflectionModal ? Array.from(reflectionModal.querySelectorAll(".reflection-step")) : [];
  const reflectionPlanText = reflectionModal ? document.getElementById("reflectionPlanText") : null;
  const reflectionFeelInputs = reflectionModal ? Array.from(reflectionModal.querySelectorAll('input[name="feel"]')) : [];
  const reflectionPickChips = reflectionModal ? Array.from(reflectionModal.querySelectorAll('.chip-group--modal .chip[data-pick]')) : [];

  let reflectionStepIndex = 1;
  let lastScreenBeforeReflection = "insights";
  let reflectionState = {
    feel: null,
    pick: null,
  };

  const setReflectionStep = (stepIndex) => {
    reflectionStepIndex = stepIndex;
    reflectionSteps.forEach((s) => {
      const step = Number(s.dataset.reflectionStep);
      s.classList.toggle("reflection-step--active", step === stepIndex);
    });
    if (reflectionProgressPill) reflectionProgressPill.textContent = `Step ${stepIndex} of 4`;
  };

  const openReflectionModal = () => {
    if (!reflectionModal) return;
    lastScreenBeforeReflection = currentScreenId;
    reflectionState = { feel: null, pick: null };
    reflectionFeelInputs.forEach((i) => (i.checked = false));
    reflectionPickChips.forEach((c) => c.classList.remove("chip--selected"));

    reflectionStepIndex = 1;
    setReflectionStep(1);
    reflectionModal.classList.remove("hidden");
  };

  const closeReflectionModal = () => {
    if (!reflectionModal) return;
    reflectionModal.classList.add("hidden");
    setActiveScreen(lastScreenBeforeReflection);
  };

  if (startReflectionBtn) {
    startReflectionBtn.addEventListener("click", () => {
      if (insightsScreen) setActiveScreen("insights");
      openReflectionModal();
    });
  }

  if (reflectionCloseBtn) {
    reflectionCloseBtn.addEventListener("click", closeReflectionModal);
  }

  if (reflectionBackBtn) {
    reflectionBackBtn.addEventListener("click", () => {
      if (reflectionStepIndex > 1) {
        setReflectionStep(reflectionStepIndex - 1);
      } else {
        closeReflectionModal();
      }
    });
  }

  if (reflectionNext1Btn) {
    reflectionNext1Btn.addEventListener("click", () => {
      const selected = reflectionModal.querySelector('input[name="feel"]:checked');
      reflectionState.feel = selected ? selected.value : "Okay";
      setReflectionStep(2);
    });
  }

  if (reflectionPickChips.length) {
    reflectionPickChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        reflectionPickChips.forEach((c) => c.classList.remove("chip--selected"));
        chip.classList.add("chip--selected");
        reflectionState.pick = chip.dataset.pick;

        if (reflectionPlanText) {
          const map = {
            Food: "Food delivery cap",
            Rides: "Rides soft limit",
            Shopping: "Shopping pause window",
            Bills: "Bills auto-check-in",
          };
          const plan = map[reflectionState.pick] || "a small cap";
          reflectionPlanText.textContent = `Try “${plan}” at ₹X next week.`;
        }
      });
    });
  }

  if (reflectionNext2Btn) {
    reflectionNext2Btn.addEventListener("click", () => {
      if (!reflectionState.pick) {
        // Default suggestion if user skips selection.
        reflectionState.pick = "Food";
        const defaultChip = reflectionPickChips.find((c) => c.dataset.pick === "Food");
        if (defaultChip) defaultChip.click();
      }
      setReflectionStep(3);
    });
  }

  const acceptPlan = () => {
    setReflectionStep(4);
  };

  if (reflectionMaybeBtn) reflectionMaybeBtn.addEventListener("click", acceptPlan);
  if (reflectionAcceptBtn) reflectionAcceptBtn.addEventListener("click", acceptPlan);

  if (reflectionDoneBtn) {
    reflectionDoneBtn.addEventListener("click", () => {
      reflectionModal.classList.add("hidden");
      setActiveScreen("insights");
    });
  }

  // Ensure correct initial state for prototype navigation.
  setActiveScreen("onboarding");
});

