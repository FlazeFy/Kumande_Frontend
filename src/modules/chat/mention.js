import { faBowlRice, faList } from '@fortawesome/free-solid-svg-icons'

// What an answer can link to, and the page that opens it. A new type needs a real page here, and the same key in the API
export const mention_pages = {
    // The page of a meal uses the slug, so that is the id here
    consume: { name: 'Meal', icon: faBowlRice, getUrl: (id) => `/consume/${encodeURIComponent(id)}` },
    list: { name: 'List', icon: faList, getUrl: (id) => `/list/${encodeURIComponent(id)}` }
}

const decode = (text) => {
    try {
        return decodeURIComponent(text)
    } catch (error) {
        return text
    }
}

/**
 * What a link in an answer may do. The answer is written by an AI, so everything that is not known here stays plain text
 *
 * @param {string} href - The link of the markdown, like /budget, https://..., or mention:consume/soto-ayam
 * @param {Array} mentions - What the API found in the data of the user, { type, id, label, sublabel }
 * @returns {Object} kind (mention, inside, outside, or none), url, and for a mention its label, sublabel, and page
 */
export const readLink = (href, mentions = []) => {
    const none = { kind: 'none' }
    // A browser removes a tab or line break in a link, and reads \ as /
    // eslint-disable-next-line no-control-regex
    if(typeof href !== 'string' || /[\u0000-\u0020\\]/.test(href)) return none

    const found = href.match(/^mention:([a-z_]+)\/(.+)$/)
    if(found){
        const [, type, id] = found
        const page = Object.prototype.hasOwnProperty.call(mention_pages, type) ? mention_pages[type] : null
        const mention = mentions.find(dt => dt.type === type && dt.id === decode(id))
        return page && mention ? { kind: 'mention', url: page.getUrl(mention.id), label: mention.label, sublabel: mention.sublabel, page } : none
    }
    // One slash only, //host is another website
    if(/^\/(?!\/)/.test(href)) return { kind: 'inside', url: href }
    if(/^https?:\/\/[^/]/i.test(href)) return { kind: 'outside', url: href }
    return none
}
