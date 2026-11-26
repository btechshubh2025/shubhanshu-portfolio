/* Runs before the app so the initial blank scene uses the cinematic dark palette. */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  try {
    var saved = localStorage.getItem("portfolio-theme-v4");
    var theme = saved === "light" ? "light" : "dark";
    root.setAttribute("data-theme", theme);
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", theme === "light" ? "#EEEEE7" : "#080A0B");
  } catch (e) {
    /* storage can be blocked; the dark default still applies */
  }
  window.setTimeout(function () {
    if (!root.classList.contains("app-ready")) root.classList.remove("js");
  }, 4000);
})();
