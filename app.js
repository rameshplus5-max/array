/* ==========================================
   AETHERIA UNIVERSITY - CUSTOM APP JAVASCRIPT
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    /* -------------------------------------------
       1. CANVAS DYNAMIC PARTICLE SYSTEM
       ------------------------------------------- */
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    let mouse = { x: null, y: null, radius: 120 };
    
    // Adjust particle styling based on active body theme
    function getParticleColors() {
        const isDark = document.body.classList.contains('dark-theme');
        return {
            particle: isDark ? 'rgba(167, 139, 250, 0.45)' : 'rgba(79, 70, 229, 0.35)',
            line: isDark ? 'rgba(167, 139, 250, 0.07)' : 'rgba(79, 70, 229, 0.05)'
        };
    }
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    }
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1.5;
            this.speedX = Math.random() * 0.6 - 0.3;
            this.speedY = Math.random() * 0.6 - 0.3;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Loop boundaries
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
            
            // Mouse Interaction (push away slightly)
            if (mouse.x !== null && mouse.y !== null) {
                let dx = this.x - mouse.x;
                let dy = this.y - mouse.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    let force = (mouse.radius - distance) / mouse.radius;
                    let directionX = dx / distance;
                    let directionY = dy / distance;
                    this.x += directionX * force * 2;
                    this.y += directionY * force * 2;
                }
            }
        }
        
        draw(colors) {
            ctx.fillStyle = colors.particle;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.closePath();
            ctx.fill();
        }
    }
    
    function initParticles() {
        particles = [];
        const quantity = Math.floor((canvas.width * canvas.height) / 11000);
        const cappedQuantity = Math.min(quantity, 120); // optimize performance
        for (let i = 0; i < cappedQuantity; i++) {
            particles.push(new Particle());
        }
    }
    
    function connectParticles(colors) {
        for (let a = 0; a < particles.length; a++) {
            for (let b = a + 1; b < particles.length; b++) {
                let dx = particles[a].x - particles[b].x;
                let dy = particles[a].y - particles[b].y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 140) {
                    ctx.strokeStyle = colors.line;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                    ctx.closePath();
                }
            }
        }
    }
    
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const colors = getParticleColors();
        
        particles.forEach(particle => {
            particle.update();
            particle.draw(colors);
        });
        connectParticles(colors);
        requestAnimationFrame(animateParticles);
    }
    
    // Event listeners for particle system
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });
    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });
    
    resizeCanvas();
    animateParticles();
    
    /* -------------------------------------------
       2. LIGHT/DARK THEME TOGGLE
       ------------------------------------------- */
    const themeToggleBtn = document.getElementById('theme-toggle');
    
    themeToggleBtn.addEventListener('click', () => {
        if (document.body.classList.contains('dark-theme')) {
            document.body.classList.remove('dark-theme');
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
            document.body.classList.add('dark-theme');
        }
    });

    /* -------------------------------------------
       3. INTERSECTION OBSERVER (SCROLL FADE-INS & NUMBER TICKERS)
       ------------------------------------------- */
    const revealElements = document.querySelectorAll('.scroll-reveal, .fade-in-up');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                
                // If it contains count-up numbers, fire count animation
                const countNumbers = entry.target.querySelectorAll('.metric-number');
                if (countNumbers.length > 0) {
                    countNumbers.forEach(num => animateCount(num));
                }
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    
    revealElements.forEach(el => revealObserver.observe(el));
    
    // Instantly reveal initial hero contents
    setTimeout(() => {
        const heroContent = document.querySelector('.hero-content');
        const heroDashboard = document.querySelector('.hero-dashboard');
        if (heroContent) heroContent.classList.add('revealed');
        if (heroDashboard) {
            heroDashboard.classList.add('revealed');
            const countNumbers = heroDashboard.querySelectorAll('.metric-number');
            countNumbers.forEach(num => animateCount(num));
        }
    }, 150);
    
    function animateCount(element) {
        const target = parseFloat(element.getAttribute('data-target'));
        const isRatio = element.innerText.includes(':');
        const isMil = element.innerText.includes('M+');
        const isPercent = element.innerText.includes('%') || element.getAttribute('data-target') === '98';
        
        let start = 0;
        const duration = 1500; // ms
        const startTime = performance.now();
        
        function updateNumber(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out quad
            const easeProgress = progress * (2 - progress);
            const currentVal = start + (target - start) * easeProgress;
            
            if (isRatio) {
                element.innerText = `1:${Math.floor(currentVal)}`;
            } else if (isMil) {
                element.innerText = `$${Math.floor(currentVal)}M+`;
            } else if (isPercent) {
                element.innerText = `${Math.floor(currentVal)}%`;
            } else {
                element.innerText = Math.floor(currentVal);
            }
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            }
        }
        requestAnimationFrame(updateNumber);
    }

    /* -------------------------------------------
       4. INTERACTIVE PROGRAM EXPLORER FILTERS
       ------------------------------------------- */
    const filterTabs = document.querySelectorAll('.filter-tab');
    const programCards = document.querySelectorAll('.program-card');
    
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active classes
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const filterVal = tab.getAttribute('data-filter');
            
            programCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                // Add fade out state
                card.style.transform = 'scale(0.95)';
                card.style.opacity = '0';
                
                setTimeout(() => {
                    if (filterVal === 'all' || category === filterVal) {
                        card.classList.remove('hidden');
                        setTimeout(() => {
                            card.style.transform = 'scale(1)';
                            card.style.opacity = '1';
                        }, 50);
                    } else {
                        card.classList.add('hidden');
                    }
                }, 250);
            });
        });
    });

    /* -------------------------------------------
       5. STATE-DRIVEN MODERN LABS CAROUSEL
       ------------------------------------------- */
    const labSlides = document.querySelectorAll('.lab-slide');
    const indicators = document.querySelectorAll('.carousel-indicators .indicator');
    const prevBtn = document.querySelector('.nav-control-btn.prev');
    const nextBtn = document.querySelector('.nav-control-btn.next');
    let currentSlide = 0;
    
    function showSlide(index) {
        if (index < 0) index = labSlides.length - 1;
        if (index >= labSlides.length) index = 0;
        
        labSlides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(ind => ind.classList.remove('active'));
        
        labSlides[index].classList.add('active');
        indicators[index].classList.add('active');
        currentSlide = index;
    }
    
    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => showSlide(currentSlide - 1));
        nextBtn.addEventListener('click', () => showSlide(currentSlide + 1));
        
        indicators.forEach((ind, idx) => {
            ind.addEventListener('click', () => showSlide(idx));
        });
    }

    /* -------------------------------------------
       6. INTERACTIVE HUB PORTAL SYSTEM (QUIZ & CALCULATOR)
       ------------------------------------------- */
    
    // Tab swapping inside Portal Card
    const hubTabs = document.querySelectorAll('.hub-tab');
    const hubPanes = document.querySelectorAll('.hub-pane');
    
    hubTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            hubTabs.forEach(t => t.classList.remove('active'));
            hubPanes.forEach(p => p.classList.remove('active'));
            
            tab.classList.add('active');
            const targetPane = document.getElementById(tab.getAttribute('data-target'));
            if (targetPane) targetPane.classList.add('active');
        });
    });
    
    /* quiz implementation logic */
    const quizStartBtn = document.querySelector('.start-quiz-btn');
    const quizSteps = document.querySelectorAll('.quiz-step');
    const quizOptions = document.querySelectorAll('.quiz-opt');
    const restartQuizBtn = document.querySelector('.restart-quiz-btn');
    const quizApplyLink = document.querySelector('.quiz-apply-link');
    
    let quizScores = { tech: 0, business: 0, design: 0 };
    
    if (quizStartBtn) {
        quizStartBtn.addEventListener('click', () => {
            goToQuizStep('quiz-step-q1');
        });
        
        quizOptions.forEach(opt => {
            opt.addEventListener('click', () => {
                const pointsType = opt.getAttribute('data-points');
                quizScores[pointsType]++;
                
                const currentStepEl = opt.closest('.quiz-step');
                const qNum = parseInt(currentStepEl.getAttribute('data-question'));
                
                if (qNum < 3) {
                    goToQuizStep(`quiz-step-q${qNum + 1}`);
                } else {
                    renderQuizResults();
                }
            });
        });
        
        restartQuizBtn.addEventListener('click', () => {
            quizScores = { tech: 0, business: 0, design: 0 };
            goToQuizStep('quiz-step-start');
        });
        
        quizApplyLink.addEventListener('click', () => {
            openApplyModal();
        });
    }
    
    function goToQuizStep(stepId) {
        quizSteps.forEach(s => s.classList.remove('active'));
        const nextStep = document.getElementById(stepId);
        if (nextStep) nextStep.classList.add('active');
    }
    
    function renderQuizResults() {
        const resultTitle = document.querySelector('.result-title');
        const resultDesc = document.querySelector('.result-description');
        
        // Find top scoring category
        let topCat = 'tech';
        let maxVal = -1;
        for (const [key, value] of Object.entries(quizScores)) {
            if (value > maxVal) {
                maxVal = value;
                topCat = key;
            }
        }
        
        // Render content details based on category match
        if (topCat === 'tech') {
            resultTitle.innerText = 'Engineering & Technology';
            resultDesc.innerText = 'You possess a high technical affinity for structural algorithms, neural system flows, and hardware networks. We highly recommend reviewing our B.S. Software & Neural Systems track, or joining our specialized Robotics & Cybernetic research programs.';
        } else if (topCat === 'business') {
            resultTitle.innerText = 'Business Analytics & Quant Finance';
            resultDesc.innerText = 'You show a sharp analytical focus on predictive model variables, quantitative finance portfolios, and statistical decision trees. Discover our fast-tracked STEM designated M.S. Business Analytics (MSBA) program, or the advanced B.S. Quantitative Finance course.';
        } else {
            resultTitle.innerText = 'Immersive Design & Spatial Systems';
            resultDesc.innerText = 'You excel in human-centered mapping, graphic layouts, cognitive sensory behaviors, and high-fidelity VR modeling. Explore our B.A. Immersive Design & VR Systems degree or the specialized M.S. Human-Computer Architecture syllabus.';
        }
        
        goToQuizStep('quiz-step-result');
    }
    
    /* Tuition dynamic estimator calculations */
    const stageBtns = document.querySelectorAll('[data-calc="stage"]');
    const creditsSlider = document.getElementById('credits-slider');
    const creditsVal = document.getElementById('credits-val');
    const residencyBtns = document.querySelectorAll('[data-calc="residency"]');
    const housingSelect = document.getElementById('housing-select');
    const aidSlider = document.getElementById('aid-slider');
    const aidVal = document.getElementById('aid-val');
    
    const priceDisplay = document.getElementById('calc-price-display');
    const bdTuition = document.getElementById('bd-tuition');
    const bdHousing = document.getElementById('bd-housing');
    const bdAid = document.getElementById('bd-aid');
    const progressRingCircle = document.querySelector('.progress-ring-circle');
    
    let calcState = {
        stage: 'undergrad', // undergrad or grad
        credits: 12,
        residency: 'instate', // instate or outstate
        housing: 'standard', // none, standard, premium
        aid: 1500
    };
    
    // Progress Ring Setup constants
    if (progressRingCircle) {
        const radius = progressRingCircle.r.baseVal.value;
        const circumference = radius * 2 * Math.PI;
        progressRingCircle.style.strokeDasharray = `${circumference} ${circumference}`;
        progressRingCircle.style.strokeDashoffset = circumference;
        
        function setProgress(percent) {
            const offset = circumference - (percent / 100) * circumference;
            progressRingCircle.style.strokeDashoffset = offset;
        }
        
        function calculateEstimates() {
            // Rates definitions
            const baseRateUndergradIn = 520; // per credit
            const baseRateUndergradOut = 950;
            const baseRateGradIn = 880;
            const baseRateGradOut = 1420;
            
            let perCreditRate = baseRateUndergradIn;
            if (calcState.stage === 'undergrad') {
                perCreditRate = (calcState.residency === 'instate') ? baseRateUndergradIn : baseRateUndergradOut;
            } else {
                perCreditRate = (calcState.residency === 'instate') ? baseRateGradIn : baseRateGradOut;
            }
            
            // Calculate base tuition cost
            const tuitionCost = calcState.credits * perCreditRate;
            
            // Housing rate
            let housingCost = 0;
            if (calcState.housing === 'standard') housingCost = 5400;
            if (calcState.housing === 'premium') housingCost = 7900;
            
            // Scholarships
            const finalAid = Math.min(calcState.aid, tuitionCost); // can't exceed base tuition
            
            const semesterTotal = Math.max(tuitionCost + housingCost - finalAid, 0);
            
            // Display outputs
            priceDisplay.innerText = `$${semesterTotal.toLocaleString()}`;
            bdTuition.innerText = `$${tuitionCost.toLocaleString()}`;
            bdHousing.innerText = `$${housingCost.toLocaleString()}`;
            bdAid.innerText = `-$${finalAid.toLocaleString()}`;
            
            // Progress Ring calculation (capped at max realistic sem cost $35,000 for 100%)
            const maxRealisticSemesterCost = 35000;
            const percentage = Math.min((semesterTotal / maxRealisticSemesterCost) * 100, 100);
            setProgress(percentage);
        }
        
        // Calculator listeners setup
        stageBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                stageBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                calcState.stage = btn.getAttribute('data-val');
                calculateEstimates();
            });
        });
        
        creditsSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            creditsVal.innerText = val;
            calcState.credits = val;
            calculateEstimates();
        });
        
        residencyBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                residencyBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                calcState.residency = btn.getAttribute('data-val');
                calculateEstimates();
            });
        });
        
        housingSelect.addEventListener('change', (e) => {
            calcState.housing = e.target.value;
            calculateEstimates();
        });
        
        aidSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            aidVal.innerText = val;
            calcState.aid = val;
            calculateEstimates();
        });
        
        // Run initial load calculator calculations
        calculateEstimates();
    }

    /* -------------------------------------------
       7. IMMERSIVE CAMPUS ENVIRONMENT GALLERY FILTERS
       ------------------------------------------- */
    const galleryTabs = document.querySelectorAll('.gallery-tab');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    galleryTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            galleryTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const filterVal = tab.getAttribute('data-gfilter');
            
            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                // Add animate transitions
                item.style.transform = 'scale(0.95)';
                item.style.opacity = '0';
                
                setTimeout(() => {
                    if (filterVal === 'all' || category === filterVal) {
                        item.classList.remove('hidden');
                        setTimeout(() => {
                            item.style.transform = 'scale(1)';
                            item.style.opacity = '1';
                        }, 50);
                    } else {
                        item.classList.add('hidden');
                    }
                }, 250);
            });
        });
    });

    /* -------------------------------------------
       8. FLOATING / DRAWER MOBILE HEADER NAVIGATION
       ------------------------------------------- */
    const menuToggle = document.getElementById('menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const closeDrawerBtn = document.getElementById('close-drawer-btn');
    const drawerOverlay = document.getElementById('drawer-overlay');
    const drawerLinks = document.querySelectorAll('.drawer-link');
    
    function openDrawer() {
        mobileDrawer.classList.add('active');
        drawerOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    function closeDrawer() {
        mobileDrawer.classList.remove('active');
        drawerOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    if (menuToggle) {
        menuToggle.addEventListener('click', openDrawer);
        closeDrawerBtn.addEventListener('click', closeDrawer);
        drawerOverlay.addEventListener('click', closeDrawer);
        
        drawerLinks.forEach(lnk => {
            lnk.addEventListener('click', closeDrawer);
        });
    }

    /* -------------------------------------------
       9. QUICK APPLY ADMISSIONS MODAL ACTIONS
       ------------------------------------------- */
    const applyModal = document.getElementById('apply-modal');
    const openApplyBtns = document.querySelectorAll('#open-apply-btn, #drawer-apply-btn, .quiz-apply-link, .open-apply-btn-2');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const modalOverlay = document.getElementById('modal-overlay');
    
    const applyForm = document.getElementById('apply-form');
    const formSteps = document.querySelectorAll('.form-step');
    const stepIndicators = document.querySelectorAll('.step-dot');
    const nextBtns = document.querySelectorAll('.modal-next-btn');
    const prevBtns = document.querySelectorAll('.modal-prev-btn');
    const successPane = document.getElementById('form-success-state');
    const closeSuccessBtn = document.getElementById('close-success-btn');
    
    let currentModalStep = 1;
    
    function openApplyModal() {
        // Reset form variables
        currentModalStep = 1;
        applyForm.reset();
        successPane.classList.remove('active');
        applyForm.style.display = 'block';
        goToModalStep(1);
        
        applyModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    function closeApplyModal() {
        applyModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    openApplyBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openApplyModal();
        });
    });
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeApplyModal);
        modalOverlay.addEventListener('click', closeApplyModal);
    }
    
    function goToModalStep(step) {
        formSteps.forEach(s => s.classList.remove('active'));
        stepIndicators.forEach(dot => dot.classList.remove('active'));
        
        const activeStepEl = document.querySelector(`.form-step[data-step="${step}"]`);
        if (activeStepEl) activeStepEl.classList.add('active');
        
        // Highlight up to the current active step indicator dots
        for (let i = 1; i <= step; i++) {
            const dot = document.querySelector(`.step-dot[data-step="${i}"]`);
            if (dot) dot.classList.add('active');
        }
        
        currentModalStep = step;
        
        // If final step, map fields to review box elements
        if (step === 3) {
            const nameVal = document.getElementById('fullname').value;
            const emailVal = document.getElementById('email').value;
            const programSelect = document.getElementById('modal-program-select');
            const programText = programSelect.options[programSelect.selectedIndex].text;
            const termSelect = document.getElementById('grad-year');
            const termText = termSelect.options[termSelect.selectedIndex].text;
            
            document.getElementById('review-name').innerText = nameVal || '-';
            document.getElementById('review-email').innerText = emailVal || '-';
            document.getElementById('review-program').innerText = programText;
            document.getElementById('review-term').innerText = termText;
        }
    }
    
    // Form navigation buttons
    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Basic validation check before moving to next step
            if (validateStep(currentModalStep)) {
                goToModalStep(currentModalStep + 1);
            }
        });
    });
    
    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            goToModalStep(currentModalStep - 1);
        });
    });
    
    function validateStep(step) {
        let isValid = true;
        if (step === 1) {
            const nameEl = document.getElementById('fullname');
            const emailEl = document.getElementById('email');
            
            if (!nameEl.value.trim()) {
                showValidationError(nameEl, 'Legal name is required');
                isValid = false;
            } else {
                clearValidationError(nameEl);
            }
            
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailEl.value.trim() || !emailPattern.test(emailEl.value)) {
                showValidationError(emailEl, 'Please supply a valid electronic mail address');
                isValid = false;
            } else {
                clearValidationError(emailEl);
            }
        }
        return isValid;
    }
    
    function showValidationError(inputEl, msg) {
        const wrap = inputEl.closest('.input-group');
        if (wrap) {
            const errMsg = wrap.querySelector('.validation-message');
            if (errMsg) errMsg.innerText = msg;
        }
    }
    
    function clearValidationError(inputEl) {
        const wrap = inputEl.closest('.input-group');
        if (wrap) {
            const errMsg = wrap.querySelector('.validation-message');
            if (errMsg) errMsg.innerText = '';
        }
    }
    
    // Final Inquiry Form Submission handler
    if (applyForm) {
        applyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const consentCheck = document.getElementById('consent-check');
            const consentMsg = document.getElementById('consent-msg');
            
            if (!consentCheck.checked) {
                consentMsg.innerText = 'Certification and consent are required';
                return;
            } else {
                consentMsg.innerText = '';
            }
            
            // Transition from form steps to success message screen
            applyForm.style.display = 'none';
            successPane.classList.add('active');
        });
        
        if (closeSuccessBtn) {
            closeSuccessBtn.addEventListener('click', closeApplyModal);
        }
    }
});
