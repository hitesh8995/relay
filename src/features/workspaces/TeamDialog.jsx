import React from "react";
import { Dialog, Form } from "../../Forms";
import { api } from "../../index";
import { stages } from "../board/boardSlice";
export default function TeamDialog({ ws, admin, id, loadSpaces, setModal }) {
  return (
    <Dialog title="Workspace team" close={() => setModal(null)}>
      {ws.members.map((m) => (
        <p className="person" key={m.userId}>
          {m.user.email}
          <b>{m.role}</b>
        </p>
      ))}
      {admin && (
        <>
          <hr />
          <h3>Invite a teammate</h3>
          <p>The teammate must have a registered account.</p>
          <Form
            label="Add teammate"
            submit={async (d, el) => {
              await api("/workspaces/" + id + "/invite", "POST", d);
              await loadSpaces();
              el.reset();
            }}
          >
            <label>
              Email
              <input name="email" type="email" required />
            </label>
            <label>
              Role
              <select name="role">
                <option>Member</option>
                <option>Admin</option>
              </select>
            </label>
          </Form>
          <hr />
          <h3>Column names</h3>
          <Form
            label="Save names"
            submit={async (d) => {
              await api("/workspaces/" + id + "/columns", "PUT", d);
              await loadSpaces();
              setModal(null);
            }}
          >
            {stages.map((s) => (
              <label key={s}>
                {s}
                <input
                  name={s}
                  defaultValue={ws.labels[s]}
                  required
                  maxLength={36}
                />
              </label>
            ))}
          </Form>
        </>
      )}
    </Dialog>
  );
}
