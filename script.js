
/* ========================================
   AUTOMATIC PHOTO GALLERIES
======================================== */

function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
        const index = Math.floor(Math.random() * (i + 1));
        [items[i], items[index]] = [items[index], items[i]];
    }

    return items;
}

function createGallery(containerId, folder, names) {
    const gallery = document.getElementById(containerId);

    if (!gallery) return;

    const items = [];

    names.forEach(name => {
        const item = document.createElement("div");
        item.className = "gallery-item";

        const image = document.createElement("img");
        image.addEventListener("load", () => {
            item.classList.add(
                image.naturalWidth > image.naturalHeight ? "horizontal" : "vertical"
            );
        }, { once: true });
        image.src = `Website Photos/${folder}/${name}`;
        image.alt = `${folder.replaceAll("-", " ")} photograph`;
        image.loading = "eager";

        item.appendChild(image);
        gallery.appendChild(item);
        items.push(item);
    });

    Promise.all(items.map(item => {
        const image = item.querySelector("img");
        if (image.complete) return Promise.resolve();

        return new Promise(resolve => {
            image.addEventListener("load", resolve, { once: true });
            image.addEventListener("error", resolve, { once: true });
        });
    })).then(() => {
        const horizontal = [];
        const vertical = [];

        items.forEach(item => {
            const image = item.querySelector("img");
            const group = image.naturalWidth > image.naturalHeight ? horizontal : vertical;
            item.classList.add(group === horizontal ? "horizontal" : "vertical");
            group.push(item);
        });



        shuffle(horizontal);
        shuffle(vertical);

        function distribute(itemsToDistribute, bucketCount) {
            const buckets = Array.from({ length: bucketCount }, () => []);

            itemsToDistribute.forEach(item => {
                const shortestLength = Math.min(...buckets.map(bucket => bucket.length));
                const shortestBuckets = buckets
                    .map((bucket, index) => bucket.length === shortestLength ? index : -1)
                    .filter(index => index !== -1);
                const index = shortestBuckets[
                    Math.floor(Math.random() * shortestBuckets.length)
                ];
                buckets[index].push(item);
            });

            return buckets;
        }

        const shuffled = [];

        if (vertical.length >= horizontal.length) {
            const buckets = distribute(vertical, horizontal.length + 1);
            buckets.forEach((bucket, index) => {
                shuffled.push(...bucket);
                if (horizontal[index]) shuffled.push(horizontal[index]);
            });
        } else {
            const buckets = distribute(horizontal, vertical.length + 1);
            buckets.forEach((bucket, index) => {
                shuffled.push(...bucket);
                if (vertical[index]) shuffled.push(vertical[index]);
            });
        }

        gallery.replaceChildren(...shuffled);
    });
}

/* Homepage: home-12 is the hero; the other selected photos are below */
createGallery("home-gallery", "home", [
    "home-2.webp", "home-3.webp", "home-4.webp", "home-5.webp",
    "home-6.webp", "home-7.webp", "home-8.webp", "home-9.webp",
    "home-10.webp", "home-11.webp", "home-13.webp", "home-14.webp"
]);

/* Other photography galleries */
createGallery("wedding-gallery", "wedding", [
    ...Array.from({ length: 37 }, (_, i) => `wedding-${i + 1}.webp`),
    "wedding-39.webp"
]);
createGallery("portrait-gallery", "portrait",
    Array.from({ length: 11 }, (_, i) => `portrait-${i + 1}.webp`));
createGallery("landscape-gallery", "landscape", [
    "IMG_4963_Original.webp", "animal-kingodm-1.webp", "animal-kingodm-2.webp",
    "animal-kingodm-3.webp", "animal-kingodm-4.webp", "animal-kingodm-5.webp",
    "animal-kingodm-6.webp", "animal-kingodm-7.webp", "animal-kingodm-8.webp",
    "boat.webp", "boston-aquirum-1.webp", "boston-clock.webp",
    "buildings-1.webp", "buildings-2.webp", "buildings-3.webp",
    "buildings-4.webp", "buildings-5.webp", "buildings-6.webp",
    "cherry-tree-1.webp", "cherry-tree2.webp", "lighthouse.webp",
    "magic-kingdom-1.webp", "noodle-island-1.webp", "noodle-island-2.webp",
    "paint.webp", "plane.webp", "purple-lady.webp", "red-flowers.webp",
    "yacht.webp"
]);

/* About page slideshow */
const aboutSlideshow = document.getElementById("about-slideshow");

if (aboutSlideshow) {
    const aboutImages = ["about-2.webp", "about-3.webp"];

    aboutImages.forEach((name, index) => {
        const image = document.createElement("img");
        image.src = `Website Photos/about/${name}`;
        image.alt = `James Corgan photograph ${index + 2}`;
        aboutSlideshow.appendChild(image);
    });

    const slides = [...aboutSlideshow.querySelectorAll("img")];
    let activeSlide = 0;

    window.setInterval(() => {
        slides[activeSlide].classList.remove("active");
        activeSlide = (activeSlide + 1) % slides.length;
        slides[activeSlide].classList.add("active");
    }, 30000);
}


/* ========================================
   PROJECT CAROUSELS
======================================== */

function createCarousel(containerId, folder, names) {
    const carousel = document.getElementById(containerId);

    if (!carousel) return;

    const shuffledNames = shuffle([...names]);
    const track = carousel.querySelector(".carousel-track");
    const counter = carousel.querySelector(".carousel-counter");

    let currentSlide = 0;
    let currentTrackIndex = 2;

    for (const [index, name] of shuffledNames.entries()) {
        const slide = document.createElement("div");
        slide.className = "carousel-slide";
        slide.dataset.slideIndex = index;

        const image = document.createElement("img");
        image.src = `Website Photos/${folder}/${name}`;
        image.alt = `${folder.replaceAll("/", " ").replaceAll("-", " ")} photograph`;
        image.loading = "lazy";

        slide.appendChild(image);
        track.appendChild(slide);
    }

    const originalSlides = [...track.children];
    const firstOriginal = originalSlides[0];

    originalSlides.slice(-2).forEach(slide => {
        const clone = slide.cloneNode(true);
        clone.dataset.clone = "true";
        track.insertBefore(clone, firstOriginal);
    });

    originalSlides.slice(0, 2).forEach(slide => {
        const clone = slide.cloneNode(true);
        clone.dataset.clone = "true";
        track.appendChild(clone);
    });

    track.querySelectorAll("img").forEach(image => {
        image.addEventListener("load", updateCarousel, { once: true });
    });

    function updateCarousel() {
        const currentElement = track.children[currentTrackIndex];
        const previousImage = track.children[currentTrackIndex - 1].querySelector("img");
        const nextImage = track.children[currentTrackIndex + 1].querySelector("img");
        const slideWidth = currentElement.getBoundingClientRect().width;
        const slideHeight = currentElement.getBoundingClientRect().height;
        const slideGap = parseFloat(getComputedStyle(track).columnGap);
        const slideStride = slideWidth + slideGap;
        const carouselRect = carousel.getBoundingClientRect();
        const centerOffset = (carouselRect.width - slideWidth) / 2;
        const viewportLeft = Math.max(0, carouselRect.left);
        const viewportRight = Math.min(document.documentElement.clientWidth, carouselRect.right);
        const currentLeft = carouselRect.left + centerOffset;
        const imageWidth = image => image.naturalWidth && image.naturalHeight
            ? image.naturalWidth * Math.min(slideWidth / image.naturalWidth, slideHeight / image.naturalHeight)
            : 0;
        const previewFraction = 0.1;

        carousel.style.setProperty(
            "--carousel-previous-shift",
            `${viewportLeft + imageWidth(previousImage) * previewFraction - (currentLeft - slideGap)}px`
        );
        carousel.style.setProperty(
            "--carousel-next-shift",
            `${viewportRight - imageWidth(nextImage) * previewFraction - (currentLeft + slideWidth + slideGap)}px`
        );
        track.style.transform = `translateX(${centerOffset - currentTrackIndex * slideStride}px)`;

        [...track.children].forEach((slide, index) => {
            slide.classList.toggle("is-current", index === currentTrackIndex);
            slide.classList.toggle("is-previous", index === currentTrackIndex - 1);
            slide.classList.toggle("is-next", index === currentTrackIndex + 1);
        });

        if (counter) {
            counter.textContent = `${currentSlide + 1} / ${shuffledNames.length}`;
        }
    }

    function normalizeLoop(event) {
        if (event.target !== track || event.propertyName !== "transform") return;

        track.removeEventListener("transitionend", normalizeLoop);
        currentTrackIndex = currentSlide + 2;
        track.style.transition = "none";
        updateCarousel();
        track.getBoundingClientRect();
        requestAnimationFrame(() => {
            track.style.transition = "";
        });
    }

    [...track.children].forEach(slide => {
        slide.addEventListener("click", () => {
            if (slide.classList.contains("is-previous")) {
                moveCarousel(-1);
            } else if (slide.classList.contains("is-next")) {
                moveCarousel(1);
            }
        });
    });

    function moveCarousel(direction) {
        const isWrapping = (direction === 1 && currentSlide === shuffledNames.length - 1)
            || (direction === -1 && currentSlide === 0);
        currentSlide = (currentSlide + direction + shuffledNames.length) % shuffledNames.length;
        currentTrackIndex += direction;

        if (isWrapping) {
            track.addEventListener("transitionend", normalizeLoop);
        }

        updateCarousel();
    }

    carousel.querySelectorAll(".previous").forEach(control => {
        control.addEventListener("click", () => moveCarousel(-1));
    });

    carousel.querySelectorAll(".next").forEach(control => {
        control.addEventListener("click", () => moveCarousel(1));
    });

    window.addEventListener("resize", updateCarousel);
    track.style.transition = "none";
    updateCarousel();
    track.getBoundingClientRect();
    track.style.transition = "";
}

/* Boston, Disney, and Karate */
createCarousel("boston-carousel", "projects/boston trip",
    Array.from({ length: 26 }, (_, i) => `boston-trip-${i + 1}.webp`));
createCarousel("disney-carousel", "projects/disney trip",
    Array.from({ length: 30 }, (_, i) => `disney-trip-${i + 1}.webp`));
createCarousel("karate-carousel", "projects/karate tournament", [
    ...Array.from({ length: 4 }, (_, i) => `karate-${i + 1}.webp`),
    ...Array.from({ length: 17 }, (_, i) => `karate-${i + 6}.webp`)
]);

/* Reveal each page photo the first time it enters the viewport */
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const photo = entry.target;
            revealObserver.unobserve(photo);

            const reveal = () => photo.classList.add("is-visible");

            if (!(photo instanceof HTMLImageElement) || photo.complete) {
                reveal();
            } else {
                photo.addEventListener("load", reveal, { once: true });
                photo.addEventListener("error", reveal, { once: true });
            }
        });
    }, { rootMargin: "0px 0px 300px 0px", threshold: 0.01 });

    const pagePhotos = [...document.querySelectorAll("main img")]
        .filter(image => !image.closest("#about-slideshow"));
    if (aboutSlideshow) pagePhotos.push(aboutSlideshow);

    pagePhotos.forEach(image => {
        image.classList.add("scroll-reveal");
        revealObserver.observe(image);
    });
}

/* ========================================
   IMAGE LIGHTBOX
======================================== */

const lightbox = document.querySelector("#lightbox");

if (lightbox) {
    const lightboxImage = lightbox.querySelector("img");

    document.addEventListener("click", event => {
        const image = event.target.closest("img");

        if (!image || image === lightboxImage || image.closest(".project-carousel")) return;
        if (!image.complete || image.naturalWidth === 0) return;

        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;

        lightbox.showModal();
    });

    lightbox.addEventListener("click", event => {
        if (event.target === lightbox || event.target === lightboxImage) {
            lightbox.close();
        }
    });
}


/* ========================================
   CURSOR SPARKLES
======================================== */

let lastSparkleX = 0;
let lastSparkleY = 0;

document.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;

    const distance = Math.hypot(
        event.clientX - lastSparkleX,
        event.clientY - lastSparkleY
    );

    if (distance < 24) return;

    lastSparkleX = event.clientX;
    lastSparkleY = event.clientY;

    const sparkle = document.createElement("span");

    sparkle.className = "cursor-sparkle";
    sparkle.textContent = "✦";
    sparkle.style.left = `${event.clientX}px`;
    sparkle.style.top = `${event.clientY}px`;

    document.body.appendChild(sparkle);

    sparkle.addEventListener("animationend", () => {
        sparkle.remove();
    });
});
