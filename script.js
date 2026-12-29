(() => {
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  // Sticky navbar shadow on scroll & clear active state in hero
  const handleScroll = () => {
    if (window.scrollY > 12) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
    if (window.scrollY < 260) {
      navLinks.forEach((link) => link.classList.remove("active"));
    }
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Mobile menu toggle
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (event) => {
      if (!navbar.contains(event.target) && navMenu.classList.contains("open")) {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Active nav link highlighting on scroll
  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  // Scroll reveal animation
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Toast notification + reliable clipboard helper
  const copyBtn = document.getElementById("copyEmailBtn");
  const modalCopyBtn = document.getElementById("modalCopyBtn");
  const emailModal = document.getElementById("emailModal");
  const emailTriggers = Array.from(document.querySelectorAll("[data-email-trigger]"));
  const toast = document.getElementById("toast");
  let toastTimer = null;
  let lastTrigger = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to execCommand fallback
      }
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  };

  const bindCopyButton = (button, idleLabel) => {
    if (!button) return;
    let resetTimer = null;
    button.addEventListener("click", async () => {
      const email = button.dataset.email || "";
      const copied = await copyText(email);
      const labelEl = button.querySelector("span") || button;
      if (copied) {
        button.classList.add("copied");
        labelEl.textContent = "Copied!";
        showToast(`Copied ${email}`);
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          button.classList.remove("copied");
          labelEl.textContent = idleLabel;
        }, 2000);
      } else {
        showToast(`Email: ${email}`);
      }
    });
  };

  bindCopyButton(copyBtn, "Copy email");
  bindCopyButton(modalCopyBtn, "Copy");

  // Email action modal so clicking any email button always works
  const openEmailModal = (trigger) => {
    if (!emailModal) return;
    lastTrigger = trigger || null;
    emailModal.hidden = false;
    const closeBtn = emailModal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  };

  const closeEmailModal = () => {
    if (!emailModal || emailModal.hidden) return;
    emailModal.hidden = true;
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  emailTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      event.preventDefault();
      openEmailModal(trigger);
    });
  });

  if (emailModal) {
    emailModal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-modal]")) {
        closeEmailModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !emailModal.hidden) {
        closeEmailModal();
      }
    });
  }

  // Dynamic footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
