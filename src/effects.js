// Extras on top of a page that works without them: a custom cursor and a hidden concert mode.
const root = document.documentElement
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

const create = (tag, className) => {
  const element = document.createElement(tag)
  element.className = className
  element.setAttribute('aria-hidden', 'true')
  document.body.append(element)
  return element
}

// Cursor: a dot on the pointer and a ring that catches up with it. Mouse only.
if (matchMedia('(pointer: fine)').matches && !reducedMotion.matches) {
  const dot = create('div', 'cursor-dot')
  const ring = create('div', 'cursor-ring')
  const target = { x: 0, y: 0 }
  const trail = { x: 0, y: 0 }
  let frame = 0

  const place = (element, { x, y }) => {
    element.style.translate = `${x}px ${y}px`
  }

  const follow = () => {
    trail.x += (target.x - trail.x) * 0.18
    trail.y += (target.y - trail.y) * 0.18
    place(ring, trail)
    const settled = Math.hypot(target.x - trail.x, target.y - trail.y) < 0.1
    frame = settled ? 0 : requestAnimationFrame(follow)
  }

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return
    target.x = event.clientX
    target.y = event.clientY
    // The system cursor is hidden only once ours has a position.
    if (!root.classList.contains('has-cursor')) {
      Object.assign(trail, target)
      root.classList.add('has-cursor')
    }
    place(dot, target)
    ring.classList.toggle('over-link', Boolean(event.target.closest?.('a')))
    frame ||= requestAnimationFrame(follow)
  })
  root.addEventListener('pointerleave', () => root.classList.remove('has-cursor'))
  addEventListener('pointerdown', () => ring.classList.add('pressed'))
  addEventListener('pointerup', () => ring.classList.remove('pressed'))
}

// Concert mode: a crowd of light sticks. Type "encore", or click the name five times.
let show = null

function startShow() {
  const canvas = create('canvas', 'crowd')
  const hint = create('p', 'hint')
  hint.textContent = 'encore! press esc or tap the name five times to leave'
  root.classList.add('encore')

  const context = canvas.getContext('2d')
  const pointer = { x: -999, y: -999 }
  let frame = 0

  const resize = () => {
    canvas.width = innerWidth * devicePixelRatio
    canvas.height = innerHeight * devicePixelRatio
    context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    if (reducedMotion.matches) draw(0)
  }

  function draw(time) {
    context.clearRect(0, 0, innerWidth, innerHeight)
    const top = innerHeight * 0.55
    for (let row = 0, y = top; y < innerHeight + 20; row++, y += 22) {
      const depth = (y - top) / (innerHeight - top)
      for (let x = (row % 2) * 12; x < innerWidth + 12; x += 24) {
        const wave = Math.sin(x / 90 - time / 400 + row / 3)
        const near = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 120)
        const hue = (x / 6 + time / 30) % 360
        context.fillStyle = `hsl(${hue} 90% ${60 + near * 30}% / ${0.15 + depth * 0.55 + near * 0.3})`
        context.beginPath()
        context.arc(x, y - wave * 7, 1.5 + depth * 2 + near * 3, 0, Math.PI * 2)
        context.fill()
      }
    }
    if (!reducedMotion.matches) frame = requestAnimationFrame(draw)
  }

  const track = (event) => {
    pointer.x = event.clientX
    pointer.y = event.clientY
  }

  addEventListener('resize', resize)
  addEventListener('pointermove', track)
  resize()
  if (!reducedMotion.matches) frame = requestAnimationFrame(draw)

  return () => {
    cancelAnimationFrame(frame)
    removeEventListener('resize', resize)
    removeEventListener('pointermove', track)
    canvas.remove()
    hint.remove()
    root.classList.remove('encore')
  }
}

function toggleShow() {
  if (show) {
    show()
    show = null
  } else {
    show = startShow()
  }
}

let typed = ''
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && show) return toggleShow()
  if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
  typed = (typed + event.key.toLowerCase()).slice(-6)
  if (typed === 'encore') {
    typed = ''
    toggleShow()
  }
})

let clicks = 0
let reset = 0
document.querySelector('[data-name]')?.addEventListener('click', () => {
  clearTimeout(reset)
  reset = setTimeout(() => (clicks = 0), 600)
  if (++clicks === 5) {
    clicks = 0
    toggleShow()
  }
})

console.log('%cninggiangboy', 'font: 500 20px monospace', '\nLooking for the backstage? Type "encore" on the page.')
