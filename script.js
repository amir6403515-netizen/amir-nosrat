document.addEventListener('DOMContentLoaded', () => {

    // عناصر عمومی
    const body = document.body;
    const pageTransitionOverlay = document.getElementById('page-transition-overlay');
    const scrollIndicator = document.getElementById('scroll-indicator');
    const cursorDot = document.getElementById('cursor-dot');
    const scrollTopBtn = document.getElementById('scroll-to-top');

    // عناصر تنظیمات
    const settingsPanel = document.getElementById('settings-panel');
    const openSettingsBtn = document.getElementById('open-settings');
    const closeSettingsBtn = document.getElementById('close-settings');
    const soundToggle = document.getElementById('sound-toggle');
    const particlesToggle = document.getElementById('particles-toggle');
    const parallaxToggle = document.getElementById('parallax-toggle');
    const cursorToggle = document.getElementById('cursor-toggle');
    
    // ==========================================================
    // --- ۱. تضمین پنهان شدن Overlay (حل قطعی مشکل لودینگ) ---
    // ==========================================================
    function hideLoadingOverlay() {
        if (pageTransitionOverlay) {
            pageTransitionOverlay.classList.add('hidden');
            setTimeout(() => {
                pageTransitionOverlay.style.display = 'none';
            }, 550); 
        }
    }
    
    hideLoadingOverlay();
    window.addEventListener('load', hideLoadingOverlay);
    setTimeout(hideLoadingOverlay, 1500); 

    
    // ==========================================================
    // --- ۲. سیستم صوتی (Sound System) ---
    // ==========================================================
    const soundUrls = {
        'hover1': 'https://drive.google.com/uc?export=download&id=1DziOnfN5lOF_s8gLpTvqqVBt8PF2tSGb',
        'click1': 'https://drive.google.com/uc?export=download&id=10BliqzRpaiCLD5mJrlPPsSC8XA6Xf8Aa',
        'click2': 'https://drive.google.com/uc?export=download&id=1FMwhBJF4KqmkyZ1E04braZLOnhXT5Ta',
        'click3': 'https://drive.google.com/uc?export=download&id=1JbgZfkZkPlku8pM_9e2_H2VYJ7o_J84A'
    };
    const audioObjects = {};
    let isSoundEnabled = localStorage.getItem('soundEnabled') !== 'false';

    if (soundToggle) {
        soundToggle.checked = isSoundEnabled;
        soundToggle.addEventListener('change', (e) => {
            isSoundEnabled = e.target.checked;
            localStorage.setItem('soundEnabled', isSoundEnabled);
            if(isSoundEnabled) enableAudioContext();
        });
    }

    let userInteracted = false; 
    function enableAudioContext() {
        if (userInteracted) return; 
        userInteracted = true;
        for (const key in soundUrls) {
            if (!audioObjects[key]) {
                audioObjects[key] = new Audio(soundUrls[key]);
                audioObjects[key].load(); 
            }
        }
        document.removeEventListener('mousedown', enableAudioContext);
        document.removeEventListener('keydown', enableAudioContext);
    }
    
    function playSound(key) {
        if (!isSoundEnabled || !audioObjects[key]) return;
        const sound = audioObjects[key].cloneNode(); 
        sound.currentTime = 0;
        sound.volume = 0.5;
        sound.play().catch(e => { /* Ignored */ }); 
    }
    document.addEventListener('mousedown', enableAudioContext, { once: true });
    document.addEventListener('keydown', enableAudioContext, { once: true });

    document.querySelectorAll('[data-sound-hover]').forEach(el => {
        el.addEventListener('mouseenter', () => playSound(el.getAttribute('data-sound-hover')));
    });
    document.querySelectorAll('[data-sound-click]').forEach(el => {
        el.addEventListener('click', () => playSound(el.getAttribute('data-sound-click')));
    });


    // ==========================================================
    // --- ۳. مدیریت تنظیمات (Settings Manager) ---
    // ==========================================================
    
    // 3.1. مدیریت تم
    const themeButtons = document.querySelectorAll('.theme-selector button');
    
    function setTheme(themeName, save = true) {
        const themeClasses = Array.from(body.classList).filter(c => c.endsWith('-magenta') || c.startsWith('cyber-') || c.startsWith('light-') || c.startsWith('fiery-') || c.startsWith('deep-') || c.startsWith('sunrise-') || c.startsWith('bright-') || c.startsWith('hazard-') || c.startsWith('slime-') || c.startsWith('glitch-'));
        body.classList.remove(...themeClasses);
        body.classList.add(themeName);

        if (save) {
            localStorage.setItem('siteTheme', themeName);
        }
        
        if (cursorDot) {
            cursorDot.style.backgroundColor = getComputedStyle(body).getPropertyValue('--primary-color');
            cursorDot.style.boxShadow = `0 0 5px ${getComputedStyle(body).getPropertyValue('--primary-color')}`;
        }
        
        if (localStorage.getItem('particlesEnabled') === 'true') {
            applyParticles();
        } else {
             removeParticles();
        }
    }
    
    function loadSavedTheme() {
        const savedTheme = localStorage.getItem('siteTheme') || 'neon-cyan-magenta';
        setTheme(savedTheme, false);
    }

    themeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const themeName = button.getAttribute('data-theme');
            setTheme(themeName);
            playSound('click3');
        });
    });
    
    loadSavedTheme(); 

    // 3.2. کنترل پنل تنظیمات
    if (openSettingsBtn && settingsPanel) {
        openSettingsBtn.addEventListener('click', () => {
            settingsPanel.classList.add('open');
            playSound('click3');
        });
    }
    if (closeSettingsBtn && settingsPanel) {
        closeSettingsBtn.addEventListener('click', () => {
            settingsPanel.classList.remove('open');
            playSound('click3');
        });
    }
    
    // 3.3. کنترل‌های پیشرفته (Particles, Parallax, Cursor)
    
    function applyParticles() {
        if (window.particlesJS) {
            if (document.getElementById('particles-js')) {
                document.getElementById('particles-js').remove();
            }

            const particlesDiv = document.createElement('div');
            particlesDiv.id = 'particles-js';
            particlesDiv.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; z-index:0;';
            body.appendChild(particlesDiv);
            
            const primaryColor = getComputedStyle(body).getPropertyValue('--primary-color').trim();

            particlesJS('particles-js', {
                "particles": {
                    "number": { "value": 50, "density": { "enable": true, "value_area": 800 } },
                    "color": { "value": primaryColor },
                    "shape": { "type": "circle" },
                    "opacity": { "value": 0.5, "random": false },
                    "size": { "value": 3, "random": true },
                    "line_linked": {
                        "enable": true, "distance": 150, "color": primaryColor, 
                        "opacity": 0.4, "width": 1
                    },
                    "move": { "enable": true, "speed": 2, "direction": "none" }
                },
                "interactivity": {
                    "detect_on": "canvas",
                    "events": { "onhover": { "enable": true, "mode": "grab" } }
                }
            });
            body.classList.add('particles-active');
        }
    }
    
    function removeParticles() {
        const particlesDiv = document.getElementById('particles-js');
        if (particlesDiv) {
            particlesDiv.remove();
        }
        body.classList.remove('particles-active');
    }
    
    if (particlesToggle) {
        particlesToggle.checked = localStorage.getItem('particlesEnabled') !== 'false';
        if (particlesToggle.checked) applyParticles();
        
        particlesToggle.addEventListener('change', (e) => {
            const isChecked = e.target.checked;
            localStorage.setItem('particlesEnabled', isChecked);
            if (isChecked) {
                applyParticles();
            } else {
                removeParticles();
            }
        });
    }

    
    // *** منطق Parallax از یک تابع جداگانه به اینجا منتقل شده و به یک شنونده مشترک متصل می‌شود ***
    const parallaxElements = document.querySelectorAll('.parallax-element');

    if (parallaxToggle) {
        parallaxToggle.checked = localStorage.getItem('parallaxEnabled') !== 'false';
        
        // اگر در ابتدا غیرفعال بود، همه ترنسفورم‌ها را صفر کن
        if (parallaxToggle.checked === false) {
             parallaxElements.forEach(el => el.style.transform = 'translate(0, 0)');
        }

        parallaxToggle.addEventListener('change', (e) => {
            const isChecked = e.target.checked;
            localStorage.setItem('parallaxEnabled', isChecked);
            
            // اعمال یا پاک کردن فوری ترنسفورم برای بازخورد سریعتر
            if (!isChecked) {
                 parallaxElements.forEach(el => el.style.transform = 'translate(0, 0)');
            } else {
                 parallaxElements.forEach(el => {
                    const depth = parseFloat(el.getAttribute('data-depth')) || 0;
                    const movement = (window.scrollY * depth * 0.5); 
                    el.style.transform = `translateY(${movement}px)`;
                });
            }
        });
    }
    // *** پایان منطق Parallax اصلاح شده ***
    
    if (cursorDot) {
        let isCursorEnabled = localStorage.getItem('cursorEnabled') !== 'false';
        cursorDot.style.display = isCursorEnabled ? 'block' : 'none';
        
        if (cursorToggle) {
             cursorToggle.checked = isCursorEnabled;
             
             cursorToggle.addEventListener('change', (e) => {
                 isCursorEnabled = e.target.checked;
                 localStorage.setItem('cursorEnabled', isCursorEnabled);
                 cursorDot.style.display = isCursorEnabled ? 'block' : 'none';
             });
        }
        
        document.addEventListener('mousemove', (e) => {
            if (isCursorEnabled) {
                cursorDot.style.left = e.clientX + 'px';
                cursorDot.style.top = e.clientY + 'px';
            }
        });
        
        document.querySelectorAll('a, button, .neon-button, .gallery-item').forEach(el => {
            el.addEventListener('mouseenter', () => {
                if(isCursorEnabled) {
                    cursorDot.style.width = '20px';
                    cursorDot.style.height = '20px';
                    cursorDot.style.opacity = '0.5';
                }
            });
            el.addEventListener('mouseleave', () => {
                if(isCursorEnabled) {
                    cursorDot.style.width = '8px';
                    cursorDot.style.height = '8px';
                    cursorDot.style.opacity = '1';
                }
            });
        });
    }
    
    // ==========================================================
    // --- ۴. مدیریت ناوبری و انتقال صفحه ---
    // ==========================================================
    function initNavbar() {
        fetch('navbar.html')
            .then(response => response.text())
            .then(data => {
                const navbarPlaceholder = document.getElementById('navbar-placeholder');
                if (navbarPlaceholder) {
                    navbarPlaceholder.innerHTML = data;
                }
                
                const path = window.location.pathname;
                const currentPage = path.substring(path.lastIndexOf('/') + 1) || 'index.html';
                
                document.querySelectorAll('.neon-link').forEach(link => {
                    const linkHref = link.getAttribute('href').split('/').pop() || 'index.html';
                    if (linkHref === currentPage) {
                        link.classList.add('active');
                    }
                    
                    link.addEventListener('click', (e) => {
                        if (link.host !== window.location.host) return; 
                        e.preventDefault();
                        const targetUrl = link.href;
                        
                        if (pageTransitionOverlay) {
                             pageTransitionOverlay.classList.remove('hidden');
                             pageTransitionOverlay.style.display = 'flex';
                        }
                        playSound('click3');
                        
                        setTimeout(() => {
                            window.location.href = targetUrl;
                        }, 500);
                    });
                });
            })
            .catch(error => { console.error("Error loading navbar:", error); });
    }
    
    initNavbar(); 

    // ==========================================================
    // --- ۵. توابع نمایشی صفحه خانه (Index) ---
    // ==========================================================
    
    // 5.1. اسلایدر هیرو
    const slides = document.querySelectorAll('.hero-slider-container .slide');
    if (slides.length > 0) {
        let currentSlide = 0;
        function nextSlide() {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }
        setInterval(nextSlide, 7000); 
    }
    
    // 5.2. Typewriter
    const typewriterElement = document.getElementById('typewriter-text');
    if (typewriterElement) {
        const texts = ["خالق جلوه‌های بصری", "متخصص موشن گرافیک", "ادیتور سایبرپانک"];
        let textIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        
        function type() {
            const currentText = texts[textIndex];
            const display = isDeleting ? currentText.substring(0, charIndex - 1) : currentText.substring(0, charIndex + 1);
            typewriterElement.textContent = display;

            const speed = isDeleting ? 50 : 150; 

            if (!isDeleting && charIndex === currentText.length) {
                setTimeout(() => isDeleting = true, 2000);
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                textIndex = (textIndex + 1) % texts.length;
            }
            charIndex += isDeleting ? -1 : 1;
            if (typewriterElement) setTimeout(type, speed); 
        }
        type();
    }
    
    // 5.3. انیمیشن آمار
    const counterElements = document.querySelectorAll('.counter');
    function animateCounters() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.getAttribute('data-target'));
                    let current = 0;
                    const increment = target / 150; 
                    
                    const timer = setInterval(() => {
                        current += increment;
                        if (current >= target) {
                            clearInterval(timer);
                            current = target;
                        }
                        el.textContent = Math.floor(current).toString();
                        if (el.textContent === target.toString()) {
                             observer.unobserve(el);
                        }
                    }, 10);
                }
            });
        }, { threshold: 0.5 });
        counterElements.forEach(el => observer.observe(el));
    }
    animateCounters();
    
    // 5.4. انیمیشن نوار پیشرفت مهارت‌ها
    const skillContainers = document.querySelectorAll('.skill');
    function animateSkills() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const skill = entry.target;
                    const progressBar = skill.querySelector('.progress-bar');
                    const percentageSpan = skill.querySelector('.skill-percentage');
                    const width = progressBar.getAttribute('data-width');
                    const percent = parseInt(percentageSpan.getAttribute('data-percent'));
                    
                    progressBar.style.width = width;
                    
                    let currentPercent = 0;
                    const timer = setInterval(() => {
                        currentPercent++;
                        percentageSpan.textContent = `${currentPercent}%`;
                        if (currentPercent >= percent) {
                            clearInterval(timer);
                        }
                    }, 15);
                    observer.unobserve(skill);
                }
            });
        }, { threshold: 0.6 });
        skillContainers.forEach(el => observer.observe(el));
    }
    animateSkills();
    
    // 5.5. انیمیشن تایم لاین (Timeline)
    const timelineItems = document.querySelectorAll('.timeline-item');
    function animateTimeline() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        timelineItems.forEach(item => observer.observe(item));
    }
    animateTimeline();
    
    // ==========================================================
    // --- ۶. توابع عمومی و UI (Scroll, Form, Popup) ---
    // ==========================================================
    
    // 6.1. اسکرول به بالا، نوار پیشرفت و منطق پارالاکس (همه در یک شنونده)
    window.addEventListener('scroll', () => {
        // 1. نوار پیشرفت و دکمه اسکرول به بالا
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = (window.scrollY / scrollHeight) * 100;
        if (scrollIndicator) {
             scrollIndicator.style.width = scrolled + '%';
        }
        
        if (scrollTopBtn) {
            if (window.scrollY > 300) {
                scrollTopBtn.classList.add('show');
            } else {
                scrollTopBtn.classList.remove('show');
            }
        }
        
        // 2. منطق Parallax (اضافه شده برای جلوگیری از تکرار شنونده)
        const isParallaxEnabled = localStorage.getItem('parallaxEnabled') !== 'false';
        if (isParallaxEnabled) {
             parallaxElements.forEach(el => {
                const depth = parseFloat(el.getAttribute('data-depth')) || 0;
                const movement = (window.scrollY * depth * 0.5); 
                el.style.transform = `translateY(${movement}px)`;
            });
        }
    });
    
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            playSound('click2');
        });
    }
    
    // 6.2. پاپ‌آپ اطلاع‌رسانی
    const neonPopup = document.getElementById('neon-popup');
    const popupClose = document.querySelector('.popup-close');
    
    if (neonPopup && popupClose && !localStorage.getItem('popupShown')) {
        setTimeout(() => {
            neonPopup.style.display = 'block';
        }, 1000);
        
        popupClose.addEventListener('click', () => {
            neonPopup.style.display = 'none';
            localStorage.setItem('popupShown', 'true');
        });
    }

    // 6.3. فرم تماس (فرم نمایشی)
    const contactForm = document.getElementById('project-form');
    const formMessage = document.getElementById('form-message');

    if (contactForm && formMessage) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }
            
            contactForm.reset();
            formMessage.textContent = 'درخواست شما با موفقیت ارسال شد! (این پیام نمایشی است)';
            formMessage.style.backgroundColor = getComputedStyle(body).getPropertyValue('--primary-color');
            formMessage.style.opacity = '1';
            formMessage.style.padding = '15px';
            playSound('click1');
            
            setTimeout(() => {
                formMessage.style.opacity = '0';
                formMessage.style.padding = '0';
            }, 5000);
        });
    }

    // ==========================================================
    // --- ۷. توابع پورتفولیو (Gallery & Lightbox) ---
    // ==========================================================
    const filterButtons = document.querySelectorAll('.filter-buttons button');
    const galleryItems = document.querySelectorAll('.gallery-grid .gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.querySelector('.lightbox-close');

    // 7.1. فیلتر گالری
    if (galleryItems.length > 0) {
         // **تضمین نمایش همه آیتم‌ها در لود اولیه**
         galleryItems.forEach(item => {
             item.style.display = 'block';
             item.style.opacity = '1';
         });
    }
    
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const filterValue = button.getAttribute('data-filter');
            
            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                if (filterValue === 'all' || category === filterValue) {
                    item.style.display = 'block';
                    setTimeout(() => item.style.opacity = '1', 50); 
                } else {
                    item.style.opacity = '0';
                    setTimeout(() => item.style.display = 'none', 300);
                }
            });
            playSound('click1');
        });
    });
    
    const allButton = document.querySelector('[data-filter="all"]');
    if (allButton) {
        allButton.classList.add('active');
    }

    // 7.2. لایت‌باکس
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const imgEl = item.querySelector('img');
            const overlayH4 = item.querySelector('.overlay h4');
            
            if (imgEl && overlayH4) {
                 lightboxImg.src = imgEl.src;
                 lightboxCaption.textContent = overlayH4.textContent;
                 lightbox.classList.add('open');
                 body.style.overflow = 'hidden'; 
                 playSound('click3');
            } else {
                 console.error("Missing image or title element in gallery item.");
            }
        });
    });

    if (lightbox) {
        lightboxClose.addEventListener('click', () => {
            lightbox.classList.remove('open');
            body.style.overflow = 'auto';
        });
        
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.classList.remove('open');
                body.style.overflow = 'auto';
            }
        });
    }

});