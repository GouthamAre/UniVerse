import React from 'react';
import { List, ListItem, ListItemText, ListItemAvatar, Avatar, Typography, Divider, Paper } from '@mui/material';
import { deepOrange, deepPurple } from '@mui/material/colors';

const activities = [
  { primary: 'New student registered', secondary: 'John Doe has registered for the Computer Science program.', avatar: 'JD' },
  { primary: 'Course updated', secondary: 'The Introduction to React course has been updated with new materials.', avatar: 'CR' },
  { primary: 'Faculty member added', secondary: 'Dr. Jane Smith has joined the Business department.', avatar: 'JS' },
];

function RecentActivity() {
  return (
    <Paper sx={{ p: 2, mt: 4, borderRadius: '12px', boxShadow: 3 }}>
        <Typography variant="h6" gutterBottom sx={{textAlign: 'center', fontWeight: 600}}>
            Recent Activity
        </Typography>
        <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
        {activities.map((activity, index) => (
            <React.Fragment key={index}>
                <ListItem alignItems="flex-start">
                    <ListItemAvatar>
                        <Avatar sx={{ bgcolor: index % 2 === 0 ? deepOrange[500] : deepPurple[500] }}>{activity.avatar}</Avatar>
                    </ListItemAvatar>
                    <ListItemText
                        primary={activity.primary}
                        secondary={activity.secondary}
                    />
                </ListItem>
                {index < activities.length - 1 && <Divider variant="inset" component="li" />}
            </React.Fragment>
        ))}
        </List>
    </Paper>
  );
}

export default RecentActivity;