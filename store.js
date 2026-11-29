(function () {
  var money = function (n) { return "$" + Number(n).toFixed(2); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var grid = document.getElementById("jj-products");
  if (grid) {
    grid.innerHTML = (window.JJ_PRODUCTS || []).map(function (p) {
      var off = p.comparePrice && p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0;
      var stars = p.rating ? '<div class="jj-rev"><span class="jj-stars" style="--r:' + (p.rating / 5 * 100) + '%"></span>' + (p.reviews ? "<u>" + esc(p.reviews) + " Reviews</u>" : "") + "</div>" : "";
      return '<a class="jj-card" href="' + esc(p.url || "#") + '"><div class="jj-img' + (p.image ? "" : " jj-ph") + '">' +
        (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '">' : "") +
        (off ? '<span class="jj-off">-' + off + "%</span>" : "") + '</div><div class="jj-info"><h3>' + esc(p.name) + "</h3>" + stars +
        '<div class="jj-row"><span class="jj-price">' + money(p.price) + (off ? "<s>" + money(p.comparePrice) + "</s>" : "") +
        '</span><span class="jj-bag"><i class="iconfont icon-gouwudai"></i></span></div></div></a>';
    }).join("");
  }
  var d = document.getElementById("jj-drawer"), sc = document.getElementById("jj-scrim");
  var set = function (o) { d.classList.toggle("open", o); sc.classList.toggle("open", o); };
  var burger = document.querySelector(".contact-side-nav");
  if (burger) burger.addEventListener("click", function () { set(true); });
  sc.addEventListener("click", function () { set(false); });
  d.querySelector(".jj-close").addEventListener("click", function () { set(false); });
})();
