
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastT;
function toast(msg){ let t = $('#toast'); if(!t){ t = document.createElement('div'); t.id='toast'; t.className='toast'; t.setAttribute('role','status'); document.body.appendChild(t);} t.textContent = msg; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>{t.hidden=true;}, 3500); }
function initTabs(){
  const tabs = $$('[role=tab]');
  function show(tab, focus){
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
    if (focus) tab.focus();
    if (history.replaceState) history.replaceState(null, '', '#' + tab.getAttribute('aria-controls'));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); show(tabs[j], true); }
    });
  });
  const h = location.hash.slice(1);
  const start = tabs.find(t => t.getAttribute('aria-controls') === h) || tabs[0];
  if (start) show(start);
}
document.addEventListener('DOMContentLoaded', initTabs);


const L = ['Rare','Unlikely','Possible','Likely'];
const reports = [
  {id:'INC-031', t:'Near miss', loc:'Loading dock', risk:'Medium', st:'Open'},
  {id:'INC-030', t:'Injury', loc:'Workshop', risk:'High', st:'Investigating'},
  {id:'INC-029', t:'Unsafe condition', loc:'Stairwell B', risk:'Low', st:'Closed'},
  {id:'INC-028', t:'Property damage', loc:'Yard', risk:'Medium', st:'Closed'},
];
let risk = null;
const level = s => s <= 2 ? ['Low','r-low'] : s <= 4 ? ['Medium','r-med'] : s <= 8 ? ['High','r-high'] : ['Extreme','r-ext'];
function renderMx(){
  let h = '';
  for (let l = 4; l >= 1; l--) { h += '<tr><th scope="row">' + L[l-1] + '</th>'; for (let s = 1; s <= 4; s++) { const sc = l*s; const [nm, cls] = level(sc); const on = risk && risk.l===l && risk.s===s; h += '<td><button type="button" class="' + cls + '" data-l="' + l + '" data-s="' + s + '" aria-pressed="' + !!on + '" aria-label="' + L[l-1] + ', severity ' + s + ', ' + nm + ' risk">' + sc + '</button></td>'; } h += '</tr>'; }
  $('#mx').innerHTML = h;
}
function renderReports(){
  const cls = r => r==='Low'?'b-ok':r==='Medium'?'b-warn':'b-bad';
  $('#incRows').innerHTML = reports.map(r => '<tr><td>' + r.id + '</td><td>' + esc(r.t) + '</td><td>' + esc(r.loc) + '</td><td><span class="badge ' + cls(r.risk) + '">' + r.risk + '</span></td><td>' + r.st + '</td></tr>').join('');
}
const CATS = [
  [/slip|trip|wet|floor|fell|fall/i, 'Slips, trips and falls', 'Floor condition or housekeeping'],
  [/chemical|spill|leak|fumes/i, 'Chemical or environmental', 'Containment or storage'],
  [/machine|guard|blade|press/i, 'Machinery', 'Guarding or lock-out'],
  [/lift|lifting|back|strain|carry/i, 'Manual handling', 'Lifting technique or load weight'],
  [/forklift|vehicle|truck|revers/i, 'Vehicles and mobile equipment', 'Traffic separation'],
  [/electric|shock|cable|wire/i, 'Electrical', 'Damaged equipment or isolation'],
  [/ladder|height|scaffold|roof/i, 'Work at height', 'Access equipment'],
];
document.addEventListener('DOMContentLoaded', () => {
  renderMx(); renderReports();
  $('#mx').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if(!b) return; risk = {l:+b.dataset.l, s:+b.dataset.s}; renderMx(); $('#mx [data-l="' + risk.l + '"][data-s="' + risk.s + '"]').focus(); const [nm] = level(risk.l*risk.s); $('#riskOut').innerHTML = 'Selected: <strong>' + nm + '</strong> risk (score ' + (risk.l*risk.s) + ').'; });
  $('#aiCat').addEventListener('click', () => {
    const t = $('#iDesc').value + ' ' + $('#iType').value;
    const m = CATS.find(([re]) => re.test(t));
    $('#catOut').innerHTML = m ? '<span class="ai-tag">✦ AI suggestion</span> Category: <strong>' + m[1] + '</strong>. Likely cause: ' + m[2] + '. <button type="button" class="small" id="useCat">Use this category</button>' : '<span class="ai-tag">✦ AI suggestion</span> No clear category found; please choose the type manually.';
    if (m) $('#useCat').addEventListener('click', () => { const map = {'Slips, trips and falls':'Injury','Chemical or environmental':'Environmental spill'}; toast('Suggestion noted: ' + m[1]); });
  });
  $('#incForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!$('#iLoc').value.trim() || !$('#iDesc').value.trim()) { $('#incMsg').textContent = 'Please fill in the location and description.'; (!$('#iLoc').value.trim() ? $('#iLoc') : $('#iDesc')).focus(); return; }
    const id = 'INC-0' + (32 + reports.filter(r => r.mine).length);
    const [nm] = risk ? level(risk.l*risk.s) : ['Not rated'];
    reports.unshift({id, t:$('#iType').value, loc:$('#iLoc').value.trim(), risk:nm, st:'Open', mine:true});
    renderReports(); $('#incMsg').textContent = 'Report ' + id + ' submitted (example data).'; toast('Report ' + id + ' submitted');
  });
});
