(function() {
  'use strict';

  // Patterns to identify AI-generated overview sections in search results, across multiple languages
  const AI_OVERVIEW_PATTERNS = [
    /Přehled od AI/i, // cz
    /übersicht mit ki/i, // de
    /ai overview/i, // en
    /Vista creada con IA/i, // es
    /AI による概要/, // ja
    /AI-overzicht/i, // nl
    /prezentare generală generată de ai/i, // ro
    /Обзор от ИИ/, // ru
    /AI 摘要/, // zh-TW
  ];

  const CSS_VALUES = {
    HIDDEN: "none",
    HEADER_PADDING: "12px",
    MAIN_MARGIN: "24px",
  };

  function isAiText(text) {
    if (!text) return false;
    return AI_OVERVIEW_PATTERNS.some(pattern => pattern.test(text));
  }

  function removeAI() {
    // Search all buttons/links for "AI Mode" text and remove
    document.querySelectorAll('button, a, [role="button"]').forEach(el => {
      if (el.textContent && el.textContent.includes('AI Mode')) {
        el.remove();
      }
    });

    // In case the "AI Mode" text is wrapped in a span or other element, we check those as well
    document.querySelectorAll('span').forEach(span => {
      if (span.textContent.trim() === 'AI Mode') {
        const parentToKill = span.closest('button') || 
                             span.closest('a') || 
                             span.closest('[role="button"]');
        if (parentToKill) parentToKill.remove();
      }
    });

    // AI Overview removal
    const mainBody = document.querySelector("div#rcnt");
    if (mainBody) {
      // Find headings matching AI patterns
      const headings = [...mainBody.querySelectorAll("h1, h2")].filter(e => isAiText(e.innerText));

      headings.forEach(heading => {
        // Find the container div that holds the heading and the AI content.
        const container = heading.closest("div#rso > div") || heading.closest("div#rcnt > div");
        if (container) {
          container.style.display = CSS_VALUES.HIDDEN;
        }
      });
    }

    // "People Also Ask" can contain AI-generated content, so we check those as well
    const peopleAlsoAsk = document.querySelectorAll("div.related-question-pair");
    peopleAlsoAsk.forEach(el => {
      if (isAiText(el.innerHTML)) {
        const parentPair = el.parentElement?.parentElement;
        if (parentPair) {
          parentPair.style.display = CSS_VALUES.HIDDEN;
        }
      }
    });

    // CSS Cleanup
    const headerTabs = document.querySelector("div#hdtb-sc > div");
    if (headerTabs) headerTabs.style.paddingBottom = CSS_VALUES.HEADER_PADDING;

    const mainElement = document.querySelector('[role="main"]');
    if (mainElement) mainElement.style.marginTop = CSS_VALUES.MAIN_MARGIN;
  }

  let mainObserver = null;

  function startObserver() {
    if (mainObserver) return;

    mainObserver = new MutationObserver(removeAI);
    mainObserver.observe(document.body, { childList: true, subtree: true });
    removeAI();
  }

  if (document.body) {
    startObserver();
  } else {
    const docObserver = new MutationObserver((mutations, obs) => {
      if (document.body) {
        obs.disconnect();
        startObserver();
      }
    });
    docObserver.observe(document.documentElement, { childList: true });
  }
})();
