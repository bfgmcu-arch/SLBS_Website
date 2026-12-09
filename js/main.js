document.addEventListener('DOMContentLoaded', () => {
    /* Mobile Navigation Drawer */
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        const closeMenu = () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        };

        hamburger.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('active');
            hamburger.classList.toggle('active', isOpen);
            hamburger.setAttribute('aria-expanded', String(isOpen));
            document.body.style.overflow = isOpen ? 'hidden' : '';
        });

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navMenu.classList.contains('active')) {
                closeMenu();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 980 && navMenu.classList.contains('active')) {
                closeMenu();
            }
        });
    }

    /* FAQ Accordion */
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach((item) => {
        const button = item.querySelector('.faq-question');
        if (!button) return;

        button.addEventListener('click', () => {
            const isOpen = item.classList.toggle('open');
            button.setAttribute('aria-expanded', String(isOpen));
        });
    });

    /* Copy Email Button */
    const copyButtons = document.querySelectorAll('[data-copy-email]');
    copyButtons.forEach((btn) => {
        btn.addEventListener('click', async () => {
            const email = btn.getAttribute('data-copy-email');
            if (!email) return;

            try {
                await navigator.clipboard.writeText(email);
                const originalText = btn.textContent;
                btn.textContent = 'Copied!';
                setTimeout(() => {
                    btn.textContent = originalText;
                }, 2200);
            } catch {
                window.location.href = `mailto:${email}`;
            }
        });
    });

    /* Direct Notification Forms (No email client needed) */
    const attachNotificationForm = ({ formId, feedbackId, submitBtnId, buildPayload, successHtml }) => {
        const form = document.getElementById(formId);
        const feedback = document.getElementById(feedbackId);
        const submitBtn = document.getElementById(submitBtnId);

        if (!form || !feedback) return;

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (submitBtn && submitBtn.disabled) return;

            const honey = form.querySelector('input[name="_honey"]');
            if (honey && honey.value.trim() !== '') {
                form.reset();
                feedback.innerHTML = successHtml;
                feedback.classList.remove('error');
                feedback.classList.add('visible');
                return;
            }

            const originalBtnText = submitBtn ? submitBtn.textContent : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending...';
            }

            feedback.classList.remove('visible', 'error');

            const fieldValues = Array.from(form.elements)
                .filter((el) => el.id && el.name && el.type !== 'hidden' && el.name !== '_honey')
                .map((el) => [el.id, el.value]);

            const payload = new URLSearchParams(buildPayload());
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);

            let settled = false;
            let showedOptimistic = false;

            const showSuccess = () => {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                }
                form.reset();
                feedback.innerHTML = successHtml;
                feedback.classList.remove('error');
                feedback.classList.add('visible');
            };

            const fastFeedbackTimer = setTimeout(() => {
                if (settled) return;
                showedOptimistic = true;
                showSuccess();
            }, 900);

            try {
                const response = await fetch('https://formsubmit.co/ajax/studentledbusinesssolutions@gmail.com', {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                    },
                    body: payload,
                    keepalive: true,
                    signal: controller.signal,
                });

                const result = await response.json().catch(() => ({}));
                if (!response.ok || result.success === false || result.success === 'false') {
                    throw new Error(result.message || 'Submission failed');
                }

                settled = true;
                clearTimeout(fastFeedbackTimer);
                if (!showedOptimistic) {
                    showSuccess();
                }
            } catch {
                settled = true;
                clearTimeout(fastFeedbackTimer);
                if (showedOptimistic) {
                    fieldValues.forEach(([id, val]) => {
                        const el = document.getElementById(id);
                        if (el) el.value = val;
                    });
                }
                feedback.innerHTML = 'We could not send your request right now. Please try again in a moment, or reach us directly at <a href="mailto:studentledbusinesssolutions@gmail.com">studentledbusinesssolutions@gmail.com</a>.';
                feedback.classList.add('visible', 'error');
            } finally {
                clearTimeout(timeoutId);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                }
            }
        });
    };

    attachNotificationForm({
        formId: 'contact-request-form',
        feedbackId: 'form-feedback',
        submitBtnId: 'contact-submit-btn',
        buildPayload: () => {
            const name = document.getElementById('contact-name')?.value.trim() || '';
            const business = document.getElementById('contact-business')?.value.trim() || '';
            const contactInfo = document.getElementById('contact-email')?.value.trim() || '';
            const service = document.getElementById('contact-topic')?.value || 'AI Budgeting Tool';
            const message = document.getElementById('contact-message')?.value.trim() || '';
            return {
                _subject: `Setup Request: ${service}${business ? ` (${business})` : ''}`,
                _template: 'table',
                _captcha: 'false',
                Name: name,
                Business: business || 'Not specified',
                'Contact Info': contactInfo,
                'Requested Service': service,
                Note: message || 'Interested in scheduling a free setup.',
            };
        },
        successHtml: '<strong>Setup request received!</strong> Our team has been notified and will reach out soon to schedule your visit.',
    });

    attachNotificationForm({
        formId: 'volunteer-request-form',
        feedbackId: 'volunteer-feedback',
        submitBtnId: 'volunteer-submit-btn',
        buildPayload: () => {
            const name = document.getElementById('volunteer-name')?.value.trim() || '';
            const background = document.getElementById('volunteer-background')?.value.trim() || '';
            const contactInfo = document.getElementById('volunteer-contact')?.value.trim() || '';
            const role = document.getElementById('volunteer-role')?.value || 'General Volunteering';
            const message = document.getElementById('volunteer-message')?.value.trim() || '';
            return {
                _subject: `Volunteer Interest: ${role} (${name || 'New Volunteer'})`,
                _template: 'table',
                _captcha: 'false',
                Name: name,
                'School / Background': background || 'Not specified',
                'Contact Info': contactInfo,
                'Area of Interest': role,
                Note: message || 'Interested in volunteering.',
            };
        },
        successHtml: '<strong>Thanks for offering to help!</strong> Our team has been notified and will follow up with you soon.',
    });

    /* Subtle click-to-hop on Ollie illustrations */
    document.querySelectorAll('.ollie-scene').forEach((el) => {
        el.addEventListener('click', () => {
            el.classList.remove('is-hopping');
            void el.offsetWidth;
            el.classList.add('is-hopping');
        });
    });

    /* Staggered Scroll Reveal */
    const staggerContainers = document.querySelectorAll('.commitments-grid, .card-grid, .steps-preview, .timeline');
    staggerContainers.forEach((container) => {
        const items = container.querySelectorAll('.reveal');
        items.forEach((item, idx) => {
            item.style.setProperty('--reveal-delay', `${idx * 60}ms`);
        });
    });

    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length > 0 && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const viewportH = window.innerHeight || document.documentElement.clientHeight;
        const belowFold = [];

        revealEls.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < viewportH * 0.96) {
                el.classList.add('is-visible');
            } else {
                belowFold.push(el);
            }
        });

        if (belowFold.length > 0) {
            document.documentElement.classList.add('js-reveal');
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0 }
            );
            belowFold.forEach((el) => observer.observe(el));
        }
    }

    /* Auto-play demo videos when visible in viewport, pause when out of view */
    const autoVideos = document.querySelectorAll('video[data-autoplay-in-view]');
    autoVideos.forEach((video) => {
        let isInView = false;
        let userPaused = false;
        let programmaticPause = false;

        const playSafely = () => {
            if (!video.paused) return;
            const promise = video.play();
            if (promise && typeof promise.catch === 'function') {
                promise.catch(() => {});
            }
        };

        const pauseSafely = () => {
            if (video.paused) return;
            programmaticPause = true;
            video.pause();
            requestAnimationFrame(() => {
                programmaticPause = false;
            });
        };

        video.addEventListener('pause', () => {
            if (!programmaticPause && isInView && !document.hidden) {
                userPaused = true;
            }
        });

        video.addEventListener('play', () => {
            userPaused = false;
        });

        if ('IntersectionObserver' in window) {
            const videoObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) {
                            isInView = false;
                            userPaused = false;
                            pauseSafely();
                            return;
                        }

                        isInView = entry.intersectionRatio >= 0.25;
                        if (isInView && !document.hidden && !userPaused) {
                            playSafely();
                        } else if (!isInView) {
                            pauseSafely();
                        }
                    });
                },
                { threshold: [0, 0.25] }
            );
            videoObserver.observe(video);
        } else {
            isInView = true;
            playSafely();
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                pauseSafely();
            } else if (isInView && !userPaused) {
                playSafely();
            }
        });
    });
});
