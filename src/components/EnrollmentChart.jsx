import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Paper, Typography } from '@mui/material';

const data = [
  { name: 'Comp Sci', enrollment: 450 },
  { name: 'Business', enrollment: 620 },
  { name: 'Fine Arts', enrollment: 280 },
  { name: 'Engineering', enrollment: 550 },
  { name: 'Liberal Arts', enrollment: 380 },
];

function EnrollmentChart() {
  return (
    <Paper sx={{ p: 2, mt: 4, borderRadius: '12px', boxShadow: 3 }}>
        <Typography variant="h6" gutterBottom sx={{textAlign: 'center', fontWeight: 600}}>
            Student Enrollment by Department
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="enrollment" fill="#3498db" />
            </BarChart>
        </ResponsiveContainer>
    </Paper>
  );
}

export default EnrollmentChart;