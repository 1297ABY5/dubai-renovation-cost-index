/* Dubai Renovation Cost Index embed.
   CC BY 4.0. The credit link must stay visible.
   <script src="https://1297aby5.github.io/dubai-renovation-cost-index/embed.js" data-community="Palm Jumeirah"></script>
*/
(function () {
  var s = document.currentScript;
  if (!s) return;
  var want = (s.getAttribute("data-community") || "Palm Jumeirah").toLowerCase();
  var box = document.createElement("div");
  box.style.cssText = "font:15px/1.45 system-ui,sans-serif;border:1px solid #d9d0c3;padding:12px 14px;max-width:420px;color:#1c1915";
  box.textContent = "Loading the Dubai Renovation Cost Index…";
  s.parentNode.insertBefore(box, s.nextSibling);
  fetch("https://1297aby5.github.io/dubai-renovation-cost-index/cost-index-2026.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var row = (data.communities || []).filter(function (c) {
        return String(c.community).toLowerCase() === want;
      })[0];
      if (!row) { box.textContent = "That community is not in the December 2026 index."; return; }
      var mid = row.mid_aed_sqft;
      box.innerHTML = "<strong>" + row.community + "</strong><br>Mid-range villa renovation: AED " +
        mid[0] + "–" + mid[1] + " per sqft.<br><span style=\"font-size:13px\">Source: <a href=\"https://www.firstunicorninteriors.com/cost/dubai-renovation-cost-index/\">First Unicorn Interiors, Dubai Renovation Cost Index 2026</a></span>";
    })
    .catch(function () { box.textContent = "The cost index could not be loaded."; });
})();
