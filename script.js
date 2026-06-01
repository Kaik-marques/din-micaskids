document.addEventListener('DOMContentLoaded', () => {
    // Infinite Marquee is handled via CSS animations in style.css

    // FAQ Logic
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const icon = question.querySelector('i');

        question.addEventListener('click', () => {
            const isOpen = answer.style.display === 'block';

            // Close all other FAQs
            faqItems.forEach(i => {
                i.querySelector('.faq-answer').style.display = 'none';
                i.querySelector('i').className = 'fas fa-plus';
            });

            if (!isOpen) {
                answer.style.display = 'block';
                icon.className = 'fas fa-minus';
            }
        });
    });

    // Custom Fast Smooth Scroll
    function fastSmoothScroll(target, duration) {
        const targetElement = document.querySelector(target);
        if (!targetElement) return;
        
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        let startTime = null;

        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const run = easeInOutQuad(timeElapsed, startPosition, distance, duration);
            window.scrollTo(0, run);
            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            } else {
                window.scrollTo(0, targetPosition);
            }
        }

        function easeInOutQuad(t, b, c, d) {
            t /= d / 2;
            if (t < 1) return c / 2 * t * t + b;
            t--;
            return -c / 2 * (t * (t - 2) - 1) + b;
        }

        requestAnimationFrame(animation);
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = this.getAttribute('href');
            if (target !== '#') {
                fastSmoothScroll(target, 800); // 800ms for a fast but visible descent
            }
        });
    });
    // Countdown Timer Logic
    function startTimer(duration) {
        let timer = duration, hours, minutes, seconds;
        const displayHours = document.querySelectorAll('.timer-unit span')[0];
        const displayMinutes = document.querySelectorAll('.timer-unit span')[1];
        const displaySeconds = document.querySelectorAll('.timer-unit span')[2];

        setInterval(function () {
            hours = parseInt(timer / 3600, 10);
            minutes = parseInt((timer % 3600) / 60, 10);
            seconds = parseInt(timer % 60, 10);

            displayHours.textContent = hours < 10 ? "0" + hours : hours;
            displayMinutes.textContent = minutes < 10 ? "0" + minutes : minutes;
            displaySeconds.textContent = seconds < 10 ? "0" + seconds : seconds;

            if (--timer < 0) {
                timer = duration;
            }
        }, 1000);
    }

    // Start a 2.5-hour countdown (in seconds)
    startTimer((2 * 60 * 60) + (30 * 60));

    // Tracking Logic
    function trackInitiateCheckout(planName) {
        try {
            if (typeof fbq !== 'undefined' && typeof fbq === 'function') {
                fbq('track', 'InitiateCheckout', {
                    content_name: planName,
                    currency: 'BRL'
                });
            }
        } catch (err) {
            console.error('Tracking error:', err);
        }
    }

    // Attach tracking to buttons
    document.querySelectorAll('.track-checkout-premium').forEach(btn => {
        btn.addEventListener('click', () => trackInitiateCheckout('Plano Premium'));
    });

    // Upsell Modal Logic
    const basicPlanBtn = document.getElementById('basic-plan-btn');
    const upsellModal = document.getElementById('upsellModal');
    const closeModal = document.querySelector('.upsell-modal-close');
    const acceptUpsellBtn = document.getElementById('accept-upsell-btn');
    const declineUpsellBtn = document.getElementById('decline-upsell-btn');
    
    if (basicPlanBtn && upsellModal) {
        basicPlanBtn.addEventListener('click', (e) => {
            // Prevent default behavior (which would go to basic checkout)
            e.preventDefault();
            e.stopPropagation();
            
            // Track in a safe way
            trackInitiateCheckout('Plano Básico');
            
            // Show the modal
            upsellModal.style.display = 'flex';
        });

        closeModal.addEventListener('click', () => {
            upsellModal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === upsellModal) {
                upsellModal.style.display = 'none';
            }
        });
    }

    if (acceptUpsellBtn) {
        acceptUpsellBtn.addEventListener('click', () => {
            trackInitiateCheckout('Plano Completo Promocional (Upsell)');
        });
    }

    if (declineUpsellBtn) {
        declineUpsellBtn.addEventListener('click', () => {
            trackInitiateCheckout('Plano Básico (Decline)');
        });
    }

    // Interactive Marquees Logic (Drag & Swipe with inertia)
    function initInteractiveMarquees() {
        const tracks = document.querySelectorAll('.marquee-track');
        if (tracks.length === 0) return;

        tracks.forEach(track => {
            let isDragging = false;
            let startX = 0;
            let initialX = 0;
            let currentX = 0;
            const isLeft = track.classList.contains('left');
            const autoSpeed = isLeft ? -0.8 : 0.8;
            let velocity = 0;
            let lastX = 0;
            let lastTime = 0;
            let animationFrameId = null;
            let isVisible = false;

            // Prevent default image drag behavior
            track.querySelectorAll('img').forEach(img => {
                img.addEventListener('dragstart', (e) => e.preventDefault());
            });

            // Allow normal vertical page scrolling but control horizontal gestures
            track.style.touchAction = 'pan-y';
            track.style.userSelect = 'none';
            track.style.webkitUserSelect = 'none';

            let halfWidth = track.scrollWidth / 2;
            const updateHalfWidth = () => {
                halfWidth = track.scrollWidth / 2;
            };

            window.addEventListener('resize', updateHalfWidth);
            window.addEventListener('load', updateHalfWidth);
            setTimeout(updateHalfWidth, 1000);

            // Enable JavaScript animation override
            track.classList.add('js-active');

            function getHalfWidth() {
                if (halfWidth <= 0) {
                    halfWidth = track.scrollWidth / 2;
                }
                return halfWidth;
            }

            function animate() {
                if (!isVisible) return;

                const currentHalfWidth = getHalfWidth();

                if (!isDragging) {
                    // Decelerate pointer drag momentum, then resume auto scroll
                    if (Math.abs(velocity) > 0.05) {
                        currentX += velocity;
                        velocity *= 0.95; // Deceleration factor
                    } else {
                        currentX += autoSpeed;
                    }

                    // Seamless loop wrap boundaries
                    if (currentHalfWidth > 0) {
                        if (currentX <= -currentHalfWidth) {
                            currentX += currentHalfWidth;
                        } else if (currentX >= 0) {
                            currentX -= currentHalfWidth;
                        }
                    }

                    track.style.transform = `translateX(${currentX}px)`;
                }

                animationFrameId = requestAnimationFrame(animate);
            }

            function startLoop() {
                isVisible = true;
                if (!animationFrameId) {
                    animate();
                }
            }

            function pauseLoop() {
                isVisible = false;
                if (animationFrameId) {
                    cancelAnimationFrame(animationFrameId);
                    animationFrameId = null;
                }
            }

            // Intersection Observer to stop calculation when off-screen
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        startLoop();
                    } else {
                        pauseLoop();
                    }
                });
            }, { threshold: 0.01 });

            if (track.parentElement) {
                observer.observe(track.parentElement);
            }

            // Drag Start Handlers
            const onDragStart = (e) => {
                isDragging = true;
                track.classList.add('dragging');
                velocity = 0;
                const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
                startX = clientX;
                initialX = currentX;
                lastX = clientX;
                lastTime = performance.now();
            };

            // Drag Move Handlers
            const onDragMove = (e) => {
                if (!isDragging) return;
                
                const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
                const deltaX = clientX - startX;
                currentX = initialX + deltaX;

                const currentHalfWidth = getHalfWidth();
                if (currentHalfWidth > 0) {
                    if (currentX <= -currentHalfWidth) {
                        currentX += currentHalfWidth;
                        initialX += currentHalfWidth;
                    } else if (currentX >= 0) {
                        currentX -= currentHalfWidth;
                        initialX -= currentHalfWidth;
                    }
                }

                track.style.transform = `translateX(${currentX}px)`;

                // Compute instantaneous drag velocity for momentum physics
                const now = performance.now();
                const dt = now - lastTime;
                if (dt > 0) {
                    velocity = (clientX - lastX) / dt * 16.666;
                }
                lastX = clientX;
                lastTime = now;
            };

            // Drag End Handlers
            const onDragEnd = () => {
                if (!isDragging) return;
                isDragging = false;
                track.classList.remove('dragging');

                // Cap max velocity to keep it visually pleasing
                const maxVel = 15;
                if (velocity > maxVel) velocity = maxVel;
                if (velocity < -maxVel) velocity = -maxVel;
            };

            // Mouse Event Listeners
            track.addEventListener('mousedown', onDragStart);
            window.addEventListener('mousemove', onDragMove);
            window.addEventListener('mouseup', onDragEnd);

            // Touch Event Listeners (passive: true to prevent scroll-blocking warnings)
            track.addEventListener('touchstart', onDragStart, { passive: true });
            window.addEventListener('touchmove', onDragMove, { passive: true });
            window.addEventListener('touchend', onDragEnd, { passive: true });
        });
    }

    initInteractiveMarquees();
});
