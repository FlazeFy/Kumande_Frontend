import * as React from "react"
import { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faPlus } from "@fortawesome/free-solid-svg-icons"

import { clearChat } from "../../modules/chat/chat"
import ComponentPageLayout from "../../organisms/page_layout"
import GetChat from "./usecases/get_chat"

const ChatPage = () => {
    // Each new chat is a new component, so the old one stops its question
    const [round, setRound] = useState(0)

    const handleNew = () => {
        clearChat()
        setRound(round + 1)
    }

    return (
        <ComponentPageLayout active="chat" title="Chat" caption="Ask about your meals and spending in your own words." action={
            <button type="button" className="btn btn-light" onClick={handleNew}><FontAwesomeIcon icon={faPlus}/> New Chat</button>
        }>
            <GetChat key={round} is_new={round > 0}/>
        </ComponentPageLayout>
    )
}

export default ChatPage

export const Head = () => <title>Chat Page</title>
