// Session gate for admin-only HTML pages.
// This is a navigation control, not a security boundary; Spring Security remains authoritative.
(function () {
  if (!sessionStorage.getItem("adminAuth")) {
    const next = window.location.pathname.split("/").pop() + window.location.search + window.location.hash;
    const loginUrl = new URL("./login.html", window.location.href);
    loginUrl.searchParams.set("next", next);
    window.location.replace(loginUrl.toString());
    return;
  }
  document.documentElement.classList.add("admin-session-present");
})();
