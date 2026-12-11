(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const checks = [
    'Seller identity and authority to sell', 'Original title documents and ownership history',
    'Independent search for mortgages, charges and disputes', 'Land records and mutation, where applicable',
    'Land use, layout and building approvals, where applicable', 'Property boundaries and physical possession',
    'Outstanding taxes, dues and required permissions', 'Transfer documents reviewed by an independent property lawyer'
  ];
  const flags = ['Seller demands payment before independent checks', 'Seller refuses original documents or independent verification', 'Names, boundaries or document details do not match', 'Unusually low price or pressure to decide immediately', 'Payment requested to an unrelated person or without a receipt'];
  function el(tag, text, parent, cls) {
    const node = document.createElement(tag); node.textContent = text; if (cls) node.className = cls; parent.append(node); return node;
  }
  function build(items, container, prefix, options) {
    return items.map((text, i) => {
      const row = el('div', '', $(container), 'check-row');
      const label = el('label', text, row, 'form-label'); label.htmlFor = prefix+i;
      const select = el('select', '', row, 'form-select'); select.id = prefix+i;
      options.forEach(([value, label]) => { const option = el('option', label, select); option.value = value; });
      return select;
    });
  }
  const doc = build(checks, 'checklistContainer', 'doc-', [['unknown','Not checked'],['verified','Verified'],['concern','Concern'],['na','Not applicable - confirm with lawyer']]);
  const red = build(flags, 'redFlagsContainer', 'flag-', [['unknown','Not checked'],['no','No'],['yes','Yes']]);
  el('p','Consult the official state land records, registration and planning authorities for the selected property. Ask an independent lawyer which records and permissions apply.', $('stateLinks'));
  const hide = () => { $('reportSection').classList.add('d-none'); $('reportButtons').classList.add('d-none'); };
  $('propertyForm').addEventListener('input', hide);
  $('propertyForm').addEventListener('submit', event => {
    event.preventDefault();
    const concerns = doc.filter(x => x.value === 'concern').length + red.filter(x => x.value === 'yes').length;
    const unresolved = doc.filter(x => ['unknown','na'].includes(x.value)).length + red.filter(x => x.value === 'unknown').length;
    const mode = $('ownershipMode').value;
    const level = concerns || mode === 'gpa-only' ? 'High concern' : unresolved || mode === 'unknown' ? 'Further checks required' : 'Fewer reported warning signs';
    const overview = $('reportOverview'); overview.replaceChildren();
    el('h3',level,overview,'risk-label');
    el('p',`${$('state').value} | ${$('propertyType').value} | ${$('ownershipMode').selectedOptions[0].textContent.trim()}`,overview);
    el('p',`Property reference: ${$('propertyLabel').value.trim() || 'Not provided'}`,overview);
    el('p',`${concerns} reported concerns; ${unresolved} unchecked or applicability-unconfirmed items. This is not a fraud probability or safety rating.`,overview);
    const findings = $('reportFindings'); findings.replaceChildren();
    const list = el('ul','',findings);
    [...doc,...red].forEach((x,i) => el('li',`${[...checks,...flags][i]}: ${x.selectedOptions[0].textContent}`,list));
    const actions = $('reportActions'); actions.replaceChildren(); const a = el('ul','',actions);
    if(mode === 'gpa-only') el('li','Ask an independent lawyer to assess the proposed GPA/agreement and lawful transfer route before paying.',a);
    el('li','Resolve all concerns and unchecked items with original records and relevant authorities before making a payment.',a);
    el('li','Obtain independent legal due diligence regardless of this result. Do not treat this report as proof of ownership or absence of fraud.',a);
    $('reportNotes').textContent = $('notes').value.trim() || 'None';
    $('reportSection').classList.remove('d-none'); $('reportButtons').classList.remove('d-none'); $('reportSection').scrollIntoView({block:'start'});
  });
  $('printBtn').addEventListener('click', () => window.print());
  $('resetBtn').addEventListener('click', () => { $('propertyForm').reset(); hide(); $('propertyForm').scrollIntoView({block:'start'}); });
})();
