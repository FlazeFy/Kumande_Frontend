import * as React from "react"
import PostLogin from "./usecases/postLogin"

const LoginPage = () => {
  return (
    <main className="login-page">
      <section className="login-form">
        <a className="topbar-brand" href="/"><img src="/logo.png" alt=""/> Kumande</a>
        <PostLogin/>
      </section>
      <section className="login-side" aria-hidden="true">
        <div className="login-chip is-top">
          <img src="/icons/Lunch.png" alt=""/>
          <div>
            <p className="card-caption">Lunch, 12:00</p>
            <p className="meal-name">Gado-gado</p>
          </div>
        </div>
        <img className="login-art" src="/icons/Consume.png" alt=""/>
        <div className="login-chip is-bottom">
          <img src="/icons/BudgetData.png" alt=""/>
          <div>
            <p className="card-caption">Food budget</p>
            <p className="meal-name">Still on track</p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default LoginPage

export const Head = () => <title>Login Page</title>
