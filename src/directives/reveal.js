const observers = new WeakMap();

function release(element) {
  observers.get(element)?.disconnect();
  observers.delete(element);
}

export const reveal = {
  mounted(element, binding) {
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // Content already on screen is never hidden to be animated afterwards.
    const root = document.getElementById("public-scroll");
    const limit = root?.getBoundingClientRect().bottom ?? window.innerHeight;
    if (element.getBoundingClientRect().top < limit) return;

    const delay = Math.min(120, Math.max(0, Number(binding.value?.delay) || 0));
    element.style.setProperty("--reveal-delay", `${delay}ms`);
    element.classList.add("motion-reveal");

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also covers elements skipped by a jump or a restored position.
        const passed =
          entry.rootBounds && entry.boundingClientRect.top < entry.rootBounds.top;
        if (!entry.isIntersecting && !passed) return;
        element.classList.add("is-visible");
        release(element);
      },
      { root, rootMargin: "0px 0px 40px 0px", threshold: 0 },
    );

    observers.set(element, observer);
    observer.observe(element);
  },
  unmounted: release,
};
