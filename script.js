const TOTAL_CAPACITY_WH = 2000;
        const MAX_OUTPUT_WATTS = 2000;

        function handleCardClick(card, event) {
            if (event.target.closest('.toggle-switch')) return;
            const checkbox = card.querySelector('input[type="checkbox"]');
            if (checkbox) { checkbox.checked = !checkbox.checked; updateSimulation(); }
        }

        function updateSimulation() {
            let totalWatts = 0;
            const activeCards = document.querySelectorAll('.device-card');
            activeCards.forEach(card => {
                const checkbox = card.querySelector('input[type="checkbox"]');
                if (checkbox && checkbox.checked) { totalWatts += parseInt(card.getAttribute('data-watts')); card.classList.add('active'); }
                else { card.classList.remove('active'); }
            });
            const liveWattsText = document.getElementById('liveWatts');
            const liveTimeText = document.getElementById('liveTime');
            const gaugeFill = document.getElementById('gaugeFill');
            const horizFill = document.getElementById('horizontalProgress');
            const statusDot = document.querySelector('.status-dot');
            const statusText = document.getElementById('statusText');
            const statusContainer = document.querySelector('.system-status-indicator');
            const mainCard = document.querySelector('.main-simulator-card');
            const loadStatusText = document.getElementById('loadStatusText');
            const gaugeWattsContainer = document.querySelector('.gauge-watts');
            liveWattsText.innerText = totalWatts;
            let loadPercent = Math.min(Math.round((totalWatts / MAX_OUTPUT_WATTS) * 100), 100);
            if (horizFill) horizFill.style.width = loadPercent + '%';
            loadStatusText.innerHTML = `<span style="direction: ltr; display: inline-block;">%${loadPercent}</span> (${totalWatts} وات) از توان پیوسته`;
            let circumference = 283;
            let offset = circumference - (loadPercent / 100) * circumference;
            gaugeFill.style.strokeDashoffset = offset;
            const elementsToReset = [gaugeWattsContainer, liveWattsText, liveTimeText, gaugeFill, horizFill, statusDot, statusContainer, mainCard, loadStatusText];
            elementsToReset.forEach(el => el.classList.remove('warning', 'danger'));
            activeCards.forEach(card => card.classList.remove('overload'));
            if (totalWatts > MAX_OUTPUT_WATTS) {
                elementsToReset.forEach(el => el.classList.add('danger'));
                activeCards.forEach(card => { const checkbox = card.querySelector('input[type="checkbox"]'); if (checkbox && checkbox.checked) card.classList.add('overload'); });
                statusText.innerText = "خطا: بار مصرفی بیش از حد مجاز (۲۰۰۰ وات) است! لایه حفاظتی فعال شد.";
            } else if (totalWatts > 1600) {
                elementsToReset.forEach(el => el.classList.add('warning'));
                statusText.innerText = "هشدار: بار مصرفی به حداکثر توان نامی دستگاه نزدیک می‌شود!";
            } else if (totalWatts > 0) {
                statusText.innerText = "سیستم با پایداری کامل در حال تامین برق دستگاه‌های فعال است.";
            } else {
                statusText.innerText = "سیستم در وضعیت آماده به کار است. کلید وسایل برقی دلخواه خود را فعال کنید.";
            }
            if (totalWatts === 0) liveTimeText.innerText = "تا ۱۰۰ ساعت";
            else {
                let hoursRemaining = (TOTAL_CAPACITY_WH * 0.9) / totalWatts;
                if (hoursRemaining >= 1) { let hours = Math.floor(hoursRemaining); let minutes = Math.round((hoursRemaining - hours) * 60); liveTimeText.innerText = `تا ${hours} ساعت ${minutes > 0 ? `و ${minutes} دقیقه` : ''}`; }
                else { let minutes = Math.round(hoursRemaining * 60); liveTimeText.innerText = `تا ${minutes} دقیقه`; }
            }
        }

        function toggleDevice(checkbox) { updateSimulation(); }

        document.addEventListener("DOMContentLoaded", function () {
            updateSimulation();

            // ===== IntersectionObserver برای بج fast_charging روی web_banner_2 =====
            // بج با z-index:1 پشت تصویر بنر (z-index:2) قرار دارد
            // وقتی ۲۰٪ از بنر وارد viewport شد، کلاس animate اضافه می‌شود و انیمیشن اجرا می‌شود
            const badgeFrame = document.getElementById('webBanner2Badge');
            const targetElement = document.getElementById('webBanner2Row');
            if (badgeFrame && targetElement) {
                const observer = new IntersectionObserver((entries, obs) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            badgeFrame.classList.add('animate');
                            obs.unobserve(entry.target); // فقط یک بار trigger بزنه
                        }
                    });
                }, { threshold: 0.2 });
                observer.observe(targetElement);
            }

            // ===== لنز بزرگنمایی بخش درگاه‌ها =====
            const wrapper = document.getElementById("portsBannerWrapper");
            const img = document.getElementById("portsMainImg");
            const lens = document.getElementById("digitalLens");
            const ZOOM_LEVEL = 3;
            function moveMagnifier(e) {
                if (e.cancelable) e.preventDefault();
                const rect = img.getBoundingClientRect();
                let x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
                let y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
                if (x < 0 || x > rect.width || y < 0 || y > rect.height) { hideLens(); return; }
                lens.style.display = "block";
                const lensWidth = lens.offsetWidth;
                const lensHeight = lens.offsetHeight;
                lens.style.left = (x - lensWidth / 2) + "px";
                lens.style.top = (y - lensHeight / 2) + "px";
                lens.style.backgroundImage = `url('${img.src}')`;
                lens.style.backgroundSize = `${rect.width * ZOOM_LEVEL}px ${rect.height * ZOOM_LEVEL}px`;
                lens.style.backgroundPosition = `-${(x * ZOOM_LEVEL) - (lensWidth / 2)}px -${(y * ZOOM_LEVEL) - (lensHeight / 2)}px`;
            }
            function hideLens() { lens.style.display = "none"; }
            wrapper.addEventListener("mousemove", moveMagnifier);
            wrapper.addEventListener("mouseleave", hideLens);
            wrapper.addEventListener("touchmove", moveMagnifier, { passive: false });
            wrapper.addEventListener("touchend", hideLens);

            // ===== کاروسل =====
            const track = document.getElementById("carouselTrack");
            const slides = document.querySelectorAll(".carousel-slide");
            const dotsWrapper = document.getElementById("carouselDotsWrapper");
            const textCards = document.querySelectorAll(".usage-text-content");
            const totalSlides = slides.length;
            let currentIndex = 0;
            let autoSlideInterval;
            for (let i = 0; i < totalSlides; i++) {
                const dot = document.createElement("button");
                dot.classList.add("carousel-dot");
                if (i === 0) dot.classList.add("active");
                dot.setAttribute("onclick", `goToSlide(${i})`);
                dotsWrapper.appendChild(dot);
            }
            const dots = document.querySelectorAll(".carousel-dot");
            window.updateCarousel = function () {
                track.style.transform = `translateX(${currentIndex * 25}%)`;
                dots.forEach((dot, index) => { dot.classList.toggle("active", index === currentIndex); });
                textCards.forEach((card, index) => { card.classList.toggle("active", index === currentIndex); });
            };
            window.moveSlide = function (direction) {
                resetAutoSlide();
                currentIndex += direction;
                if (currentIndex < 0) currentIndex = totalSlides - 1;
                else if (currentIndex >= totalSlides) currentIndex = 0;
                updateCarousel();
            };
            window.goToSlide = function (index) { resetAutoSlide(); currentIndex = index; updateCarousel(); };
            function startAutoSlide() { autoSlideInterval = setInterval(() => { currentIndex++; if (currentIndex >= totalSlides) currentIndex = 0; updateCarousel(); }, 5000); }
            function resetAutoSlide() { clearInterval(autoSlideInterval); startAutoSlide(); }
            startAutoSlide();
        });

        window.addEventListener('load', function () { window.scrollTo(0, 0); });
