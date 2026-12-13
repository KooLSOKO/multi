import {getPrice, plans} from './pricing.mjs';

const verbs = ['design', 'think', 'ship'];
const workflows = {
  strategy: ['Draft a strategy outline for Ridge Coffee.', 'Reading brief…', 'Checking the approved direction…', 'Drafting strategy…', 'Ready for studio review.'],
  feedback: ['Summarise what the client asked for in round two.', 'Opening the review…', 'Reading client comments…', 'Grouping requested changes…', 'Recap ready for the team.'],
  handover: ['Check that the Ridge Coffee handover is ready.', 'Opening the Brand Hub…', 'Checking approved files…', 'Comparing the delivery checklist…', 'Handover checklist ready.'],
};

export function createEditorial(root) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const word = root.querySelector('[data-verb]');
  const motionButton = root.querySelector('[data-ed-motion]');
  const finance = root.querySelector('[data-ed-finance]');
  const agent = root.querySelector('[data-ed-agent]');
  const steps = agent.querySelector('[data-ed-agent-steps]');
  const prompt = agent.querySelector('[data-ed-agent-prompt]');
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  let mounted = false;
  let paused = false;
  let verbIndex = 0;
  let wordTimer;
  let wordAnimation;
  let stepTimer;
  let observer;
  let financeSeen = false;
  let agentSeen = false;
  let currentWorkflow = 'strategy';

  const canMove = () => !paused && !motion.matches;

  function cycleVerb() {
    wordAnimation = word.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-70%)',opacity:0}], {duration:180,easing:'ease-in',fill:'forwards'});
    wordAnimation.onfinish = () => {
      wordAnimation.cancel();
      verbIndex = (verbIndex + 1) % verbs.length;
      word.textContent = verbs[verbIndex];
      wordAnimation = word.animate([{transform:'translateY(70%)',opacity:0},{transform:'translateY(0)',opacity:1}], {duration:300,easing:'cubic-bezier(.2,.7,.2,1)'});
    };
  }

  function runWorkflow() {
    clearTimeout(stepTimer);
    const [message, ...items] = workflows[currentWorkflow];
    prompt.textContent = message;
    const nodes = items.map(text => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    });
    steps.replaceChildren(...nodes);
    if (!canMove()) return;
    nodes.forEach(item => {item.dataset.stepState = 'pending';});
    function reveal(index) {
      if (index > 0) nodes[index - 1].dataset.stepState = 'done';
      if (index === nodes.length) return;
      nodes[index].dataset.stepState = 'running';
      stepTimer = setTimeout(() => reveal(index + 1), index === 0 ? 550 : 630);
    }
    reveal(0);
  }

  function rollFinance() {
    financeSeen = true;
    if (!canMove()) return;
    finance.querySelectorAll('[data-ed-number]').forEach(total => {
      const label = total.textContent.trim();
      const visual = document.createElement('span');
      visual.setAttribute('aria-hidden', 'true');
      const accessible = document.createElement('span');
      accessible.className = 'ed-sr';
      accessible.textContent = label;
      Array.from(label, (character, index) => {
        if (!/\d/.test(character)) {
          visual.append(character);
          return;
        }
        const window = document.createElement('span');
        window.className = 'ed-digit';
        const reel = document.createElement('span');
        reel.className = 'ed-digit-reel';
        reel.style.setProperty('--digit', character);
        reel.style.setProperty('--delay', index * 45 + 'ms');
        for (let digit = 0; digit <= Number(character); digit++) {
          const cell = document.createElement('span');
          cell.textContent = digit;
          reel.append(cell);
        }
        window.append(reel);
        visual.append(window);
      });
      total.replaceChildren(accessible, visual);
    });
  }

  function syncMotion() {
    clearInterval(wordTimer);
    wordAnimation?.cancel();
    root.dataset.edPaused = String(!canMove());
    motionButton.hidden = motion.matches;
    motionButton.textContent = canMove() ? 'Pause motion' : 'Resume motion';
    if (mounted && canMove()) wordTimer = setInterval(cycleVerb, 2750);
    if (!canMove() && agentSeen) runWorkflow();
  }

  function selectTab(tab, focus = false) {
    tabs.forEach(button => {
      const active = button === tab;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    });
    if (focus) tab.focus();
  }

  function setBilling(period) {
    const control = root.querySelector('[data-ed-billing]');
    if (control.dataset.period === period) return;
    control.dataset.period = period;
    control.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.edCycle === period));
    });
    root.querySelectorAll('[data-ed-price]').forEach(price => {
      const {formatted, period: unit, estimate} = getPrice(plans[Number(price.dataset.edPrice)], period);
      const amount = price.querySelector('[data-ed-price-amount]');
      amount.textContent = formatted;
      price.querySelector('[data-ed-price-period]').textContent = unit;
      price.querySelector('[data-ed-price-estimate]').textContent = estimate;
      if (canMove()) amount.animate([{opacity:.35,transform:'translateY(.18em)'},{opacity:1,transform:'translateY(0)'}], {duration:280,easing:'ease-out'});
    });
  }

  let copyTimer;
  let copySequence = 0;
  async function copySwatch(button) {
    const sequence = ++copySequence;
    const color = button.dataset.edCopy;
    const status = root.querySelector('.ed-copy-status');
    clearTimeout(copyTimer);
    root.querySelectorAll('[data-ed-copy]').forEach(swatch => {swatch.querySelector('small').textContent = swatch.dataset.edCopy;});
    try {
      await navigator.clipboard.writeText(color);
      if (sequence !== copySequence) return;
      button.querySelector('small').textContent = 'Copied';
      status.textContent = color + ' copied to clipboard.';
      copyTimer = setTimeout(() => {
        button.querySelector('small').textContent = color;
        status.textContent = '';
      }, 1800);
    } catch {
      if (sequence === copySequence) status.textContent = 'Clipboard unavailable. The colour code is ' + color + '.';
    }
  }

  const banner = root.querySelector('[data-ed-banner]');
  try { banner.hidden = sessionStorage.getItem('multi-preview-dismissed') === 'yes'; } catch { /* Dismissal can still last for this page. */ }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {edCopy, edCycle, edAgentMode, edState} = button.dataset;
    if (tabs.includes(button)) selectTab(button);
    if (edCopy) void copySwatch(button);
    if (edCycle) setBilling(edCycle);
    if (edAgentMode) {
      currentWorkflow = edAgentMode;
      agentSeen = true;
      agent.querySelectorAll('[data-ed-agent-mode]').forEach(choice => {
        choice.setAttribute('aria-pressed', String(choice === button));
      });
      runWorkflow();
    }
    if (edState) {
      const selected = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(selected));
      button.textContent = edState.split('|')[Number(selected)];
    }
    if (button === motionButton) {
      paused = !paused;
      syncMotion();
    }
    if (button.hasAttribute('data-ed-dismiss')) {
      banner.hidden = true;
      root.querySelector('.ed-footer nav a').focus({preventScroll:true});
      try { sessionStorage.setItem('multi-preview-dismissed', 'yes'); } catch { /* Keep the current banner hidden. */ }
    }
  });

  root.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const next = {ArrowLeft:(index + tabs.length - 1) % tabs.length, ArrowRight:(index + 1) % tabs.length, Home:0, End:tabs.length - 1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(tabs[next], true);
  });

  return {
    mount() {
      if (mounted) return;
      mounted = true;
      syncMotion();
      motion.addEventListener('change', syncMotion);
      if (!('IntersectionObserver' in window)) return;
      observer = new IntersectionObserver(entries => {
        entries.filter(entry => entry.isIntersecting).forEach(({target}) => {
          observer.unobserve(target);
          if (target === finance) rollFinance();
          if (target === agent && !agentSeen) {
            agentSeen = true;
            runWorkflow();
          }
        });
      }, {threshold:.25});
      if (!financeSeen) observer.observe(finance);
      if (!agentSeen) observer.observe(agent);
    },
    unmount() {
      if (!mounted) return;
      mounted = false;
      observer?.disconnect();
      motion.removeEventListener('change', syncMotion);
      clearInterval(wordTimer);
      wordAnimation?.cancel();
      clearTimeout(stepTimer);
      steps.querySelectorAll('[data-step-state]').forEach(item => {item.dataset.stepState = 'done';});
    },
    openAnchor(anchor) {
      const tab = tabs.find(button => button.getAttribute('aria-controls') === anchor);
      if (tab) selectTab(tab);
    },
  };
}
