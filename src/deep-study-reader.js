(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const panel = $("deep-study-reader");
  const programme = $("programme-dashboard");
  const standardReader = $("bible-reader");
  const title = $("deep-study-reader-title");
  const theme = $("deep-study-reader-theme");
  const status = $("deep-study-reader-status");
  const host = $("deep-study-reader-verses");
  const back = $("deep-study-reader-back");
  if (!panel || !programme || !standardReader || !title || !theme || !status || !host || !back) return;

  let activeContext = null;
  let requestToken = 0;
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);

  function restoreProgramme() {
    requestToken += 1;
    panel.hidden = true;
    programme.hidden = false;
    standardReader.hidden = false;
    if (activeContext?.day) {
      const dayLabel = $("study-day-label");
      if (dayLabel) dayLabel.textContent = `Day ${activeContext.day} of 365`;
    }
    programme.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function open(context) {
    const reader = window.DailyWordHybridReader;
    if (!reader || typeof reader.getChapterVerses !== "function") {
      throw new Error("The shared offline Bible engine is not ready yet.");
    }
    const token = ++requestToken;
    activeContext = { ...context };
    programme.hidden = true;
    standardReader.hidden = true;
    panel.hidden = false;
    title.textContent = `${context.book} ${context.chapter}`;
    theme.textContent = [context.pillar, context.day ? `Deep Study · Day ${context.day}` : ""].filter(Boolean).join(" · ");
    status.textContent = "Loading the offline study chapter…";
    host.replaceChildren();
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
    try {
      const verses = await reader.getChapterVerses(context.book, context.chapter);
      if (token !== requestToken) return;
      const fragment = document.createDocumentFragment();
      verses.forEach(row => {
        if (row.sectionHeading) {
          const heading = document.createElement("h3");
          heading.className = "verse-heading";
          heading.textContent = row.sectionHeading;
          fragment.append(heading);
        }
        if (!row.verse) return;
        const verse = document.createElement("p");
        verse.className = "deep-study-verse";
        verse.id = `deep-study-verse-${row.verse}`;
        if (Number(row.verse) === Number(context.verse)) verse.classList.add("is-anchor");
        const number = document.createElement("sup");
        number.className = "deep-study-verse-number";
        number.textContent = row.verse;
        verse.append(number, document.createTextNode(row.text));
        fragment.append(verse);
      });
      host.replaceChildren(fragment);
      status.textContent = `${context.book} ${context.chapter} · KJV · available offline`;
      const anchor = $("deep-study-verse-" + Number(context.verse));
      if (anchor) requestAnimationFrame(() => anchor.scrollIntoView({ behavior: "auto", block: "center" }));
    } catch (error) {
      if (token !== requestToken) return;
      status.textContent = error?.message || "The Deep Study chapter could not be loaded.";
    }
  }

  back.addEventListener("click", restoreProgramme);
  window.DailyWordHybridDeepStudy = { open, close: restoreProgramme };
})();
