import React, { useState } from "react";
import { Form } from "../../Forms";
import { api } from "../../index";
export default function AuthPage({ signed, Brand }) {
  const [reg, setReg] = useState(false);
  return (
    <main className="auth">
      <div className="auth-panel">
        <Brand />
        <section>
        <h1>{reg ? "Create your account" : "Welcome back"}</h1>
        <p>
          {reg
            ? "Use your email so teammates can invite you."
            : "Sign in to your team workspace."}
        </p>
        <Form
          key={reg}
          label={reg ? "Register" : "Sign in"}
          submit={async (d) =>
            signed(
              await api("/auth/" + (reg ? "register" : "login"), "POST", d),
            )
          }
        >
          <label>
            Email
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              minLength={reg ? 8 : 1}
              autoComplete={reg ? "new-password" : "current-password"}
              required
            />
          </label>
        </Form>
        <button className="link" onClick={() => setReg(!reg)}>
          {reg ? "Already registered? Sign in" : "New to Relay? Register"}
        </button>
        </section>
      </div>
      <aside className="auth-visual" aria-label="Relay board preview">
        <div className="auth-visual-content">
          <h2>Make work<br />move forward.</h2>
          <p>Plan together, see what’s moving, and know what’s done.</p>
          <div className="illustration" aria-hidden="true">
            {["Pending", "In progress", "Done"].map((stage) => (
              <div className="illustration-lane" key={stage}>
                <span><i />{stage}</span>
                <div><i /><i /></div>
                <div><i /><i /></div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}
