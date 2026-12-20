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

  const form = document.getElementById("book");
  if (form) {
    const reach = document.getElementById("reach");
    const reachLabel = document.getElementById("reach-label");
    const contact = form.elements.contact;
    const done = document.getElementById("book-done");
    const copy = document.getElementById("book-copy");
    const anyNumber = "\\+?[ .\\(\\)\\-]*([0-9][ .\\(\\)\\-]*){7,15}";
    const asks = {
      "WhatsApp": {
        label: "Your WhatsApp number, with the country code", type: "tel", autocomplete: "tel",
        pattern: anyNumber, title: "A number with the country code, starting with +",
      },
      "Phone call": {
        label: "Your Portuguese phone number (+351)", type: "tel", autocomplete: "tel",
        pattern: "\\(?((\\+|00)351)?\\)?[ .\\-]*[239]([ .\\-]*[0-9]){8} *", title: "A Portuguese number: +351 and nine digits",
      },
      "Telegram": {
        label: "Your Telegram username or number", type: "text", autocomplete: "off",
        pattern: `@?[A-Za-z][A-Za-z0-9_]{4,31}|${anyNumber}`, title: "A username like @name, or a number with the country code",
      },
    };
    let message = "";

    const showReach = () => {
      const ask = asks[form.elements.how.value];
      reach.hidden = !ask;
      contact.disabled = !ask;
      contact.required = Boolean(ask);
      if (ask) {
        reachLabel.textContent = ask.label;
        contact.type = ask.type;
        contact.autocomplete = ask.autocomplete;
        contact.pattern = ask.pattern;
        contact.title = ask.title;
      }
    };

    form.hidden = false;
    form.querySelectorAll('input[name="how"]').forEach((choice) => choice.addEventListener("change", showReach));
    window.addEventListener("pageshow", showReach);

    const typed = [...form.querySelectorAll('input[type="text"][required], textarea[required]')];
    const checkTyped = () => typed.forEach((field) => {
      field.setCustomValidity(field.value && !field.value.trim() ? "Please fill in this field." : "");
    });
    form.addEventListener("input", checkTyped);
    window.addEventListener("pageshow", checkTyped);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = (name) => form.elements[name].value.replace(/\s+/g, " ").trim();
      const lines = [
        `Name: ${value("name")}`,
        `Company: ${value("company")}`,
        `What it's about: ${value("about")}`,
        `Two or three times that suit you (with your time zone): ${value("times")}`,
        `How to talk: ${value("how")}`,
      ];
      if (!contact.disabled) lines.push(`Number or username: ${value("contact")}`);
      message = lines.join("\r\n");
      const to = document.getElementById("address").textContent;
      window.location.href = `mailto:${to}?subject=${encodeURIComponent("Call request")}&body=${encodeURIComponent(message)}`;
      done.textContent = `Your email app should open now. Nothing happened? Copy the request and send it to ${to} with the subject "Call request".`;
      copy.hidden = false;
    });

    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(message);
        done.textContent = "Request copied.";
      } catch {
        done.textContent = "Could not copy. Please write to the address below.";
      }
    });
  }
})();
