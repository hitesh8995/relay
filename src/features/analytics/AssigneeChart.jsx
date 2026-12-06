import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
const colors = [
  "#6951d8",
  "#e3855e",
  "#a389ea",
  "#5794ac",
  "#c4a857",
  "#738077",
];

export default function AssigneeChart({ data }) {
  return (
    <section>
      <h2>Tasks by assignee</h2>
      <p>Current workload</p>
      {data.total ? (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data.byAssignee}
              dataKey="value"
              nameKey="name"
              innerRadius={52}
              outerRadius={82}
            >
              {data.byAssignee.map((g, i) => (
                <Cell key={g.name} fill={colors[i % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <p>No tasks assigned yet.</p>
      )}
    </section>
  );
}
