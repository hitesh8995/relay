import React from "react";

export default function WorkspaceSelector({ id, setId, spaces, setModal }) {
    return (
        <div className="workspacebar">
            <label>
                Workspace
                <select disabled={!spaces.length} value={id} onChange={(e) => setId(e.target.value)}>
                    {!spaces.length && <option value="">No workspaces</option>}
                    {spaces.map((w) => (
                        <option key={w.id} value={w.id}>
                            {w.name}
                        </option>
                    ))}
                </select>
            </label>
            <button onClick={() => setModal({ type: "workspace" })}>
                + Workspace
            </button>
        </div>
    );
}
