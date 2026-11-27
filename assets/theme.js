// Runs in <head> before paint: pick the saved or system theme so there is no flash.
(function () {
  var t = null;
  try { t = localStorage.getItem("mv-theme"); } catch (e) {}
  if (t !== "light" && t !== "dark") {
    t = window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  document.documentElement.setAttribute("data-theme", t);
  document.documentElement.classList.remove("no-js");
})();
