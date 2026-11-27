/* CapacityOn static runtime: renders the page template (sc-for / sc-if / {{holes}}) with plain DOM. */
(function () {
  "use strict";
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    for (var k in patch) { if (Object.prototype.hasOwnProperty.call(patch, k)) { this.state[k] = patch[k]; } }
    if (this.__render) { this.__render(); }
  };
  window.DCLogic = DCLogic;

  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  function lookup(path, scope) {
    if (path === "true") { return true; }
    if (path === "false") { return false; }
    var parts = path.split("."), v = scope[parts[0]];
    for (var i = 1; i < parts.length; i++) { if (v == null) { return undefined; } v = v[parts[i]]; }
    return v;
  }
  function interp(str, scope) {
    return str.replace(HOLE, function (_, p) { var v = lookup(p, scope); return v == null ? "" : String(v); });
  }
  function whole(str) { var m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str); return m ? m[1] : null; }

  function renderNodes(nodes, scope, out) {
    for (var i = 0; i < nodes.length; i++) { renderNode(nodes[i], scope, out); }
  }
  function renderNode(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) { return; }
    var tag = node.localName;
    if (tag === "sc-for") {
      var list = lookup(whole(node.getAttribute("list")) || "", scope) || [];
      var as = node.getAttribute("as") || "item";
      for (var j = 0; j < list.length; j++) {
        var s = Object.create(scope); s[as] = list[j];
        renderNodes(node.childNodes, s, out);
      }
      return;
    }
    if (tag === "sc-if") {
      if (lookup(whole(node.getAttribute("value")) || "", scope)) { renderNodes(node.childNodes, scope, out); }
      return;
    }
    if (node.hasAttribute("data-sc-for")) {
      var items = lookup(whole(node.getAttribute("data-sc-for")) || "", scope) || [];
      var alias = node.getAttribute("data-sc-as") || "item";
      var bare = node.cloneNode(true);
      bare.removeAttribute("data-sc-for"); bare.removeAttribute("data-sc-as");
      for (var q = 0; q < items.length; q++) {
        var s2 = Object.create(scope); s2[alias] = items[q];
        renderNode(bare, s2, out);
      }
      return;
    }
    var el = node.cloneNode(false);
    var attrs = Array.prototype.slice.call(node.attributes);
    for (var a = 0; a < attrs.length; a++) {
      var name = attrs[a].name, val = attrs[a].value;
      if (name.indexOf("hint-") === 0) { el.removeAttribute(name); continue; }
      if (/^on/i.test(name)) {
        el.removeAttribute(name);
        var p = whole(val), fn = p ? lookup(p, scope) : null;
        if (typeof fn === "function") { el.addEventListener(name.slice(2).toLowerCase(), fn); }
        continue;
      }
      if (val.indexOf("{{") !== -1) { el.setAttribute(name, interp(val, scope)); }
    }
    renderNodes(node.childNodes, scope, el);
    out.appendChild(el);
  }

  function snapshot(root) {
    var s = {};
    Array.prototype.forEach.call(root.querySelectorAll("input,select,textarea"), function (el) {
      if (el.type === "checkbox" || el.type === "radio") { s["c|" + el.name + "|" + el.value] = el.checked; }
      else if (el.id) { s["v|" + el.id] = el.value; }
    });
    return s;
  }
  function restore(root, s) {
    Array.prototype.forEach.call(root.querySelectorAll("input,select,textarea"), function (el) {
      if (el.type === "checkbox" || el.type === "radio") {
        var k = "c|" + el.name + "|" + el.value; if (k in s) { el.checked = s[k]; }
      } else if (el.id && ("v|" + el.id) in s) { el.value = s["v|" + el.id]; }
    });
  }

  window.__dcMount = function (Component, props) {
    var tpl = document.getElementById("dc-tpl");
    var root = document.getElementById("app");
    var inst = new Component(props);
    var first = true;
    inst.__render = function () {
      var keep = first ? {} : snapshot(root);
      var ae = document.activeElement, fid = (ae && ae.id && root.contains(ae)) ? ae.id : null, sel = null;
      try { if (fid && ae.selectionStart != null) { sel = [ae.selectionStart, ae.selectionEnd]; } } catch (e) {}
      var vals = inst.renderVals();
      var frag = document.createDocumentFragment();
      renderNodes(tpl.content.childNodes, vals, frag);
      root.innerHTML = "";
      root.appendChild(frag);
      restore(root, keep);
      if (fid) { var nf = document.getElementById(fid); if (nf) { nf.focus({ preventScroll: true }); try { if (sel) { nf.setSelectionRange(sel[0], sel[1]); } } catch (e) {} } }
      first = false;
      if (props.onRender) { props.onRender(inst.state); }
    };
    inst.__render();
    return inst;
  };
})();
