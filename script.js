(() => {
  const root = document.documentElement;
  root.classList.add("js");

  // Theme: respect saved choice, else system preference.
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
  const isDark = () =>
    root.dataset.theme
      ? root.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
  const syncToggle = () => { if (!root.dataset.theme) root.dataset.theme = isDark() ? "dark" : "light"; };
  syncToggle();
  document.querySelector(".theme-toggle").addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  });

  // Sticky nav border on scroll.
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  // Reveal on scroll. Falls back to showing everything if the observer never fires.
  const show = (el) => {
    el.classList.add("is-in");
    el.querySelector(".trace")?.classList.add("is-live");
  };
  const reveals = document.querySelectorAll(".reveal");
  let observed = false;
  const io = new IntersectionObserver(
    (entries) => {
      observed = true;
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        show(e.target);
        io.unobserve(e.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  reveals.forEach((el) => io.observe(el));
  setTimeout(() => { if (!observed) reveals.forEach(show); }, 1200);

  // Active nav link.
  const links = [...document.querySelectorAll(".nav__links a")];
  const spy = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.hash === "#" + e.target.id));
    }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  links.forEach((a) => { const s = document.querySelector(a.hash); if (s) spy.observe(s); });

  // Copy email.
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        const t = btn.textContent;
        btn.textContent = "Copied ✓";
        setTimeout(() => (btn.textContent = t), 1600);
      } catch { location.href = "mailto:" + btn.dataset.copy; }
    });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
