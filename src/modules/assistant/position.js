export const button_size = 64

const margin = 8
const gap = 14
const max_width = 340
const min_height = 220
const min_width = 240
const good_height = 340

const clamp = (val, min, max) => Math.max(min, Math.min(val, max))

export const clampPosition = ({ x, y }, { width, height }) => ({
    x: clamp(x, margin, Math.max(margin, width - button_size - margin)),
    y: clamp(y, margin, Math.max(margin, height - button_size - margin))
})

export const getDefaultPosition = ({ width, height }, bottom = 20, is_left = false) => clampPosition({ x: is_left ? 20 : width - button_size - 20, y: height - button_size - bottom }, { width, height })

// Opens above or below the button, on the side with more room. On a low screen, like a phone held sideways, it opens beside the button.
// The bubble is anchored on the edge next to the button, so a short text still sits close to it
export const placeBubble = ({ x, y }, { width, height }) => {
    const space = {
        top: y - gap - margin,
        bottom: height - y - button_size - gap - margin,
        left: x - gap - margin,
        right: width - x - button_size - gap - margin
    }
    const vertical = space.top >= space.bottom ? 'top' : 'bottom'
    const lateral = space.left >= space.right ? 'left' : 'right'

    if(space[vertical] < min_height && space[lateral] >= min_width){
        const box_width = Math.min(max_width, space[lateral])
        const is_low = y + button_size / 2 > height / 2
        const button_edge = is_low ? height - y - button_size : y
        // Starts next to the button, or closer to the edge of the window if a long text needs the room
        const edge = clamp(button_edge, margin, Math.max(margin, height - good_height - margin))

        return {
            side: lateral,
            tail: button_edge - edge + button_size / 2,
            style: {
                left: lateral === 'left' ? x - gap - box_width : x + button_size + gap,
                [is_low ? 'bottom' : 'top']: edge,
                width: box_width,
                maxHeight: height - edge - margin
            }
        }
    }

    const box_width = Math.min(max_width, width - margin * 2)
    const left = clamp(x + button_size / 2 - box_width / 2, margin, width - box_width - margin)

    return {
        side: vertical,
        tail: clamp(x + button_size / 2 - left, 26, box_width - 26),
        style: {
            left: left,
            [vertical === 'top' ? 'bottom' : 'top']: vertical === 'top' ? height - y + gap : y + button_size + gap,
            width: box_width,
            maxHeight: space[vertical]
        }
    }
}
