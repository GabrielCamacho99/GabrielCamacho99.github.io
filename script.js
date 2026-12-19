(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js");

  const button = document.querySelector(".menu-button");
  const menu = document.getElementById("site-menu");
  const page = document.querySelector(".page");

  const setMenu = (open, returnFocus) => {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    root.classList.toggle("menu-open", open);
    menu.inert = !open;
    page.inert = open;
    if (open) {
      menu.querySelector("a").focus();
    } else if (returnFocus) {
      button.focus();
    }
  };

  setMenu(false, false);
  button.addEventListener("click", () => {
    setMenu(button.getAttribute("aria-expanded") !== "true", true);
  });
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false, false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      setMenu(false, true);
    }
  });

  const copyButton = document.querySelector(".copy-button");
  if (copyButton) {
    const status = document.getElementById("copy-status");
    const address = document.getElementById("address");
    copyButton.hidden = false;
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(address.textContent);
        status.textContent = "Address copied.";
      } catch {
        status.textContent = "Could not copy. Select the address and copy it by hand.";
      }
    });
  }
})();
