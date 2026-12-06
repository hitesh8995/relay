import React, { useState, useEffect, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { api } from "./index";
import { move, snapshot } from "./features/board/boardSlice";
import { Dialog, Form } from "./Forms";
import Auth from "./features/auth/AuthPage";
import WorkspaceSelector from "./features/workspaces/WorkspaceSelector";
import TeamDialog from "./features/workspaces/TeamDialog";
import TaskEditor from "./features/board/TaskDialog";
import BoardPage from "./features/board/BoardPage";
import useWorkspaceSocket from "./features/realtime/useWorkspaceSocket";
const Analytics = React.lazy(
  () => import("./features/analytics/AnalyticsPage"),
);
function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span> Relay
    </div>
  );
}
function Workspace({ session, logout }) {
  const [spaces, setSpaces] = useState([]),
    [id, setId] = useState(""),
    [view, setView] = useState("Board"),
    [modal, setModal] = useState(null),
    [err, setErr] = useState(""),
    [live, setLive] = useState(false),
    [loading, setLoading] = useState(true);
  const [moving, setMoving] = useState(false);
  const { tasks, analytics } = useSelector((s) => s.board),
    dispatch = useDispatch();
  const ws = spaces.find((w) => w.id === id),
    admin =
      ws?.members.find((m) => m.userId === session.user.id)?.role === "Admin";
  const version = useRef(0),
    active = useRef(id);
  active.current = id;
  const loadSpaces = useCallback(async () => {
    const list = await api("/workspaces");
    setSpaces(list);
    setId((prev) =>
      list.some((w) => w.id === prev) ? prev : (list[0]?.id ?? ""),
    );
    setLoading(false);
  }, []);
  useEffect(() => {
    loadSpaces().catch((e) => {
      setErr(e.message);
      setLoading(false);
    });
  }, [loadSpaces]);
  const refresh = useCallback(async () => {
    if (!id) return;
    const seq = ++version.current;
    const [tasks, analytics] = await Promise.all([
      api("/workspaces/" + id + "/tasks"),
      api("/workspaces/" + id + "/analytics"),
    ]);
    if (active.current === id && seq === version.current)
      dispatch(snapshot({ tasks, analytics }));
  }, [id, dispatch]);
  useWorkspaceSocket({
    id,
    session,
    refresh,
    loadSpaces,
    dispatch,
    version,
    setModal,
    setLive,
    setErr,
  });
  async function drop({ destination, source, draggableId }) {
    if (
      !destination ||
      (source.droppableId === destination.droppableId &&
        source.index === destination.index)
    )
      return;
    const update = {
      status: destination.droppableId,
      order: destination.index,
    };
    version.current++;
    dispatch(move({ id: draggableId, ...update }));
    setMoving(true);
    try {
      await api("/tasks/" + draggableId, "PUT", update);
    } catch (e) {
      setErr(e.message);
    } finally {
      await refresh().catch((e) => setErr(e.message));
      setMoving(false);
    }
  }
  const selected = modal?.id && tasks.find((t) => t.id === modal.id);
  return (
    <div className="workspace-layout">
      <aside className="sidebar" aria-label="Workspace navigation">
        <Brand />
        <WorkspaceSelector {...{ id, setId, spaces, setModal }} />
        {ws && (
          <nav aria-label="Views">
            {["Board", "Analytics"].map((item) => (
              <button key={item} aria-current={view === item ? "page" : undefined}
                className={view === item ? "active" : ""}
                onClick={() => setView(item)}>
                <span className={"nav-icon " + item.toLowerCase()} aria-hidden="true" />
                {item}
              </button>
            ))}
          </nav>
        )}
        <div className="account">
          <span className="avatar" aria-hidden="true">{session.user.email[0].toUpperCase()}</span>
          <span className="email" title={session.user.email}>{session.user.email}</span>
          <button className="signout" onClick={logout}>Sign out</button>
        </div>
      </aside>
      <main className="shell">
        {err && (
          <div role="alert">
            {err} <button onClick={() => setErr("")}>Dismiss</button>
          </div>
        )}
        {ws ? (
          <>
            <div className="workspace-top">
              <span className="breadcrumb">{ws.name} <span aria-hidden="true">/</span> {view}</span>
              <span className="connection" role="status">
                <i className={live ? "online" : ""} />
                {live ? "Live sync" : "Connecting"}
              </span>
              <button className="team-button" onClick={() => setModal({ type: "team" })}>
                Team <span>{ws.members.length}</span>
              </button>
            </div>
            {view === "Analytics" ? (
              <React.Suspense fallback={<p>Loading charts…</p>}>
                <Analytics data={analytics} />
              </React.Suspense>
            ) : (
              <BoardPage {...{ tasks, ws, moving, setModal, drop }} />
            )}
          </>
        ) : (
          <section className="welcome">
            <h1>
              {loading ? "Loading workspaces…" : "Create your first workspace"}
            </h1>
            {!loading && (
              <>
                <p>Give your team one place to organize tasks and track progress.</p>
                <button className="primary" onClick={() => setModal({ type: "workspace" })}>
                  Create workspace
                </button>
              </>
            )}
          </section>
        )}
        {modal?.type === "workspace" && (
          <Dialog title="Create workspace" close={() => setModal(null)}>
            <Form
              label="Create workspace"
              submit={async (d) => {
                const w = await api("/workspaces", "POST", d);
                await loadSpaces();
                setId(w.id);
                setModal(null);
              }}
            >
              <label>
                Workspace name
                <input name="name" required maxLength={180} autoFocus />
              </label>
            </Form>
          </Dialog>
        )}
        {ws && modal?.type === "team" && (
          <TeamDialog {...{ ws, id, admin, setModal, loadSpaces }} />
        )}
        {ws && modal?.type === "task" && (!modal.id || selected) && (
          <TaskEditor
            task={selected}
            ws={ws}
            stage={modal.stage}
            close={() => setModal(null)}
            refresh={refresh}
          />
        )}
      </main>
    </div>
  );
}
export default function App() {
  const [session, setSession] = useState(() =>
    JSON.parse(sessionStorage.getItem("relay-session") ?? "null"),
  );
  function logout() {
    sessionStorage.removeItem("relay-session");
    setSession(null);
  }
  useEffect(() => {
    window.addEventListener("session-expired", logout);
    return () => window.removeEventListener("session-expired", logout);
  }, []);
  return session ? (
    <Workspace session={session} logout={logout} />
  ) : (
    <Auth
      Brand={Brand}
      signed={(s) => {
        sessionStorage.setItem("relay-session", JSON.stringify(s));
        setSession(s);
      }}
    />
  );
}
