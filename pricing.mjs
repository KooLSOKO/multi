// USD is a dated display estimate. Plan amounts are denominated in ZAR.
const zarPerUsd = 17.4879;
const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',currencyDisplay:'code'});
const rand = new Intl.NumberFormat('en-US');
export const plans = [
  {name:'Free',price:0,description:'For your first client project.',action:'start',label:'Try Free',features:['1 seat and 1 active client','1 GB storage','Project phases and a client room','Reviews and basic handover']},
  {name:'Team',price:399,description:'For studios running several projects.',action:'team',label:'View Team plan',featured:true,features:['3 seats and 10 active clients','25 GB storage','Reusable processes and documents','Studio branding and finance tools']},
  {name:'White Label',price:1199,description:'For a client experience under your own brand.',action:'white',label:'View White Label plan',features:['10 seats and 40 active clients','100 GB storage','Branded client portal and custom domain','Verified sender address and advanced controls']}
];

export function getPrice(plan, cycle) {
  const quarterly = cycle === 'quarterly';
  const amount = plan.price * (quarterly ? 3 : 1);
  const period = quarterly ? 'quarter' : 'month';
  const estimate = plan.price ? '≈ ' + dollars.format(amount / zarPerUsd) + ' / ' + period + ' · VAT included' : 'USD 0.00 · No card needed';
  return {formatted: 'R' + rand.format(amount), period, estimate};
}

export function renderEditorialPricing() {
  return '<div class="ed-billing" data-ed-billing data-period="monthly" role="group" aria-label="Billing frequency"><button type="button" data-ed-cycle="monthly" aria-pressed="true">Monthly</button><button type="button" data-ed-cycle="quarterly" aria-pressed="false">Quarterly</button></div><div class="ed-plan-grid">' +
    plans.map((plan, index) => {
      const {formatted, period, estimate} = getPrice(plan, 'monthly');
      const header = '<div class="ed-plan-heading"><h3>' + plan.name + '</h3>' + (plan.featured ? '<span>Most popular</span>' : '') + '</div><p>' + plan.description + '</p>';
      const price = '<div data-ed-price="' + index + '" aria-live="polite"><p class="ed-price"><strong data-ed-price-amount>' + formatted + '</strong> <small>/ <span data-ed-price-period>' + period + '</span></small></p><p class="ed-estimate" data-ed-price-estimate>' + estimate + '</p></div>';
      const cta = plan.price ? '<a class="ed-button ed-quiet" href="#billing">' + plan.label + '</a>' : '<a class="ed-button ed-primary" href="#start">' + plan.label + '</a>';
      return '<article class="ed-card ed-plan' + (plan.featured ? ' ed-plan-featured' : '') + '">' + header + price + cta + '<ul>' + plan.features.map(feature => '<li>' + feature + '</li>').join('') + '</ul></article>';
    }).join('') +
    '</div><p class="ed-price-note">Proposed prices. Quarterly totals cover three months. <a href="#billing">Compare all plan features</a></p>';
}
