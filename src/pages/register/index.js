import * as React from "react"
import { useEffect, useState } from "react"
import { getLocal } from "../../modules/storages/local"
import PostRegister from "./usecases/post_register"

const RegisterPage = () => {
  const [form, setForm] = useState({ fullname: '', username: '', email: '', password: '', gender: '' })
  const name = form.fullname.trim().split(/\s+/)[0]

  // Somebody who is signed in would replace their own session
  useEffect(() => {
    if(getLocal("token_key") !== null) window.location.replace('/dashboard')
  }, [])

  return (
    <main className="login-page is-register">
      <section className="login-form">
        <a className="topbar-brand" href="/"><img src="/logo.png" alt=""/> Kumande</a>
        <PostRegister form={form} onchange={setForm}/>
      </section>
      {/* The greeting follows the form, so it feels like your own from the start */}
      <section className="login-side" aria-hidden="true">
        <div className="login-chip is-top">
          <span className="login-avatar">{name.charAt(0).toUpperCase() || '?'}</span>
          <div>
            <p className="meal-name">Hello, {name || 'there'}</p>
            <p className="card-caption">{form.username.trim() ? `@${form.username.trim()}` : 'Your diary starts here'}</p>
          </div>
        </div>
        <img className="login-art" src="/icons/Eat.png" alt=""/>
        <div className="login-chip is-bottom">
          <img src="/icons/ConsumeData.png" alt=""/>
          <div>
            <p className="card-caption">Your first step</p>
            <p className="meal-name">Add one meal</p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default RegisterPage

export const Head = () => (
  <>
    <html lang="en"/>
    <title>Create account - Kumande</title>
    <meta name="description" content="Create your Kumande account to track your meals, calories, and food budget."/>
  </>
)
