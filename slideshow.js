class Slideshow {
  constructor(selector, option = {}) {
    this.NEXT = 1;
    this.PREV = -1;

    // DOM
    this.container = document.querySelector(selector);
    if (!this.container) {
      console.error(`This container ${this.selector} not found`);
    }

    // lấy slide từ html tạo thành mảng
    this.originalSlides = Array.from(this.container.children);
    this.slides = this.originalSlides.slice(0);

    //gán giá trị cho options
    this.opt = Object.assign(
      {
        items: 1,
        speed: 300,
        loop: true,
        hasNav: true,
        autoplay: false,
        autoplayTimeout: 3000,
        autoplayHoverPause: true,
        controls: true,
        controlsText: ["<", ">"],
        prevBtn: null,
        nextBtn: null,
        slideBy: 1,
      },
      option
    );

    this.currentIndex = this.opt.loop ? this._getCloneCount() : 0;
  }

  init() {
    this.container.classList.add("slide-wrapper");

    this._createContent();
    this._createTrack();

    const showNav = this._getTotalSlides() > this.opt.items;

    if (this.opt.controls && showNav) {
      this._createControls();
    }

    this._setPosition();

    if (this.opt.hasNav && showNav) {
      this._createNav();
    }

    // nếu opt có autoplay là true
    if (this.opt.autoplay) {
      this._enableAutoAnimate();
      if (this.opt.autoplayHoverPause) {
        this.track.onmouseenter = () => this._clearAutoAnimate();
        this.track.onmouseout = () => this._enableAutoAnimate();
      }
    }
  }

  _createContent() {
    this.content = document.createElement("div");
    this.content.className = "slide-content";
    this.container.appendChild(this.content);
  }

  _createTrack() {
    this.track = document.createElement("div");
    this.track.className = "slide-track";

    const cloneCount = this._getCloneCount();

    if (this.opt.loop) {
      const cloneHead = this.slides
        .slice(-cloneCount)
        .map((node) => node.cloneNode(true));
      const cloneTail = this.slides
        .slice(0, cloneCount)
        .map((node) => node.cloneNode(true));

      this.slides = [...cloneHead, ...this.slides, ...cloneTail];
    }

    this.slides.forEach((slide) => {
      slide.classList.add("slide-item");
      slide.style.flexBasis = `calc(100% / ${this.opt.items})`;
      this.track.appendChild(slide);
    });

    this.content.appendChild(this.track);
  }

  _createNav() {
    this.navWrapper = document.createElement("div");
    this.navWrapper.className = "slide-nav";

    const slideCount = this._getTotalSlides();
    const pageCount = Math.ceil(slideCount / this.opt.items); //làm tròn lên
    for (let i = 0; i < pageCount; i++) {
      const dot = document.createElement("button");
      dot.className = "dot-nav";
      if (i === 0) {
        dot.classList.add("active");
      }

      dot.onclick = () => {
        this.currentIndex = this.opt.loop
          ? i * this.opt.items + this._getCloneCount()
          : i * this._getCloneCount();
        this._setPosition();
      };
      this.navWrapper.appendChild(dot);
    }

    this.container.appendChild(this.navWrapper);
  }

  _updateNav() {
    if (!this.navWrapper) return;
    let realIndex = this.currentIndex;

    if (this.opt.loop) {
      const slidesCount = this._getTotalSlides();

      realIndex =
        (this.currentIndex - this._getCloneCount() + slidesCount) % slidesCount;
    }
    const pageIndex = Math.floor(realIndex / this.opt.items);

    const dots = Array.from(this.navWrapper.children);

    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === pageIndex);
    });
  }

  _createControls() {
    this.prevBtn = this.opt.prevBtn
      ? document.querySelector(".prev-btn")
      : document.createElement("button");
    this.nextBtn = this.opt.nextBtn
      ? document.querySelector(".next-btn")
      : document.createElement("button");

    console.log(this.prevBtn, this.nextBtn);

    if (!this.opt.prevBtn) {
      this.prevBtn.textContent = this.opt.controlsText[0];
      this.prevBtn.className = "slide-prev-btn";
      this.content.appendChild(this.prevBtn);
    }
    this.Prev;

    if (!this.opt.nextBtn) {
      this.nextBtn.textContent = this.opt.controlsText[1];
      this.nextBtn.className = "slide-next-btn";
      this.content.appendChild(this.nextBtn);
    }

    const stepSize = this._getSlideBy();

    console.log(stepSize);

    this.prevBtn.onclick = () => this._moveSlide(-stepSize);
    this.nextBtn.onclick = () => this._moveSlide(stepSize);
  }

  _getTotalSlides() {
    return this.originalSlides.length;
  }

  _getCloneCount() {
    const slideBy = this._getSlideBy();
    const slideCount = this._getTotalSlides();
    const cloneCount = slideBy + this.opt.items;
    return cloneCount > slideCount ? slideCount : cloneCount;
  }

  _getSlideBy() {
    return this.opt.slideBy === "page" ? this.opt.items : this.opt.slideBy;
  }

  _moveSlide(step) {
    if (this.isAnimating) return;
    this.isAnimating = true;
    const maxIndex = this.slides.length - this.opt.items;
    const slidesCount = this._getTotalSlides();

    this.currentIndex = Math.min(
      Math.max(this.currentIndex + step, 0),
      maxIndex
    );
    setTimeout(() => {
      if (this.opt.loop) {
        if (this.currentIndex < this._getCloneCount()) {
          console.log(slidesCount);
          this.currentIndex += slidesCount;
          this._setPosition(true);
        } else if (this.currentIndex > slidesCount) {
          this.currentIndex -= slidesCount;
          this._setPosition(true);
        }
      }
      this.isAnimating = false;
    }, this.opt.speed);

    this._setPosition();
  }

  _enableAutoAnimate() {
    console.log("cho phép tự động nhảy slide");
    this.enableAutoAnimate = setInterval(
      () => this._moveSlide(this.NEXT),
      this.opt.autoplayTimeout
    );
  }
  _clearAutoAnimate() {
    console.log("dừng tự động nhảy slide");
    clearTimeout(this.enableAutoAnimate);
  }

  _calNewIndex(step) {
    this.currentIndex =
      (this.currentIndex + step + this.slides.length) % this.slides.length;
  }

  _setPosition(instant = false) {
    this.track.style.transition = instant
      ? "none"
      : `transform ease ${this.opt.speed / 1000}s`;
    this.offset = -((this.currentIndex * 100) / this.opt.items);
    this.track.style.transform = `translateX(${this.offset}%)`;

    if (this.opt.hasNav && !instant) {
      this._updateNav();
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new Slideshow("#slideshow", {
    items: 1,
    loop: true,
    controls: true,
    controlsText: ["<", ">"],
    // prevBtn: ".prev-btn",
    // nextBtn: ".next-btn",
    slideBy: 2,
  }).init();
});

// 3 4 5 [1 2 3 4 5] 1 2 3
// 0 1 2  3 4 5 6 7  8 9 10

// xử lý thêm trường hợp số slide thực tế ít hơn item
