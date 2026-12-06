function bubbleFor(message) {
  const row = document.createElement('div');
  row.className = `message-row ${message.side}`;
  const bubble = document.createElement('div');
  bubble.className = `bubble ${message.side}`;
  bubble.textContent = message.text;
  row.appendChild(bubble);
  return row;
}

function stampFor(event) {
  const stamp = document.createElement('div');
  stamp.className = 'date-stamp inline-stamp';
  stamp.textContent = event.text;
  return stamp;
}

function drawThread() {
  document.querySelector('[data-time]').textContent = SCREENSHOT_THREAD.time;
  document.querySelector('[data-contact]').textContent = SCREENSHOT_THREAD.display;
  document.querySelector('[data-initials]').textContent = SCREENSHOT_THREAD.initials;

  const draft = document.querySelector('[data-draft]');
  draft.textContent = SCREENSHOT_THREAD.draft || 'iMessage';
  draft.classList.toggle('is-draft', SCREENSHOT_THREAD.draft.length > 0);
  document.querySelector('[data-send]').classList.toggle('ready', SCREENSHOT_THREAD.draft.length > 0);

  const topStamp = document.querySelector('[data-stamp]');
  const events = [...SCREENSHOT_THREAD.events];
  const first = events[0];
  if (first?.type === 'stamp') {
    topStamp.textContent = first.text;
    events.shift();
  } else {
    topStamp.remove();
  }

  const target = document.querySelector('[data-thread]');
  for (const event of events) {
    target.appendChild(event.type === 'stamp' ? stampFor(event) : bubbleFor(event));
  }
}

drawThread();
