const guardedEventTypes = [
  'click',
  'dblclick',
  'contextmenu',
  'mousedown',
  'mouseup',
  'mousemove',
  'pointerdown',
  'pointerup',
  'pointermove',
  'keydown',
  'keyup',
  'keypress',
  'input',
  'beforeinput',
  'change',
  'focusin',
  'focusout',
  'compositionstart',
  'compositionupdate',
  'compositionend',
  'touchstart',
  'touchend',
]

const normalizeModifierState = (event: Event) => {
  const modifierEvent = event as Event & { getModifierState?: unknown }
  if (
    modifierEvent.getModifierState &&
    typeof modifierEvent.getModifierState !== 'function'
  ) {
    try {
      Object.defineProperty(modifierEvent, 'getModifierState', {
        configurable: true,
        value: () => false,
      })
    } catch {
      // Ignore read-only native properties and keep the malformed event away from React.
    }

    if (typeof modifierEvent.getModifierState !== 'function') {
      event.stopImmediatePropagation()
    }
  }
}

const guardedWindow = window as typeof window & {
  __clinoraEventGuardInstalled?: boolean
}

if (!guardedWindow.__clinoraEventGuardInstalled) {
  guardedWindow.__clinoraEventGuardInstalled = true

  // Preview interactions can be dispatched directly before reaching the capture phase.
  // Normalize those events before any registered listener (including React) receives them.
  const nativeDispatchEvent = EventTarget.prototype.dispatchEvent
  EventTarget.prototype.dispatchEvent = function dispatchEvent(event: Event) {
    normalizeModifierState(event)
    return nativeDispatchEvent.call(this, event)
  }

  for (const type of guardedEventTypes) {
    window.addEventListener(type, normalizeModifierState, true)
  }
}
