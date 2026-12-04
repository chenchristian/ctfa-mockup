// Runs in the browser. Big page tabs: [data-view] buttons show the matching [data-pane], and the address keeps the choice.
// "extra" lets a page keep its own choice in the address while its first tab is open, such as "kind=cpd".
export function views(first: string, extra = () => "") {
  const btns = [...document.querySelectorAll<HTMLButtonElement>("[data-view]")], panes = [...document.querySelectorAll<HTMLElement>("[data-pane]")];
  const apply = (v: string, jump = false) => {
    if (!btns.some((b) => b.dataset.view === v)) v = first;
    btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    panes.forEach((p) => { p.hidden = p.dataset.pane !== v; });
    const more = v === first ? extra() : `view=${v}`, q = more ? `?${more}` : "";
    history.replaceState(null, "", location.pathname + q + (jump ? location.hash : ""));
    document.querySelectorAll<HTMLAnchorElement>(".lang a").forEach((a) => { a.href = a.href.split(/[?#]/)[0] + q; });
    if (jump && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  };
  btns.forEach((b) => b.addEventListener("click", () => apply(b.dataset.view!)));
  apply(new URL(location.href).searchParams.get("view") ?? first, true);
  return apply;
}
