import React from "react";
import {
    ResponsiveContainer,
    LineChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Line,
} from "recharts";

export default function CompletionChart({ data }) {
    return (
        <section>
            <h2>Tasks completed</h2>
            <p>Last 30 days · UTC</p>
            <ResponsiveContainer width="100%" height={260}>
                <LineChart
                    data={data.completedOverTime}
                    margin={{ left: -24, right: 16, top: 14 }}
                >
                    <CartesianGrid strokeDasharray="3 5" vertical={false} />
                    <XAxis
                        dataKey="date"
                        tickFormatter={(d) => d.slice(5)}
                        minTickGap={25}
                    />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Line
                        dataKey="count"
                        name="Completed"
                        stroke={"#6951d8"}
                        strokeWidth={3}
                        dot={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </section>
    );
}
