import React, { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  FormControlLabel,
  Grid,
  Paper,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";

const Settings = () => {
  const [tabIndex, setTabIndex] = useState(0);

  const handleTabChange = (_, newIndex) => {
    setTabIndex(newIndex);
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Settings
        </Typography>
        <Typography color="text.secondary">Configure workspace identity, governance rules, and notification defaults.</Typography>
      </Box>

      <Paper sx={{ p: 1, mb: 3 }}>
        <Tabs value={tabIndex} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
          <Tab label="Profile" />
          <Tab label="Brand Rules" />
          <Tab label="Notifications" />
          <Tab label="Team Members" />
        </Tabs>
      </Paper>

      {tabIndex === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
                <Avatar sx={{ width: 104, height: 104, bgcolor: "primary.main", fontWeight: 700 }}>AD</Avatar>
                <Typography fontWeight={700}>Admin User</Typography>
                <Typography variant="body2" color="text.secondary">
                  admin@campains.ai
                </Typography>
                <Button variant="outlined" component="label">
                  Upload Photo
                  <input type="file" hidden />
                </Button>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Personal Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="First Name" defaultValue="Admin" />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Last Name" defaultValue="User" />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Email" defaultValue="admin@campains.ai" />
                </Grid>
                <Grid item xs={12}>
                  <Button variant="contained">Save Changes</Button>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      )}

      {tabIndex === 1 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Brand Voice & Compliance
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Brand Voice Description"
            defaultValue="Professional, optimistic, and direct tone for growth marketing communication."
            sx={{ mb: 3 }}
          />
          <FormControlLabel control={<Switch defaultChecked />} label="Auto-detect tone violations" />
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Negative Keywords
            </Typography>
            <TextField fullWidth placeholder="spam, cheap, fake..." />
          </Box>
        </Paper>
      )}

      {tabIndex === 2 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Notification Preferences
          </Typography>
          <FormControlLabel control={<Switch defaultChecked />} label="Email notifications for new approvals" />
          <FormControlLabel control={<Switch defaultChecked />} label="Push notifications for campaign status updates" />
          <FormControlLabel control={<Switch />} label="Weekly digest email" />
        </Paper>
      )}

      {tabIndex === 3 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Team Members
          </Typography>
          <Button variant="outlined" startIcon={<PersonAddIcon />}>
            Invite Member
          </Button>
        </Paper>
      )}
    </Box>
  );
};

export default Settings;
