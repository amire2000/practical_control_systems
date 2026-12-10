for (const frame of document.querySelectorAll("iframe[data-fit-frame]")) {
  const observer = new ResizeObserver(([entry]) => {
    frame.style.height = Math.ceil(entry.contentRect.height) + "px";
  });

  function fitFrame() {
    const page = frame.contentDocument;
    if (!page?.body || page.URL === "about:blank") return;
    observer.disconnect();
    observer.observe(page.body);
  }

  frame.addEventListener("load", fitFrame);
  fitFrame();
}
