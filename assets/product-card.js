/**
 * <product-card> — interactive product card for the Domaine assessment.
 *
 * Responsibilities (maps to the assessment user stories):
 *  - Click a color swatch  -> swap the card imagery + price/badge to that variant
 *  - Hover the media        -> reveal the selected variant's secondary image
 *  - On-sale variant        -> show the sale badge + markdown (compare-at) pricing
 *
 * Per-variant data is serialized into a <script type="application/json"> block by
 * the Liquid snippet so this element needs zero network calls to switch state.
 */
class ProductCard extends HTMLElement {
  connectedCallback() {
    this.variants = this.#readVariants();
    this.media = this.querySelector('[data-media]');
    this.primaryImg = this.querySelector('[data-primary-image]');
    this.secondaryImg = this.querySelector('[data-secondary-image]');
    this.badge = this.querySelector('[data-sale-badge]');
    this.priceEl = this.querySelector('[data-price]');
    this.compareEl = this.querySelector('[data-compare-price]');
    this.swatches = Array.from(this.querySelectorAll('[data-swatch]'));

    // Prefer the store's selected variant, but fall back to the first swatch when
    // that variant isn't one of the per-colour representatives rendered as swatches.
    const requested = this.getAttribute('data-selected-variant');
    const hasRequested = this.variants.some((v) => String(v.id) === String(requested));
    const initialId = hasRequested ? requested : this.variants[0] && String(this.variants[0].id);

    this.swatches.forEach((btn) => {
      btn.addEventListener('click', () => this.select(btn.dataset.variantId));
      btn.addEventListener('keydown', (e) => {
        // Arrow-key navigation across swatches for keyboard users.
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const i = this.swatches.indexOf(btn);
        const next = this.swatches[(i + dir + this.swatches.length) % this.swatches.length];
        next.focus();
        this.select(next.dataset.variantId);
      });
    });

    if (initialId) this.select(initialId, { silent: true });
  }

  #readVariants() {
    const node = this.querySelector('[data-variants-json]');
    if (!node) return [];
    try {
      return JSON.parse(node.textContent);
    } catch {
      return [];
    }
  }

  select(variantId, { silent = false } = {}) {
    const variant = this.variants.find((v) => String(v.id) === String(variantId));
    if (!variant) return;
    this.selected = variant;

    this.#applyImagery(variant);
    this.#applyPricing(variant);
    this.#applySwatchState(variantId);

    if (!silent) {
      this.dispatchEvent(new CustomEvent('variant:change', { detail: { variant }, bubbles: true }));
    }
  }

  #applyImagery(variant) {
    if (this.primaryImg && variant.image) {
      this.primaryImg.src = variant.image;
      this.primaryImg.srcset = variant.image_srcset || '';
      this.primaryImg.alt = variant.image_alt || '';
    }
    if (this.secondaryImg) {
      // Fall back to the primary image when a variant has no dedicated hover shot.
      this.secondaryImg.src = variant.hover_image || variant.image || '';
      this.secondaryImg.srcset = variant.hover_srcset || '';
    }
  }

  #applyPricing(variant) {
    const onSale = variant.compare_at_price && variant.compare_at_price > variant.price;
    if (this.priceEl) this.priceEl.textContent = variant.price_formatted;
    if (this.compareEl) {
      this.compareEl.textContent = onSale ? variant.compare_at_price_formatted : '';
      this.compareEl.classList.toggle('hidden', !onSale);
    }
    if (this.badge) this.badge.classList.toggle('hidden', !onSale);
  }

  #applySwatchState(variantId) {
    this.swatches.forEach((btn) => {
      const active = String(btn.dataset.variantId) === String(variantId);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
      btn.dataset.active = active ? 'true' : 'false';
    });
  }
}

if (!customElements.get('product-card')) {
  customElements.define('product-card', ProductCard);
}
