/**
 * ==========================================================================
 * MAHDI ISLAM | PROFESSIONAL PORTFOLIO
 * Architecture: Ultra-Performance Modular ES6+ Client Engine (60fps)
 * Features:
 *   - rAF-Throttled Probe-Line ScrollSpy (Single-Source Active State)
 *   - Native Inertial Momentum Scrolling with Anchor-Exclusive Smooth Scroll
 *   - Instant Category Filtering with GPU-friendly Fade Transitions
 *   - Mobile Collapsible Narrative & Skill Tier Details Toggles
 *   - Asynchronous Formspree AJAX Submission with Toast Notifications
 *   - Clipboard Coordinate Copying with Real-time Feedback
 *   - Mobile Menu Drawer (Link, Outside-Click & Escape Close)
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // --- 1. TOAST NOTIFICATION UTILITY ---
    const toastContainer = document.getElementById('toastContainer');

    /**
     * Display a sleek obsidian toast notification.
     * @param {string} message - Message text to display
     * @param {'mint' | 'amber'} type - Accent glow theme
     * @param {number} duration - Auto dismiss timeout in ms
     */
    function showToast(message, type = 'mint', duration = 3800) {
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const iconName = type === 'mint' ? 'checkmark-circle-outline' : 'alert-circle-outline';
        toast.innerHTML = `
            <ion-icon name="${iconName}"></ion-icon>
            <span>${message}</span>
        `;

        toastContainer.appendChild(toast);

        // Auto removal after duration
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(12px) scale(0.96)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 200);
        }, duration);
    }

    // --- 2. 60FPS SINGLE-SOURCE SCROLLSPY (rAF-THROTTLED PROBE LINE) ---
    const navLinks = document.querySelectorAll('.nav-link');
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    const dockItems = document.querySelectorAll('.dock-item');
    const sections = Array.from(document.querySelectorAll('section[id]'));
    let lastActiveId = '';
    let scrollSpyRafId = 0;
    let scrollSpyLockUntil = 0;
    let scrollSpyUnlockTimer = 0;

    function updateActiveNavigation(activeId) {
        if (!activeId || activeId === lastActiveId) return;
        lastActiveId = activeId;

        navLinks.forEach(link => {
            const target = (link.getAttribute('href') || '').replace(/^#/, '');
            link.classList.toggle('active', target === activeId);
        });

        sidebarLinks.forEach(link => {
            const target = link.getAttribute('data-target') || '';
            link.classList.toggle('active', target === activeId);
        });

        dockItems.forEach(dock => {
            const target = dock.getAttribute('data-target') || '';
            dock.classList.toggle('active', target === activeId);
        });
    }

    function computeActiveSection() {
        scrollSpyRafId = 0;

        if (performance.now() < scrollSpyLockUntil) return;
        if (sections.length === 0) return;

        const scrollY = window.scrollY || window.pageYOffset || 0;
        const docHeight = document.documentElement.scrollHeight;

        // Top boundary guard
        if (scrollY < 90) {
            updateActiveNavigation('home');
            return;
        }

        // Bottom boundary guard
        if (window.innerHeight + scrollY >= docHeight - 48) {
            updateActiveNavigation('contact');
            return;
        }

        // Viewport probe line
        const probeY = scrollY + Math.min(window.innerHeight * 0.35, 280);
        let activeId = sections[0].id || 'home';

        for (let i = 0; i < sections.length; i++) {
            const sec = sections[i];
            const secTop = sec.getBoundingClientRect().top + scrollY;
            if (secTop <= probeY) {
                activeId = sec.id;
            } else {
                break;
            }
        }

        updateActiveNavigation(activeId);
    }

    function scheduleScrollSpy() {
        if (scrollSpyRafId) return;
        scrollSpyRafId = window.requestAnimationFrame(computeActiveSection);
    }

    function lockScrollSpy(durationMs = 750) {
        scrollSpyLockUntil = performance.now() + durationMs;
        if (scrollSpyUnlockTimer) {
            clearTimeout(scrollSpyUnlockTimer);
        }
        scrollSpyUnlockTimer = setTimeout(() => {
            scrollSpyLockUntil = 0;
            scheduleScrollSpy();
        }, durationMs + 16);
    }

    function releaseScrollSpyLock() {
        if (scrollSpyLockUntil > 0) {
            scrollSpyLockUntil = 0;
            if (scrollSpyUnlockTimer) {
                clearTimeout(scrollSpyUnlockTimer);
                scrollSpyUnlockTimer = 0;
            }
            scheduleScrollSpy();
        }
    }

    window.addEventListener('scroll', scheduleScrollSpy, { passive: true });
    window.addEventListener('resize', scheduleScrollSpy, { passive: true });
    window.addEventListener('wheel', releaseScrollSpyLock, { passive: true });
    window.addEventListener('touchstart', releaseScrollSpyLock, { passive: true });

    // Initial sync on load
    computeActiveSection();

    // --- 3. EXCLUSIVE ANCHOR-CLICK SMOOTH SCROLLING ---
    // Preserves 100% native inertial momentum on mousewheel and touch gestures
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || href.length <= 1) return;

            const targetId = href.slice(1);
            const target = document.getElementById(targetId);
            if (!target) return;

            e.preventDefault();
            updateActiveNavigation(targetId);
            lockScrollSpy(750);

            if (targetId === 'home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }

            if (typeof this.blur === 'function') {
                this.blur();
            }
        });
    });

    // --- 4. MOBILE MENU DRAWER (LINK, OUTSIDE-CLICK & ESCAPE) ---
    const mobileToggle = document.getElementById('mobileToggle');
    const navLinksWrapper = document.getElementById('navLinksWrapper');
    const navbar = document.getElementById('navbar');

    function setMobileMenuOpen(isOpen) {
        if (!mobileToggle || !navLinksWrapper) return;
        mobileToggle.classList.toggle('active', isOpen);
        navLinksWrapper.classList.toggle('open', isOpen);
        mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    if (mobileToggle && navLinksWrapper) {
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isCurrentlyOpen = navLinksWrapper.classList.contains('open');
            setMobileMenuOpen(!isCurrentlyOpen);
        });

        // Close mobile drawer when any link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                setMobileMenuOpen(false);
            });
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!navLinksWrapper.classList.contains('open')) return;
            if (navbar && !navbar.contains(e.target)) {
                setMobileMenuOpen(false);
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinksWrapper.classList.contains('open')) {
                setMobileMenuOpen(false);
                mobileToggle.focus();
            }
        });
    }

    // --- 5. MOBILE DE-CLUTTER TOGGLES (ABOUT READ MORE & SKILLS DETAILS) ---
    const aboutToggleBtn = document.getElementById('aboutToggleBtn');
    const aboutCollapseBody = document.getElementById('aboutCollapseBody');

    if (aboutToggleBtn && aboutCollapseBody) {
        aboutToggleBtn.addEventListener('click', () => {
            const isExpanded = aboutCollapseBody.classList.toggle('expanded');
            aboutToggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
            const labelSpan = aboutToggleBtn.querySelector('span');
            if (labelSpan) {
                labelSpan.textContent = isExpanded ? 'Show less' : 'Read more';
            }
            scheduleScrollSpy();
        });
    }

    const tierDetailsButtons = document.querySelectorAll('.tier-details-toggle');
    tierDetailsButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tierBlock = btn.closest('.tier-block');
            if (!tierBlock) return;
            const isShown = tierBlock.classList.toggle('show-details');
            btn.setAttribute('aria-expanded', isShown ? 'true' : 'false');
            btn.textContent = isShown ? 'Hide' : 'Details';
            scheduleScrollSpy();
        });
    });

    // --- 6. PROJECT CATEGORY FILTERING ---
    const filterButtons = document.querySelectorAll('#portfolioFilters .filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterButtons.length > 0 && projectCards.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                const selectedCategory = button.getAttribute('data-filter') || 'all';

                projectCards.forEach(card => {
                    const categories = (card.getAttribute('data-category') || '').toLowerCase().split(/\s+/);
                    const shouldDisplay = (selectedCategory === 'all') || categories.includes(selectedCategory);

                    if (shouldDisplay) {
                        card.style.display = 'flex';
                        void card.offsetWidth;
                        card.classList.remove('fade-out');
                        card.classList.add('fade-in');
                    } else {
                        card.classList.remove('fade-in');
                        card.classList.add('fade-out');
                        setTimeout(() => {
                            if (card.classList.contains('fade-out')) {
                                card.style.display = 'none';
                            }
                            scheduleScrollSpy();
                        }, 200);
                    }
                });

                scheduleScrollSpy();
            });

            // Keyboard accessibility for filter tabs
            button.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    button.click();
                }
            });
        });
    }

    // --- 7. ASYNCHRONOUS FORMSPREE SUBMISSION (AJAX) ---
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formFeedback = document.getElementById('formFeedback');

    if (contactForm && submitBtn) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (formFeedback) {
                formFeedback.className = 'form-feedback';
                formFeedback.style.display = 'none';
                formFeedback.textContent = '';
            }

            submitBtn.disabled = true;
            submitBtn.classList.add('loading');

            const formData = new FormData(contactForm);

            try {
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    contactForm.reset();
                    if (formFeedback) {
                        formFeedback.className = 'form-feedback success';
                        formFeedback.textContent = 'Transmission received successfully! Mahdi will respond to your inquiry shortly.';
                        formFeedback.style.display = 'block';
                    }
                    showToast('Transmission received successfully! Thank you.', 'mint');
                } else {
                    const data = await response.json().catch(() => null);
                    let errorMessage = 'Oops! There was an issue submitting your transmission. Please email directly.';
                    if (data && data.errors && data.errors.length > 0) {
                        errorMessage = data.errors.map(err => err.message).join(', ');
                    }
                    if (formFeedback) {
                        formFeedback.className = 'form-feedback error';
                        formFeedback.textContent = errorMessage;
                        formFeedback.style.display = 'block';
                    }
                    showToast('Transmission failed. Direct email available.', 'amber');
                }
            } catch (networkError) {
                if (formFeedback) {
                    formFeedback.className = 'form-feedback error';
                    formFeedback.textContent = 'Network communication failure. Please check your connection or email directly to hello.musanna@proton.me.';
                    formFeedback.style.display = 'block';
                }
                showToast('Network error while transmitting.', 'amber');
            } finally {
                submitBtn.disabled = false;
                submitBtn.classList.remove('loading');
            }
        });
    }

    // --- 8. COPY EMAIL COORDINATES TO CLIPBOARD ---
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const emailCoord = document.getElementById('emailCoord');

    if (copyEmailBtn && emailCoord) {
        copyEmailBtn.addEventListener('click', async () => {
            const emailAddress = emailCoord.textContent.trim();
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(emailAddress);
                } else {
                    const tempInput = document.createElement('input');
                    tempInput.value = emailAddress;
                    document.body.appendChild(tempInput);
                    tempInput.select();
                    document.execCommand('copy');
                    document.body.removeChild(tempInput);
                }
                showToast('Email copied to clipboard: ' + emailAddress, 'mint');
            } catch (err) {
                showToast('Unable to copy. Email: ' + emailAddress, 'amber');
            }
        });
    }

    console.log(
        '%c MI. Portfolio %c 60fps Native Momentum Engine Active ',
        'background: #10b981; color: #070a0f; font-weight: bold; border-radius: 4px; padding: 2px 6px;',
        'background: #0d121c; color: #34d399; border: 1px solid #10b981; border-radius: 4px; padding: 2px 6px;'
    );
});
