import * as React from "react"

const NotFoundPage = () => {
  return (
    <main className="notfound">
      <img className="img img-fluid" src="/icons/Confused.png" alt=""/>
      <h1>This page isn't on the menu</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <a className="btn btn-primary" href="/">Back to home</a>
    </main>
  )
}

export default NotFoundPage

export const Head = () => <title>Not found</title>
