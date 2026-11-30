import { getHowItHelpsCopy } from './copy-how-it-helps.js';
import { renderAltHomeHeader, renderAltHomeFooter } from './alt-homepage-chrome.js';
import { assetHref } from './path-locale.js';
import { resolveRouteFromLocation } from './site-routes.js';
import { ensureBareSlugLocaleRedirect } from './bare-slug-locale.js';
import { contentLocale } from './content-locale.js';
import { SKILLS_IMAGE_MANIFEST as manifest } from './skills-image-manifest.js';

const WEBSITE_ASSETS = 'assets/zuraio-website-assets';

function viewingLocale() {
  return contentLocale();
}

function routeHref(key) {
  return resolveRouteFromLocation(key, viewingLocale(), location.pathname);
}

function skillImage(block, locale) {
  const sector = block.skillSector ?? 'architecture';
  const sizes = manifest.sectors?.[sector]?.[locale] ?? manifest.sectors?.[sector]?.en;
  if (!sizes?.desktop) return null;
  const base = `zuraio/assets/skills/zuraio-skill-${sector}-${locale}`;
  return {
    src: assetHref(`${base}.webp`),
    width: sizes.desktop.width,
    height: sizes.desktop.height,
    alt: block.title,
  };
}

function blockImage(copy, block) {
  if (block.skillSector) {
    return skillImage(block, copyLocale());
  }
  const inUse = copy.inUse?.[block.id];
  if (!inUse?.file) return null;
  return {
    src: assetHref(`${WEBSITE_ASSETS}/${inUse.file}`),
    width: inUse.width,
    height: inUse.height,
    alt: inUse.alt,
  };
}

// copyLocale for images
function copyLocale() {
  return contentLocale();
}

function featureMedia(img) {
  if (!img) return '';
  return `<figure class="alt-help-feature__figure">
    <img
      class="alt-help-feature__image"
      src="${img.src}"
      width="${img.width}"
      height="${img.height}"
      alt="${img.alt.replace(/"/g, '&quot;')}"
      loading="lazy"
      decoding="async"
    />
  </figure>`;
}

function featureBlockHtml(block, copy, reverse = false) {
  const img = blockImage(copy, block);
  const mod = reverse ? ' alt-help-feature--reverse' : '';
  const noMedia = img ? '' : ' alt-help-feature--text-only';
  const sectionId = block.id === 'get-work-done' ? 'skills' : block.id;
  return `<section class="alt-section alt-section--${reverse ? 'tint' : 'paper'} alt-help-feature${mod}${noMedia}" id="${sectionId}">
    <div class="wrap alt-help-feature__grid">
      <div class="alt-help-feature__copy">
        <h2>${block.title}</h2>
        <p class="lede">${block.body}</p>
      </div>
      ${featureMedia(img)}
    </div>
  </section>`;
}

function yourBrandHtml(brand) {
  const src = assetHref(`${WEBSITE_ASSETS}/${brand.imageFile}`);
  return `<section class="alt-section alt-section--paper alt-help-feature alt-help-feature--reverse" id="${brand.id}">
    <div class="wrap alt-help-feature__grid">
      <div class="alt-help-feature__copy">
        <h2>${brand.title}</h2>
        <p class="lede">${brand.body}</p>
      </div>
      <figure class="alt-help-feature__figure">
        <img
          class="alt-help-feature__image"
          src="${src}"
          width="${brand.imageWidth}"
          height="${brand.imageHeight}"
          alt="${brand.imageAlt.replace(/"/g, '&quot;')}"
          loading="lazy"
          decoding="async"
        />
      </figure>
    </div>
  </section>`;
}

function renderMain(copy) {
  const blocks = copy.blocks.map((block, i) => featureBlockHtml(block, copy, i % 2 === 1)).join('');
  return `
    <section class="alt-section alt-section--tint alt-help-hero">
      <div class="wrap">
        <span class="marker hero-eyebrow">${copy.hero.eyebrow}</span>
        <h1>${copy.hero.heading}</h1>
        <p class="lede alt-help-hero__sub">${copy.hero.sub}</p>
        <div class="alt-help-hero__actions">
          <a class="btn btn-primary btn-lg alt-home-cta" data-route="contact" href="${routeHref('contact')}">${copy.hero.cta}</a>
        </div>
      </div>
    </section>

    ${blocks}
    ${yourBrandHtml(copy.yourBrand)}

    <section class="alt-section alt-section--tint alt-help-cta">
      <div class="wrap alt-help-cta__inner">
        <div>
          <h2>${copy.cta.heading}</h2>
          <p class="lede">${copy.cta.body}</p>
        </div>
        <a class="btn btn-primary btn-lg alt-home-cta" data-route="contact" href="${routeHref('contact')}">${copy.cta.demo}</a>
      </div>
    </section>`;
}

function boot() {
  if (ensureBareSlugLocaleRedirect()) return;
  document.body.setAttribute('data-alt-chrome', '');
  const locale = contentLocale();
  const copy = getHowItHelpsCopy(locale);
  document.title = copy.metaTitle;
  document.documentElement.lang = locale;

  renderAltHomeHeader(copy, locale, { mode: 'site', active: 'how' });
  renderAltHomeFooter({ footerTrademark: copy.footerTrademark }, locale, { mode: 'site' });

  const main = document.getElementById('how-it-helps-main');
  if (main) main.innerHTML = renderMain(copy);
}

boot();