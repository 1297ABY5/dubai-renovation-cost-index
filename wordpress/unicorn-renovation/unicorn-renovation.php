<?php
/**
 * Plugin Name: Unicorn Renovation Estimate
 * Description: Indicative Dubai villa renovation range from the published December 2026 cost bands. Not a quotation.
 * Version: 2026.12.0
 * Author: First Unicorn Interiors
 * License: GPL-2.0-or-later
 */

if (!defined('ABSPATH')) {
    exit;
}

function unicorn_renovation_shortcode() {
    $source = 'https://www.firstunicorninteriors.com/cost/dubai-renovation-cost-index/';
    ob_start();
    ?>
    <form class="unicorn-renovation" data-source="<?php echo esc_url($source); ?>">
      <p>
        <label>Community <input name="community" value="Palm Jumeirah" required></label>
        <label>Area, sqft <input name="sqft" type="number" min="1" value="3500" required></label>
        <label>Tier
          <select name="tier">
            <option value="cosmetic">Cosmetic</option>
            <option value="mid" selected>Mid-range</option>
            <option value="luxury">Luxury</option>
          </select>
        </label>
        <button type="submit">Estimate</button>
      </p>
      <p class="unicorn-renovation-result">Indicative only. Excludes 5% VAT. Not a fixed quotation.</p>
    </form>
    <script>
    (function () {
      var form = document.currentScript.previousElementSibling;
      if (!form || !form.classList.contains("unicorn-renovation")) return;
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var out = form.querySelector(".unicorn-renovation-result");
        var data = new FormData(form);
        fetch("https://1297aby5.github.io/dubai-renovation-cost-index/cost-index-2026.json")
          .then(function (r) { return r.json(); })
          .then(function (index) {
            var want = String(data.get("community") || "").toLowerCase();
            var row = (index.communities || []).filter(function (item) {
              return item.community.toLowerCase() === want || item.slug.toLowerCase() === want;
            })[0];
            if (!row) { out.textContent = "That community is not in the December 2026 index."; return; }
            var key = { cosmetic: "cosmetic_aed_sqft", mid: "mid_aed_sqft", luxury: "luxury_aed_sqft" }[data.get("tier")] || "mid_aed_sqft";
            var area = Number(data.get("sqft"));
            var band = row[key];
            out.textContent = row.community + ": AED " + Math.round(band[0] * area).toLocaleString() + "–" + Math.round(band[1] * area).toLocaleString() + " indicative, December 2026, excl. VAT. Source: " + form.getAttribute("data-source");
          })
          .catch(function () { out.textContent = "The cost index could not be loaded."; });
      });
    })();
    </script>
    <?php
    return ob_get_clean();
}
add_shortcode('unicorn_renovation', 'unicorn_renovation_shortcode');
