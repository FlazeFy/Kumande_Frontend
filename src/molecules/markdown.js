import React from 'react'
import { navigate } from 'gatsby'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons'
import { readLink } from '../modules/chat/mention'

// The page already has a title, so a heading in the text is a small one
const Heading = ({children}) => <h3>{children}</h3>

/**
 * Text of an AI. It is never trusted : HTML in it is shown as text, a picture is not loaded, and only known links work
 *
 * @param {string} props.text - Markdown
 * @param {Array} props.mentions - The records that a mention: link may open, see readLink
 * @param {Function} props.onopen - Called before a page of this app opens
 */
export default function ComponentMarkdown({text, mentions, onopen}) {
    // Without a full reload. A new tab stays a new tab
    const handleOpen = (e, url) => {
        if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        if(onopen) onopen()
        navigate(url)
    }

    const getLink = ({ href, children }) => {
        const link = readLink(href, mentions)
        if(link.kind === 'mention'){
            return (
                <a className='mention-chip' href={link.url} title={[link.page.name, link.sublabel].filter(Boolean).join(', ')} onClick={(e) => handleOpen(e, link.url)}>
                    <FontAwesomeIcon icon={link.page.icon}/><span className='visually-hidden'>{link.page.name} : </span>{link.label}
                </a>
            )
        }
        if(link.kind === 'inside') return <a href={link.url} onClick={(e) => handleOpen(e, link.url)}>{children}</a>
        if(link.kind === 'outside'){
            return <a href={link.url} target='_blank' rel='noopener noreferrer'>{children} <FontAwesomeIcon icon={faArrowUpRightFromSquare} size='xs'/><span className='visually-hidden'> (opens in a new tab)</span></a>
        }
        return <span>{children}</span>
    }

    return (
        <div className='markdown'>
            {/* The links are checked in getLink. Without urlTransform a mention: link is already empty there */}
            <ReactMarkdown remarkPlugins={[remarkGfm]} urlTransform={url => url} components={{
                a: getLink,
                // Loading it would tell another website that the answer was read
                img: ({ alt }) => <span>{alt}</span>,
                table: ({ children }) => <div className='markdown-table' role='region' aria-label='Table' tabIndex='0'><table>{children}</table></div>,
                h1: Heading, h2: Heading, h3: Heading, h4: Heading, h5: Heading, h6: Heading
            }}>{text}</ReactMarkdown>
        </div>
    )
}
