export function setupStage(buttons, showResults) {
  const stage = document.querySelector("[data-stage]");
  const picker = stage.querySelector("[data-shelf-picker]");
  const browse = stage.querySelector("[data-browse]");
  const racks = stage.querySelectorAll("[data-rack]");
  const prep = stage.querySelector("[data-prep]");
  const dish = stage.querySelector("[data-dish]");
  const stove = stage.querySelector("[data-stove]");
  const pot = stage.querySelector("[data-pot]");
  const floating = stage.querySelector("[data-floating]");
  const selected = stage.querySelector("[data-selected]");
  const controls = new Map(Array.from(buttons, button => [button.dataset.slug, button]));
  const motion = window.matchMedia("(prefers-reduced-motion:no-preference)");
  const edit = () => { prep.hidden = false; dish.hidden = true; };
  const reveal = () => {
    const rect = stove.getBoundingClientRect();
    if (rect.top < 85 || rect.bottom > innerHeight) stove.scrollIntoView({ block:"center", behavior:motion.matches ? "smooth" : "instant" });
  };
  function racksChanged() {
    for (const rack of racks) {
      rack.hidden = picker.value === "all" ? rack.dataset.rack === "quick" : rack.dataset.rack !== picker.value;
    }
    stage.querySelector(".interior").scrollTop = 0;
    browse.textContent = picker.value === "all" ? picker.options[0].text + " ↑" : picker.options[1].text + " ↓";
  }
  picker.addEventListener("change", racksChanged);
  browse.addEventListener("click", () => {
    picker.value = picker.value === "all" ? "quick" : "all";
    racksChanged();
  });
  stage.querySelector("[data-edit]").addEventListener("click", () => {
    edit();
    prep.querySelector("button.start").focus({preventScroll:true});
  });
  stage.querySelector("[data-show-results]").addEventListener("click", showResults);

  for (const button of buttons) {
    let drag;
    let skipClick = false;
    const insidePot = ({ clientX, clientY }) => {
      const rect = pot.getBoundingClientRect();
      return clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    };
    button.addEventListener("pointerdown", event => {
      skipClick = false;
      if (!event.isPrimary || event.button !== 0 || event.pointerType === "touch") return;
      drag = { id:event.pointerId, x:event.clientX, y:event.clientY };
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointermove", event => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.ghost) {
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
        edit();
        drag.ghost = button.querySelector("img").cloneNode();
        drag.ghost.style.cssText = "pointer-events:none;position:fixed;z-index:1000;width:88px;height:88px;transform:translate(-50%,-50%) rotate(-14deg)";
        document.body.append(drag.ghost);
      }
      drag.ghost.style.left = event.clientX + "px";
      drag.ghost.style.top = event.clientY + "px";
      pot.classList.toggle("over", insidePot(event));
    });
    button.addEventListener("pointerup", event => {
      if (drag?.id !== event.pointerId || !drag.ghost) return;
      if (insidePot(event) && button.getAttribute("aria-pressed") === "false") button.click();
      skipClick = true;
    });
    button.addEventListener("lostpointercapture", event => {
      if (drag?.id !== event.pointerId) return;
      drag.ghost?.remove();
      drag = null;
      pot.classList.remove("over");
    });
    button.addEventListener("click", event => {
      if (skipClick && event.detail) event.stopImmediatePropagation();
      skipClick = false;
    }, true);
  }

  let last = "";
  function sync(active) {
    const items = active.map(item => controls.get(item.slug)).filter(Boolean);
    const key = items.map(button => button.dataset.slug).join(",");
    if (key === last) return;
    last = key;
    edit();
    stage.style.setProperty("--tone", items.at(-1)?.dataset.color || "#ffda48");
    stage.querySelector(".steam").hidden = !!items.length;
    selected.replaceChildren(...items.map(button => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.textContent = button.dataset.quickIngredient + " ×";
      chip.setAttribute("aria-label", stage.dataset.remove + " " + button.dataset.quickIngredient);
      chip.onclick = () => button.click();
      return chip;
    }));
    const visible = items.slice(-5);
    for (const child of [...floating.children]) {
      if (!visible.some(button => button.dataset.slug === child.dataset.slug)) child.remove();
    }
    for (const button of visible) {
      const slug = button.dataset.slug;
      if ([...floating.children].some(node => node.dataset.slug === slug)) continue;
      const img = new Image();
      img.alt = "";
      img.src = button.querySelector("img").src;
      img.dataset.slug = slug;
      floating.append(img);
    }
  }
  function serve(recipe, href, note) {
    if (!recipe?.coverImage) return showResults();
    const link = dish.querySelector("a");
    link.href = href;
    dish.querySelector("[data-stock-note]").textContent = note;
    link.querySelector("img").src = recipe.coverImage;
    link.querySelector("strong").textContent = recipe.title + " ↗";
    prep.hidden = true;
    dish.hidden = false;
    link.focus({preventScroll:true});
    reveal();
  }
  return { sync, serve, edit };
}
