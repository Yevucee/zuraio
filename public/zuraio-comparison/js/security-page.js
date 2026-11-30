import { getSecurityCopy } from './copy-security.js';
import { renderAltHomeHeader, renderAltHomeFooter } from './alt-homepage-chrome.js';
import { assetHref } from './path-locale.js';
import { resolveRouteFromLocation } from './site-routes.js';
import { ensureBareSlugLocaleRedirect } from './bare-slug-locale.js';
import { contentLocale } from './content-locale.js';
import { initControlParticles } from './control-particles.js';
import { ALT_HOME_REASON_ICONS } from './alt-home-reason-icons.js';
import { ROUTES_OUTCOME_CHECK } from './workflow-icons.js';

const SECURITY_CACHE = '20261002a';

function viewingLocale() {
  return contentLocale();
}

function routeHref(key) {
  return resolveRouteFromLocation(key, viewingLocale(), location.pathname);
}

function renderTrustList(lines) {
  return `<ul class="alt-home-hero__trust-list">${lines
    .map(
      (line) =>
        `<li class="alt-home-hero__trust-item"><span class="alt-home-hero__trust-icon" aria-hidden="true">${ROUTES_OUTCOME_CHECK}</span><span>${line}</span></li>`,
    )
    .join('')}</ul>`;
}

function promiseCards(cards) {
  return cards
    .map((card, i) => {
      const icon = ALT_HOME_REASON_ICONS[i % ALT_HOME_REASON_ICONS.length] ?? '';
      return `<article class="alt-home-skill-card alt-security-promise">
        <div class="alt-home-skill-card__icon" aria-hidden="true">${icon}</div>
        <h3 class="alt-home-skill-card__title">${card.title}</h3>
        <p class="alt-home-skill-card__body">${card.body}</p>
      </article>`;
    })
    .join('');
}

function hostingColumns(options) {
  return options
    .map(
      (opt) => `<article class="alt-security-hosting-card">
        <span class="alt-security-hosting-tag alt-security-hosting-tag--${opt.tagKind}">${opt.tag}</span>
        <h3>${opt.title}</h3>
        <p>${opt.body}</p>
      </article>`,
    )
    .join('');
}

function renderMain(copy) {
  const modelsCards = copy.models.cards
    .map(
      (c) => `<article class="ccard">
        <h4>${c.title}</h4>
        <p>${c.body}</p>
      </article>`,
    )
    .join('');

  return `
    <section class="alt-section alt-section--tint alt-security-hero">
      <div class="wrap">
        <span class="marker hero-eyebrow">${copy.hero.eyebrow}</span>
        <h1>${(copy.hero.headingLines ?? [copy.hero.heading])
          .map((line) => `<span class="alt-security-hero__line">${line}</span>`)
          .join('')}</h1>
        <p class="lede alt-security-hero__sub">${copy.hero.sub}</p>
        ${renderTrustList(copy.hero.trust)}
      </div>
    </section>

    <section class="alt-section alt-section--paper">
      <div class="wrap">
        <div class="alt-section-head">
          <h2>${copy.promises.heading}</h2>
        </div>
        <div class="alt-security-promises">${promiseCards(copy.promises.cards)}</div>
      </div>
    </section>

  ${
    copy.adminControls
      ? `<section class="alt-section alt-section--tint" id="admin-controls">
      <div class="wrap">
        <div class="alt-section-head">
          <h2>${copy.adminControls.heading}</h2>
          <p class="lede alt-sub-max">${copy.adminControls.body}</p>
        </div>
        ${copy.entra ? `<p class="alt-security-fine-print">${copy.entra.body}</p>` : ''}
      </div>
    </section>`
      : ''
  }

    <section class="control alt-section alt-section--control" id="data-control" aria-labelledby="security-models-h">
      <canvas class="control-particles" data-control-particles aria-hidden="true"></canvas>
      <div class="wrap">
        <div class="head-block alt-section-head">
          <span class="marker">${copy.models.eyebrow}</span>
          <h2 id="security-models-h">${copy.models.heading}</h2>
          <p class="lede alt-control-intro-support">${copy.models.body}</p>
        </div>
        <div class="ctrl-panel">
          <div class="ctrl-grid">${modelsCards}</div>
        </div>
      </div>
    </section>

    <section class="alt-section alt-section--tint" id="hosting" aria-labelledby="security-hosting-h">
      <div class="wrap">
        <div class="alt-section-head">
          <h2 id="security-hosting-h">${copy.hosting.heading}</h2>
          <p class="lede">${copy.hosting.intro}</p>
        </div>
        <div class="alt-security-hosting-grid">${hostingColumns(copy.hosting.options)}</div>
      </div>
    </section>

    <section class="alt-section alt-section--paper" id="good-to-know">
      <div class="wrap">
        <p class="alt-security-fine-print">${copy.finePrint}</p>
      </div>
    </section>

    <section class="alt-section alt-section--tint alt-security-cta">
      <div class="wrap alt-security-cta__inner">
        <div>
          <h2>${copy.cta.heading}</h2>
          <p class="lede">${copy.cta.body}</p>
        </div>
        <div class="alt-security-cta__actions">
          <a class="btn btn-ghost btn-lg" data-route="it-partner" href="${routeHref('it-partner')}">${copy.cta.itLink}</a>
          <a class="btn btn-primary btn-lg" data-route="contact" href="${routeHref('contact')}">${copy.cta.demo}</a>
        </div>
      </div>
    </section>`;
}

function boot() {
  if (ensureBareSlugLocaleRedirect()) return;
  document.body.setAttribute('data-alt-chrome', '');
  const locale = contentLocale();
  const copy = getSecurityCopy(locale);
  document.title = copy.metaTitle;
  document.documentElement.lang = locale;

  renderAltHomeHeader(copy, locale, { mode: 'site', active: 'security' });
  renderAltHomeFooter({ ...copy, footerTrademark: copy.footerTrademark }, locale, {
    mode: 'site',
    omitFooterTrademark: false,
  });

  const main = document.getElementById('security-main');
  if (main) main.innerHTML = renderMain(copy);

  initControlParticles();
}

boot();
