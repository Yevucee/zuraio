import { getIntegrationsCopy, SWISS_WORDMARK_CARDS } from './copy-integrations.js';
import { renderAltHomeHeader, renderAltHomeFooter } from './alt-homepage-chrome.js';
import { assetHref } from './path-locale.js';
import { resolveRouteFromLocation } from './site-routes.js';
import { initAltPreviewMarquee } from './alt-integrations-marquee.js';
import { ensureBareSlugLocaleRedirect } from './bare-slug-locale.js';
import { contentLocale } from './content-locale.js';

function viewingLocale() {
  return contentLocale();
}

function routeHref(key) {
  return resolveRouteFromLocation(key, viewingLocale(), location.pathname);
}

function wordmarkCardsHtml() {
  return SWISS_WORDMARK_CARDS.map(
    (w) => `<article class="alt-int-wordmark-card" data-integration="${w.id}">
      <img src="${assetHref(w.logo)}" alt="${w.alt}" width="${w.width}" height="${w.height}" loading="lazy" decoding="async" />
    </article>`,
  ).join('');
}

function availabilityHtml(copy) {
  const labels = copy.listLabels;
  if (!labels || !copy.availableSystems) return '';
  return `<div class="alt-int-availability">
    <div class="alt-int-group">
      <h3 class="alt-int-group__title">${labels.availableTitle}</h3>
      <p class="alt-int-group__note">${labels.availableNote}</p>
      <p class="alt-int-group__systems">${copy.availableSystems}</p>
    </div>
    <div class="alt-int-group">
      <h3 class="alt-int-group__title">${labels.onRequestTitle}</h3>
      <p class="alt-int-group__note">${labels.onRequestNote}</p>
      <p class="alt-int-group__systems">${copy.onRequestSystems}</p>
    </div>
  </div>`;
}

function connectCardsHtml(cards) {
  return cards
    .map(
      (c) => `<article class="alt-int-connect-card">
        <h3><strong>${c.title}</strong> ${c.body}</h3>
      </article>`,
    )
    .join('');
}

function renderMain(copy) {
  const marqueeLabels = { en: 'Integrations', de: 'Integrationen', fr: 'Intégrations', it: 'Integrazioni' };
  const marqueeLabel = marqueeLabels[contentLocale()] ?? 'Integrations';
  return `
    <section class="alt-section alt-section--paper alt-int-hero">
      <div class="wrap alt-int-hero__stack">
        <h1>${copy.hero.heading}</h1>
        <p class="lede">${copy.hero.sub}</p>
      </div>
      <div class="alt-int-marquee alt-int-marquee--in-hero" aria-label="${marqueeLabel}">
        <div class="marquee-track alt-home-integrations__marquee" data-alt-marquee tabindex="0" aria-label="${marqueeLabel}">
          <div class="marquee-inner"></div>
        </div>
      </div>
    </section>

    <section class="alt-section alt-section--tint">
      <div class="wrap">
        <div class="alt-section-head">
          <h2>${copy.swissBand.heading}</h2>
          <p class="lede">${copy.swissBand.intro}</p>
        </div>
        <div class="alt-int-wordmark-grid">${wordmarkCardsHtml()}</div>
      </div>
    </section>

    <section class="alt-section alt-section--paper">
      <div class="wrap">
        <div class="alt-section-head">
          <h2>${copy.allHeading}</h2>
        </div>
        <div class="alt-int-groups">${availabilityHtml(copy)}</div>
        <p class="alt-int-groups-note">${copy.groupsNote}</p>
      </div>
    </section>

    <section class="alt-section alt-section--tint">
      <div class="wrap">
        <div class="alt-section-head">
          <h2>${copy.connect.heading}</h2>
        </div>
        <div class="alt-int-connect-grid">${connectCardsHtml(copy.connect.cards)}</div>
        <p class="alt-int-connect-note">${copy.connect.note}</p>
      </div>
    </section>

    <section class="alt-section alt-section--paper alt-int-cta">
      <div class="wrap alt-int-cta__inner">
        <div>
          <h2>${copy.cta.heading}</h2>
          <p class="lede">${copy.cta.body}</p>
        </div>
        <div class="alt-int-cta__actions">
          <a class="btn btn-primary btn-lg alt-home-cta" data-route="contact" href="${routeHref('contact')}">${copy.cta.demo}</a>
          <a class="btn btn-ghost btn-lg" data-route="it-partner" href="${routeHref('it-partner')}">${copy.cta.itLink}</a>
        </div>
      </div>
    </section>

    <section class="alt-section alt-section--tint alt-int-trademark-band">
      <div class="wrap">
        <p class="alt-int-trademark">${copy.trademark}</p>
      </div>
    </section>`;
}

function boot() {
  if (ensureBareSlugLocaleRedirect()) return;
  document.body.setAttribute('data-alt-chrome', '');
  const locale = contentLocale();
  const copy = getIntegrationsCopy(locale);
  document.title = copy.metaTitle;
  document.documentElement.lang = locale;

  renderAltHomeHeader(copy, locale, { mode: 'site' });
  renderAltHomeFooter(copy, locale, { mode: 'site', omitFooterTrademark: true });

  const main = document.getElementById('integrations-main');
  if (main) main.innerHTML = renderMain(copy);

  initAltPreviewMarquee();
}

boot();
