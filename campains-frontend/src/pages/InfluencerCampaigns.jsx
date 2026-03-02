import React, { useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Chip, Avatar, Button,
  LinearProgress, Tabs, Tab, Divider, Paper, IconButton, useTheme,
  Table, TableHead, TableRow, TableCell, TableBody, TableContainer, Tooltip,
} from '@mui/material';
import { influencers, influencerCampaigns, influencerStrategyIdeas, customers } from '../data/mockData';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import HandshakeIcon from '@mui/icons-material/Handshake';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import GroupsIcon from '@mui/icons-material/Groups';
import StarIcon from '@mui/icons-material/Star';
import SchoolIcon from '@mui/icons-material/School';
import LinkIcon from '@mui/icons-material/Link';
import VerifiedIcon from '@mui/icons-material/Verified';
import AddIcon from '@mui/icons-material/Add';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const statusChip = (status) => {
  const map = {
    'Active': { color: 'success', label: 'Active' },
    'Completed': { color: 'info', label: 'Completed' },
    'Negotiating': { color: 'warning', label: 'Negotiating' },
    'Draft': { color: 'default', label: 'Draft' },
  };
  const config = map[status] || { color: 'default', label: status };
  return <Chip label={config.label} color={config.color} size="small" sx={{ fontWeight: 700 }} />;
};

const contractChip = (status) => {
  const map = {
    'Signed': { color: 'success', icon: <CheckCircleIcon fontSize="inherit" /> },
    'Draft': { color: 'warning', icon: <PendingIcon fontSize="inherit" /> },
    'None': { color: 'error', icon: <PendingIcon fontSize="inherit" /> },
  };
  const cfg = map[status] || { color: 'default', icon: null };
  return <Chip icon={cfg.icon} label={status} color={cfg.color} size="small" variant="outlined" sx={{ fontWeight: 600 }} />;
};

const strategyIcon = (icon) => {
  const map = { groups: <GroupsIcon />, star: <StarIcon />, school: <SchoolIcon />, link: <LinkIcon />, handshake: <HandshakeIcon />, verified: <VerifiedIcon /> };
  return map[icon] || <TipsAndUpdatesIcon />;
};

const InfluencerCampaigns = () => {
  const theme = useTheme();
  const [tab, setTab] = useState(0);

  const totalBudget = influencerCampaigns.reduce((s, c) => s + parseFloat(c.budget.replace(/[$,]/g, '')), 0);
  const totalPaid = influencerCampaigns.reduce((s, c) => s + parseFloat(c.paid.replace(/[$,]/g, '')), 0);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Influencer Campaigns</Typography>
          <Typography variant="body1" color="text.secondary">
            Manage creator contracts, deliverables, and influencer-first campaign strategies
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />}>Book New Influencer</Button>
      </Box>

      {/* Summary Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Active Influencer Deals', value: influencerCampaigns.filter(c => c.status === 'Active').length, color: '#6366f1', sub: 'Currently running' },
          { label: 'Total Agreed Budget', value: `$${totalBudget.toLocaleString()}`, color: '#ec4899', sub: 'All deals combined' },
          { label: 'Total Paid Out', value: `$${totalPaid.toLocaleString()}`, color: '#10b981', sub: `${Math.round(totalPaid / totalBudget * 100)}% disbursed` },
          { label: 'Pending Negotiations', value: influencerCampaigns.filter(c => c.status === 'Negotiating').length, color: '#f59e0b', sub: 'Awaiting signature' },
        ].map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.label}>
            <Card sx={{ position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: 0, right: 0, width: 90, height: 90, background: `radial-gradient(circle at top right, ${stat.color}30, transparent 70%)` }} />
              <CardContent>
                <Typography variant="body2" color="text.secondary" fontWeight={600}>{stat.label}</Typography>
                <Typography variant="h4" fontWeight={800} sx={{ my: 0.5 }}>{stat.value}</Typography>
                <Typography variant="caption" color="text.secondary">{stat.sub}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Active Deals & Contracts" icon={<HandshakeIcon />} iconPosition="start" />
        <Tab label="Influencer Strategy Playbook" icon={<TipsAndUpdatesIcon />} iconPosition="start" />
      </Tabs>

      {/* Tab 0: Active Deals */}
      {tab === 0 && (
        <Box>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {influencerCampaigns.map((deal) => {
              const inf = influencers.find((i) => i.id === deal.influencerId);
              const biz = customers.find((c) => c.id === deal.businessId);
              const budgetNum = parseFloat(deal.budget.replace(/[$,]/g, ''));
              const paidNum = parseFloat(deal.paid.replace(/[$,]/g, ''));
              const paidPct = budgetNum > 0 ? Math.round(paidNum / budgetNum * 100) : 0;

              return (
                <Grid item xs={12} md={6} key={deal.id}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      {/* Header */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                          <Avatar src={inf?.avatar} sx={{ width: 48, height: 48, border: `2px solid ${theme.palette.primary.main}` }} />
                          <Box>
                            <Typography fontWeight={700}>{inf?.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{inf?.handle} · {deal.platform}</Typography>
                          </Box>
                        </Box>
                        {statusChip(deal.status)}
                      </Box>

                      <Typography variant="subtitle1" fontWeight={800} gutterBottom>{deal.title}</Typography>
                      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                        <Chip label={deal.type} size="small" variant="outlined" />
                        <Chip label={`For: ${biz?.name}`} size="small" color="primary" variant="outlined" />
                        {contractChip(deal.contractStatus)}
                      </Box>

                      {/* Deliverables */}
                      <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>Deliverables</Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5, mb: 2 }}>
                        {deal.deliverables.map((d, i) => (
                          <Chip key={i} label={d} size="small" sx={{ bgcolor: 'action.hover', fontSize: '0.75rem' }} />
                        ))}
                      </Box>

                      {/* Budget Progress */}
                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">Budget: {deal.budget}</Typography>
                          <Typography variant="caption" fontWeight={700} color="success.main">Paid: {deal.paid} ({paidPct}%)</Typography>
                        </Box>
                        <LinearProgress variant="determinate" value={paidPct} color={paidPct === 100 ? 'success' : 'primary'} sx={{ height: 8, borderRadius: 4 }} />
                      </Box>

                      {/* Performance */}
                      <Grid container spacing={1} sx={{ mb: 2 }}>
                        <Grid item xs={6}>
                          <Paper elevation={0} sx={{ p: 1.2, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                            <Typography variant="caption" color="text.secondary" display="block">Actual Reach</Typography>
                            <Typography variant="body2" fontWeight={700}>{deal.actualReach}</Typography>
                          </Paper>
                        </Grid>
                        <Grid item xs={6}>
                          <Paper elevation={0} sx={{ p: 1.2, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                            <Typography variant="caption" color="text.secondary" display="block">Engagement</Typography>
                            <Typography variant="body2" fontWeight={700} color="primary.main">{deal.engagement}</Typography>
                          </Paper>
                        </Grid>
                      </Grid>

                      {/* Notes */}
                      {deal.notes && (
                        <Paper elevation={0} sx={{ p: 1.5, bgcolor: theme.palette.mode === 'dark' ? 'rgba(246,177,61,0.1)' : 'rgba(183,106,0,0.06)', borderRadius: 2, mb: 2, borderLeft: `3px solid ${theme.palette.warning.main}` }}>
                          <Typography variant="caption" color="text.secondary" fontWeight={700}>NOTE</Typography>
                          <Typography variant="body2" sx={{ mt: 0.3 }}>{deal.notes}</Typography>
                        </Paper>
                      )}

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1 }}>
                        <Typography variant="caption" color="text.secondary">{deal.startDate} → {deal.endDate}</Typography>
                        <Button size="small" endIcon={<ArrowForwardIcon />}>View Full Brief</Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {/* All Influencer Stats Table */}
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>All Active Creators Overview</Typography>
          <Card>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Creator</TableCell>
                    <TableCell>Tier</TableCell>
                    <TableCell>Platform</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Delivered</TableCell>
                    <TableCell>Pending</TableCell>
                    <TableCell>Est. Monthly Earnings</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {influencers.map((inf) => (
                    <TableRow key={inf.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar src={inf.avatar} sx={{ width: 36, height: 36 }} />
                          <Box>
                            <Typography fontWeight={700} variant="body2">{inf.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{inf.handle}</Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell><Chip label={inf.tier} size="small" color="secondary" variant="outlined" /></TableCell>
                      <TableCell>{inf.platform}</TableCell>
                      <TableCell>
                        <Chip label={inf.status} size="small" color={inf.status === 'Active Partner' ? 'success' : inf.status === 'Negotiating' ? 'warning' : 'default'} />
                      </TableCell>
                      <TableCell><Typography color="success.main" fontWeight={700}>{inf.deliveredPosts}</Typography></TableCell>
                      <TableCell><Typography color="warning.main" fontWeight={700}>{inf.pendingPosts}</Typography></TableCell>
                      <TableCell fontWeight={700}>{inf.monthlyEarnings}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Box>
      )}

      {/* Tab 1: Strategy Playbook */}
      {tab === 1 && (
        <Box>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Six proven influencer campaign strategies — each with estimated ROI, best use case, and AI-recommended execution tiers.
          </Typography>
          <Grid container spacing={3}>
            {influencerStrategyIdeas.map((strat, i) => (
              <Grid item xs={12} md={6} key={i}>
                <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
                  <Box sx={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.03,
                    background: `radial-gradient(circle at top left, ${theme.palette.primary.main}, transparent 60%)`,
                    pointerEvents: 'none',
                  }} />
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Box sx={{
                        width: 52, height: 52, borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: theme.palette.mode === 'dark' ? 'rgba(92,200,255,0.15)' : 'rgba(15,108,189,0.09)',
                        color: theme.palette.primary.main,
                      }}>
                        {strategyIcon(strat.icon)}
                      </Box>
                      <Chip label={`Est. ROI: ${strat.estimatedROI}`} color="success" size="small" sx={{ fontWeight: 700 }} />
                    </Box>

                    <Typography variant="h6" fontWeight={800} gutterBottom>{strat.title}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.7 }}>{strat.description}</Typography>

                    <Divider sx={{ mb: 2 }} />

                    <Grid container spacing={1.5}>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" display="block">Creator Tier</Typography>
                        <Typography variant="body2" fontWeight={700}>{strat.tier}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" display="block">Timeframe</Typography>
                        <Typography variant="body2" fontWeight={700}>{strat.timeframe}</Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant="caption" color="text.secondary" display="block">Best For</Typography>
                        <Typography variant="body2" fontWeight={700} color="primary.main">{strat.bestFor}</Typography>
                      </Grid>
                    </Grid>

                    <Button
                      fullWidth
                      variant="outlined"
                      sx={{ mt: 2.5 }}
                      endIcon={<ArrowForwardIcon />}
                    >
                      Use This Strategy
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default InfluencerCampaigns;
