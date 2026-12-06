import React from "react";
import CompletionChart from "./CompletionChart";
import AssigneeChart from "./AssigneeChart";
export default function Analytics({ data }) {
  if (!data) return <p>Loading analytics…</p>;
  return (
    <>
      <div className="toolbar"><div><h1>Analytics</h1><p>Task activity and workload across your workspace</p></div></div>
      <div className="metrics">
        {[
          ["Total tasks", data.total],
          ["Completed", data.completed],
          ["Pending", data.pending],
          ["Completion", data.completionPercentage + "%"],
          ["Overdue", data.overdue],
        ].map(([label, value]) => (
          <section key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
          </section>
        ))}
      </div>
      <div className="charts">
        <CompletionChart data={data} />
        <AssigneeChart data={data} />
      </div>
    </>
  );
}
