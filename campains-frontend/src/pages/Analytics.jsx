import React, { useState } from "react";
import {
  Box, Card, CardContent, Grid, Typography, Chip, Select,
  FormControl, InputLabel, MenuItem, Paper, useTheme
} from "@mui/material";
import {
  AreaChart, Area, BarChart, Bar, CartesianGrid, Legend,
  ResponsiveContainer, Tooltip, XAxis, YAxis, RadarChart,
  Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";
import { chartData, stats, monthlyData, platformData, customers } from "../data/mockData";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

const Analytics = () => {
  const theme = useTheme();
  const [selectedBusiness, setSelectedBusiness] = useState("all");

  const radarData = [
    { metric: "Reach", score: 88 },
    { metric: "Engagement", score: 74 },
    { metric: "ROAS", score: 92 },
    { metric: "Leads", score: 78 },
    { metric: "Conversions", score: 68 },
    { metric: "Brand Safety", score: 95 },
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 4, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Analytics & Reports</Typography>
          <Typography variant="body1" color="text.secondary">
            Performance, budget efficiency, content momentum, and channel contribution in one view.
          </Typography>
        </Box>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Business Filter</InputLabel>
          <Select
            value={selectedBusiness}
            label="Business Filter"
            onChange={(e) => setSelectedBusiness(e.target.value)}
          >
            <MenuItem value="all">All Businesses</MenuItem>
            {customers.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
          </Select>
        </FormControl>
      </Box>

      {/* KPI Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.label}>
            <Card sx={{ position: "relative", overflow: "hidden" }}>
              <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, bgcolor: item.color }} />
              <CardContent sx={{ pt: 2.5 }}>
                <Typography variant="caption" color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: "0.07em", fontWeight: 700 }}>
                  {item.label}
                </Typography>
                <Typography variant="h4" fontWeight={800} sx={{ my: 0.5 }}>{item.value}</Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <TrendingUpIcon fontSize="small" sx={{ color: item.change.startsWith("+") ? "success.main" : "error.main" }} />
                  <Typography variant="body2" fontWeight={700} color={item.change.startsWith("+") ? "success.main" : "error.main"}>
                    {item.change} ({item.percent})
                  </Typography>
                  <Typography variant="body2" color="text.secondary">vs last month</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Main Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ height: 380 }}>
            <CardContent sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Reach & Engagement Trend (Weekly)</Typography>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="reachFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="convFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.secondary.main} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={theme.palette.secondary.main} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                  <XAxis dataKey="name" stroke={theme.palette.text.secondary} />
                  <YAxis stroke={theme.palette.text.secondary} />
                  <Tooltip contentStyle={{ background: theme.palette.background.paper, borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }} />
                  <Legend />
                  <Area type="monotone" dataKey="reach" name="Reach" stroke={theme.palette.primary.main} fill="url(#reachFill)" strokeWidth={3} />
                  <Area type="monotone" dataKey="engagement" name="Engagement" stroke={theme.palette.secondary.main} fill="url(#convFill)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: 380 }}>
            <CardContent sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Campaign Health Radar</Typography>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke={theme.palette.divider} />
                  <PolarAngleAxis dataKey="metric" stroke={theme.palette.text.secondary} tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Score" dataKey="score" stroke={theme.palette.primary.main} fill={theme.palette.primary.main} fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Monthly Budget vs Spend */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={7}>
          <Card sx={{ height: 360 }}>
            <CardContent sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Budget vs. Spend (Monthly)</Typography>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                  <XAxis dataKey="month" stroke={theme.palette.text.secondary} />
                  <YAxis stroke={theme.palette.text.secondary} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
                  <Tooltip
                    contentStyle={{ background: theme.palette.background.paper, borderRadius: 12, border: "none" }}
                    formatter={(v) => [`$${v.toLocaleString()}`]}
                  />
                  <Legend />
                  <Bar dataKey="budget" name="Budget" fill={`${theme.palette.primary.main}60`} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="spent" name="Spent" fill={theme.palette.primary.main} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Platform Leaderboard */}
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: 360 }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                <EmojiEventsIcon sx={{ color: theme.palette.warning.main }} />
                <Typography variant="h6" fontWeight={700}>Platform Leaderboard</Typography>
              </Box>
              {platformData
                .sort((a, b) => b.roas - a.roas)
                .map((p, i) => (
                  <Box key={p.platform} sx={{ mb: 2 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ width: 18, textAlign: 'center', fontWeight: 700 }}>
                          {i + 1}
                        </Typography>
                        <Typography variant="body2" fontWeight={700}>{p.platform}</Typography>
                      </Box>
                      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                        <Chip
                          label={`${(p.reach / 1000).toFixed(0)}K reach`}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: "0.7rem" }}
                        />
                        <Chip
                          label={`${p.roas}x ROAS`}
                          size="small"
                          color={p.roas >= 5 ? "success" : p.roas >= 4 ? "primary" : "default"}
                          sx={{ fontWeight: 800 }}
                        />
                      </Box>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box sx={{ flex: 1, height: 6, bgcolor: "action.hover", borderRadius: 3, overflow: "hidden" }}>
                        <Box sx={{
                          height: "100%",
                          width: `${Math.round(p.roas / 6 * 100)}%`,
                          bgcolor: i === 0 ? theme.palette.warning.main : i === 1 ? theme.palette.primary.main : theme.palette.success.main,
                          borderRadius: 3,
                          transition: "width 0.6s ease",
                        }} />
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ width: 60, textAlign: "right" }}>
                        ${(p.spend / 1000).toFixed(0)}K spent
                      </Typography>
                    </Box>
                  </Box>
                ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Analytics;
