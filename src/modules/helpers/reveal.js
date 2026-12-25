// Fade and lift the elements the first time they are scrolled into view.
// They are only hidden from here, so the page stays readable without JavaScript.
// Returns the cleanup function
export const revealOnScroll = (selector) => {
    if(!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        return () => {}
    }

    // What is already on screen, or above it, stays as it is
    const targets = [...document.querySelectorAll(selector)].filter(el => el.getBoundingClientRect().top > window.innerHeight)

    const reset = (el) => {
        el.classList.remove('reveal', 'is-shown')
        el.style.removeProperty('--revealDelay')
    }

    const observer = new IntersectionObserver((entries) => {
        entries.filter(entry => entry.isIntersecting).forEach(({ target }, idx) => {
            observer.unobserve(target)
            // Elements that arrive together follow each other
            target.style.setProperty('--revealDelay', `${Math.min(idx, 5) * 90}ms`)
            target.classList.add('is-shown')
            // Give the element its own hover transition back
            target.addEventListener('transitionend', function done(e) {
                if(e.target === target && e.propertyName === 'opacity'){
                    target.removeEventListener('transitionend', done)
                    reset(target)
                }
            })
        })
    }, { threshold: 0.15 })

    targets.forEach(el => {
        el.classList.add('reveal')
        observer.observe(el)
    })

    return () => {
        observer.disconnect()
        targets.forEach(reset)
    }
}
