/* Runs before the app so the initial blank scene keeps the monochrome palette. */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  root.setAttribute("data-theme", "dark");
  var themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", "#050505");
  window.setTimeout(function () {
    if (!root.classList.contains("app-ready")) root.classList.remove("js");
  }, 4000);
})();
