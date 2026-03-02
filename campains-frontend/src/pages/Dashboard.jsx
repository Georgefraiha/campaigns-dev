import React, { useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Chip, Button, Avatar,
  Paper, LinearProgress, useTheme, Divider
} from '@mui/material';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import { stats, chartData, campaigns, approvals, monthlyData, platformData } from '../data/mockData';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ScheduleIcon from '@mui/icons-material/Schedule';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import { useNavigate } from 'react-router-dom';

const statusBadge = (status) => {
  const map = {
    Active: 'success',
    Planning: 'info',
    Completed: 'default',
    Draft: 'warning',
  };
  return <Chip label={status} color={map[status] || 'default'} size="small" sx={{ fontWeight: 700 }} />;
};

const Dashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [chartView, setChartView] = useState('weekly');

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Page Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Executive Overview</Typography>
          <Typography variant="body1" color="text.secondary">
            Your multi-business campaign intelligence platform
          </Typography>
        </Box>
        <Button
          variant="contained"
          endIcon={<RocketLaunchIcon />}
          onClick={() => navigate('/create-campaign')}
          size="large"
        >
          New Campaign
        </Button>
      </Box>

      {/* KPI Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
              <Box sx={{
                position: 'absolute', top: 0, right: 0, width: 110, height: 110,
                background: `radial-gradient(circle at top right, ${stat.color}28, transparent 70%)`
              }} />
              <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, bgcolor: stat.color, borderRadius: '14px 14px 0 0' }} />
              <CardContent sx={{ pt: 3 }}>
                <Typography color="text.secondary" gutterBottom variant="subtitle2" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.72rem' }}>
                  {stat.label}
                </Typography>
                <Typography variant="h3" component="div" fontWeight={800} sx={{ my: 1, letterSpacing: '-0.03em' }}>
                  {stat.value}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {stat.change.startsWith('+')
                    ? <TrendingUpIcon fontSize="small" sx={{ color: 'success.main' }} />
                    : <TrendingDownIcon fontSize="small" sx={{ color: 'error.main' }} />
                  }
                  <Typography variant="body2" color={stat.change.startsWith('+') ? 'success.main' : 'error.main'} fontWeight={700}>
                    {stat.percent}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>vs last month</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ height: 400, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" fontWeight={700}>Performance Analytics</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {['weekly', 'monthly'].map((v) => (
                    <Chip
                      key={v}
                      label={v === 'weekly' ? '7 Days' : '7 Months'}
                      size="small"
                      onClick={() => setChartView(v)}
                      color={chartView === v ? 'primary' : 'default'}
                      variant={chartView === v ? 'filled' : 'outlined'}
                      sx={{ cursor: 'pointer', fontWeight: 700 }}
                    />
                  ))}
                </Box>
              </Box>
              <Box sx={{ flex: 1 }}>
                <ResponsiveContainer width="100%" height="100%">
                  {chartView === 'weekly' ? (
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="reachGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.3} />
                          <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="convGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.secondary.main} stopOpacity={0.25} />
                          <stop offset="95%" stopColor={theme.palette.secondary.main} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                      <XAxis dataKey="name" stroke={theme.palette.text.secondary} />
                      <YAxis stroke={theme.palette.text.secondary} />
                      <Tooltip contentStyle={{ background: theme.palette.background.paper, borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }} />
                      <Legend />
                      <Area type="monotone" dataKey="reach" name="Reach" stroke={theme.palette.primary.main} strokeWidth={3} fillOpacity={1} fill="url(#reachGrad)" />
                      <Area type="monotone" dataKey="conversions" name="Conversions" stroke={theme.palette.secondary.main} strokeWidth={2.5} fillOpacity={1} fill="url(#convGrad)" />
                    </AreaChart>
                  ) : (
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                      <XAxis dataKey="month" stroke={theme.palette.text.secondary} />
                      <YAxis stroke={theme.palette.text.secondary} />
                      <Tooltip contentStyle={{ background: theme.palette.background.paper, borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }} />
                      <Legend />
                      <Bar dataKey="budget" name="Budget" fill={`${theme.palette.primary.main}60`} radius={[6, 6, 0, 0]} />
                      <Bar dataKey="spent" name="Spent" fill={theme.palette.primary.main} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: 400, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Pending Approvals</Typography>
              <Box sx={{ flex: 1, overflowY: 'auto' }}>
                {approvals.filter(a => a.status !== 'Approved').slice(0, 4).map((item) => (
                  <Box key={item.id} sx={{ mb: 2.5, pb: 2, borderBottom: `1px solid ${theme.palette.divider}`, '&:last-child': { borderBottom: 'none' } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="subtitle2" fontWeight={700} sx={{ maxWidth: '60%' }} noWrap>{item.title}</Typography>
                      <Chip
                        label={item.type}
                        size="small"
                        color={item.status === 'Changes Requested' ? 'error' : 'warning'}
                        variant="outlined"
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {item.influencer} · {item.date}
                    </Typography>
                    <Button variant="outlined" size="small" fullWidth color="primary">Review Draft</Button>
                  </Box>
                ))}
              </Box>
              <Button
                fullWidth variant="text"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/approvals')}
                sx={{ mt: 1 }}
              >
                View All {approvals.length} Approvals
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Platform Contribution */}
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>Channel Performance Breakdown</Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {platformData.map((p) => (
          <Grid item xs={12} sm={6} md={4} key={p.platform}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography fontWeight={700}>{p.platform}</Typography>
                  <Chip label={`ROAS ${p.roas}x`} size="small" color={p.roas >= 5 ? 'success' : p.roas >= 4 ? 'primary' : 'default'} sx={{ fontWeight: 700 }} />
                </Box>
                <Grid container spacing={1}>
                  {[
                    { label: 'Reach', value: `${(p.reach / 1000).toFixed(0)}K` },
                    { label: 'Spend', value: `$${(p.spend / 1000).toFixed(0)}K` },
                    { label: 'Eng.', value: `${(p.engagement / 1000).toFixed(0)}K` },
                  ].map((m) => (
                    <Grid item xs={4} key={m.label}>
                      <Paper elevation={0} sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                        <Typography variant="caption" color="text.secondary" display="block">{m.label}</Typography>
                        <Typography variant="body2" fontWeight={700}>{m.value}</Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Active Campaigns Grid */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Active Campaigns</Typography>
        <Button endIcon={<ArrowForwardIcon />} onClick={() => navigate('/campaigns')}>View All</Button>
      </Box>
      <Grid container spacing={3}>
        {campaigns.filter(c => c.status === 'Active').map((campaign) => (
          <Grid item xs={12} md={6} lg={4} key={campaign.id}>
            <Card
              sx={{ height: '100%', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}
              onClick={() => navigate(`/campaigns/${campaign.id}`)}
            >
              <Box sx={{
                height: 160,
                backgroundImage: `url(${campaign.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative',
              }}>
                <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)' }} />
                <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
                  {statusBadge(campaign.status)}
                </Box>
                <Box sx={{ position: 'absolute', bottom: 12, left: 12 }}>
                  <Chip label={campaign.type} size="small" sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', backdropFilter: 'blur(8px)', fontWeight: 700 }} />
                </Box>
              </Box>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom noWrap>{campaign.name}</Typography>
                <Box sx={{ display: 'flex', gap: 0.5, mb: 2, flexWrap: 'wrap' }}>
                  {campaign.platform.map(p => (
                    <Chip key={p} label={p} size="small" variant="outlined" sx={{ fontSize: '0.72rem' }} />
                  ))}
                </Box>

                <Grid container spacing={1} sx={{ mb: 2 }}>
                  {[
                    { label: 'Reach', value: campaign.reach },
                    { label: 'ROAS', value: campaign.roas },
                    { label: 'Leads', value: campaign.leads.toLocaleString() },
                  ].map(m => (
                    <Grid item xs={4} key={m.label}>
                      <Paper elevation={0} sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                        <Typography variant="caption" color="text.secondary" display="block">{m.label}</Typography>
                        <Typography variant="body2" fontWeight={700}>{m.value}</Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">Progress: {campaign.spent} / {campaign.budget}</Typography>
                  <Typography variant="caption" fontWeight={700} color="primary.main">{campaign.progress}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={campaign.progress}
                  sx={{ height: 6, borderRadius: 3 }}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Dashboard;
