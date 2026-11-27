const phone = window.matchMedia("(max-width: 690px)");
const home = location.pathname === import.meta.env.BASE_URL;

if (home && phone.matches) {
  void import("./mobile/entry");
} else {
  void import("./main");
}

// A fresh document also clears the previous layout’s global styles and listeners.
if (home) phone.addEventListener("change", () => location.reload());
