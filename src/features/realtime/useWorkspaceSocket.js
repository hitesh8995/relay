import { useEffect } from "react";
import { io } from "socket.io-client";
import { snapshot } from "../board/boardSlice";
export default function useWorkspaceSocket({
    id,
    session,
    refresh,
    loadSpaces,
    dispatch,
    version,
    setModal,
    setLive,
    setErr,
}) {
    useEffect(() => {
        dispatch(snapshot({ tasks: [], analytics: null }));
        setModal(null);
        setLive(false);
        if (!id) return;
        const sync = () => refresh().catch((e) => setErr(e.message));
        sync();
        const socket = io({ auth: { token: session.token } });
        socket.on("connect", () =>
            socket.emit("join_workspace", id, (reply) => {
                setLive(reply.ok);
                if (reply.ok) sync();
            }),
        );
        socket.on("disconnect", () => setLive(false));
        for (const name of ["task_created", "task_updated", "task_deleted"])
            socket.on(name, sync);
        socket.on("workspace_updated", () =>
            loadSpaces().catch((e) => setErr(e.message)),
        );
        const timer = setInterval(sync, 60000);
        return () => {
            clearInterval(timer);
            socket.disconnect();
            version.current++;
        };
    }, [id, session.token, refresh, loadSpaces, dispatch]);
}
