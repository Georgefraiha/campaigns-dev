import React, { useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Chip, Avatar, Button,
  TextField, InputAdornment, Divider, Paper, LinearProgress, useTheme,
  Dialog, DialogTitle, DialogContent, DialogActions, Tab, Tabs
} from '@mui/material';
import { influencers, influencerCampaigns } from '../data/mockData';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import MessageIcon from '@mui/icons-material/Message';
import PeopleIcon from '@mui/icons-material/People';
import BarChartIcon from '@mui/icons-material/BarChart';
import VerifiedIcon from '@mui/icons-material/Verified';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const tierColor = { Mega: '#f43f5e', Macro: '#8b5cf6', 'Mid-tier': '#0ea5e9', Nano: '#10b981' };
const tierBg = { Mega: '#f43f5e20', Macro: '#8b5cf620', 'Mid-tier': '#0ea5e920', Nano: '#10b98120' };

const platformColor = {
  Instagram: '#e1306c', TikTok: '#010101', YouTube: '#ff0000',
  LinkedIn: '#0a66c2', X: '#14171a', Snapchat: '#fffc00',
};

const scoreBar = (score) => {
  const color = score >= 90 ? 'success' : score >= 80 ? 'primary' : 'warning';
  return <LinearProgress variant="determinate" value={score} color={color} sx={{ height: 6, borderRadius: 3, mt: 0.5 }} />;
};

const platforms = ['All', 'Instagram', 'TikTok', 'YouTube', 'LinkedIn'];
const niches = ['All', 'Beauty', 'Technology', 'Food', 'Fitness', 'Lifestyle'];
const tiers = ['All', 'Mega', 'Macro', 'Mid-tier', 'Nano'];

const Influencers = () => {
  const theme = useTheme();
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('All');
  const [niche, setNiche] = useState('All');
  const [tier, setTier] = useState('All');
  const [selected, setSelected] = useState(null);

  const filtered = influencers.filter((inf) => {
    const matchSearch = inf.name.toLowerCase().includes(search.toLowerCase()) ||
      inf.handle.toLowerCase().includes(search.toLowerCase()) ||
      inf.niche.toLowerCase().includes(search.toLowerCase());
    const matchPlatform = platform === 'All' || inf.platform === platform;
    const matchNiche = niche === 'All' || inf.niche === niche;
    const matchTier = tier === 'All' || inf.tier === tier;
    return matchSearch && matchPlatform && matchNiche && matchTier;
  });

  const totalDeals = influencerCampaigns.length;
  const activeDeals = influencerCampaigns.filter(c => c.status === 'Active').length;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Influencer Discovery</Typography>
          <Typography variant="body1" color="text.secondary">
            Find, vet, and manage creator partnerships powered by AI scoring and audience authenticity data
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<PersonAddIcon />}>Add Influencer</Button>
      </Box>

      {/* Summary Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Total Creators', value: influencers.length, sub: 'In your network', color: '#6366f1' },
          { label: 'Active Deals', value: activeDeals, sub: `of ${totalDeals} total deals`, color: '#10b981' },
          { label: 'Avg AI Score', value: `${Math.round(influencers.reduce((s, i) => s + i.score, 0) / influencers.length)}`, sub: 'Network quality', color: '#f59e0b' },
          { label: 'Network Reach', value: '6.4M+', sub: 'Combined followers', color: '#ec4899' },
        ].map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.label}>
            <Card sx={{ position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle at top right, ${stat.color}30, transparent 70%)` }} />
              <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, bgcolor: stat.color }} />
              <CardContent sx={{ pt: 2.5 }}>
                <Typography variant="body2" color="text.secondary" fontWeight={600}>{stat.label}</Typography>
                <Typography variant="h4" fontWeight={800} sx={{ my: 0.5 }}>{stat.value}</Typography>
                <Typography variant="caption" color="text.secondary">{stat.sub}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Search & Filters */}
      <Box sx={{ mb: 4 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search by name, handle, or niche..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
          sx={{ mb: 2 }}
        />
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ mb: 1, display: 'block' }}>Platform</Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {platforms.map((p) => (
                <Chip key={p} label={p} size="small" onClick={() => setPlatform(p)} color={platform === p ? 'primary' : 'default'} variant={platform === p ? 'filled' : 'outlined'} sx={{ cursor: 'pointer' }} />
              ))}
            </Box>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ mb: 1, display: 'block' }}>Niche</Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {niches.map((n) => (
                <Chip key={n} label={n} size="small" onClick={() => setNiche(n)} color={niche === n ? 'secondary' : 'default'} variant={niche === n ? 'filled' : 'outlined'} sx={{ cursor: 'pointer' }} />
              ))}
            </Box>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ mb: 1, display: 'block' }}>Tier</Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {tiers.map((t) => (
                <Chip key={t} label={t} size="small" onClick={() => setTier(t)} variant={tier === t ? 'filled' : 'outlined'} sx={{ cursor: 'pointer', bgcolor: tier === t ? tierColor[t] : undefined, color: tier === t ? '#fff' : undefined }} />
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Results Count */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Showing {filtered.length} creator{filtered.length !== 1 ? 's' : ''}
      </Typography>

      {/* Influencer Cards */}
      <Grid container spacing={3}>
        {filtered.map((inf) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={inf.id}>
            <Card
              sx={{ height: '100%', cursor: 'pointer', position: 'relative', overflow: 'visible' }}
              onClick={() => setSelected(inf)}
            >
              {/* Tier Banner */}
              <Box sx={{
                position: 'absolute', top: -1, left: 0, right: 0, height: 5,
                bgcolor: tierColor[inf.tier] || '#888',
                borderRadius: '14px 14px 0 0',
              }} />

              {/* Avatar */}
              <Box sx={{ position: 'absolute', top: -22, left: '50%', transform: 'translateX(-50%)' }}>
                <Avatar
                  src={inf.avatar}
                  alt={inf.name}
                  sx={{ width: 76, height: 76, border: `4px solid ${theme.palette.background.paper}`, boxShadow: theme.shadows[4] }}
                />
              </Box>

              {/* Color bar background */}
              <Box sx={{ height: 52, bgcolor: tierBg[inf.tier] || 'action.hover', borderRadius: '14px 14px 0 0' }} />

              <CardContent sx={{ pt: 4, textAlign: 'center' }}>
                {/* Name & Handle */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                  <Typography variant="h6" fontWeight={800}>{inf.name}</Typography>
                  {inf.status === 'Active Partner' && <VerifiedIcon sx={{ color: 'primary.main', fontSize: 16 }} />}
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>{inf.handle}</Typography>

                {/* Tier + Platform */}
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 2 }}>
                  <Chip label={inf.tier} size="small" sx={{ bgcolor: tierBg[inf.tier], color: tierColor[inf.tier], fontWeight: 700, fontSize: '0.7rem' }} />
                  <Chip label={inf.platform} size="small" sx={{ bgcolor: `${platformColor[inf.platform]}20`, color: platformColor[inf.platform], fontWeight: 700, fontSize: '0.7rem' }} />
                </Box>

                {/* Stats Grid */}
                <Grid container spacing={1} sx={{ mb: 2 }}>
                  {[
                    { label: 'Followers', value: inf.followers },
                    { label: 'Eng. Rate', value: inf.engagement },
                    { label: 'Avg Views', value: inf.avgViews },
                  ].map((m) => (
                    <Grid item xs={4} key={m.label}>
                      <Paper elevation={0} sx={{ p: 0.8, bgcolor: 'action.hover', borderRadius: 2 }}>
                        <Typography variant="caption" display="block" color="text.secondary">{m.label}</Typography>
                        <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.78rem' }}>{m.value}</Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>

                {/* AI Score */}
                <Box sx={{ mb: 2, textAlign: 'left' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="text.secondary">AI Brand-Fit Score</Typography>
                    <Typography variant="caption" fontWeight={800} color={inf.score >= 90 ? 'success.main' : 'primary.main'}>{inf.score}/100</Typography>
                  </Box>
                  {scoreBar(inf.score)}
                </Box>

                {/* Niche */}
                <Chip label={inf.niche} size="small" variant="outlined" sx={{ mb: 2 }} />

                {/* Status */}
                <Chip
                  label={inf.status}
                  size="small"
                  color={inf.status === 'Active Partner' ? 'success' : inf.status === 'Negotiating' ? 'warning' : 'default'}
                  sx={{ mb: 2, fontWeight: 700, width: '100%' }}
                />

                {/* Est Rate */}
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>Est. Post Rate</Typography>
                <Typography variant="subtitle1" fontWeight={800} color="primary.main">{inf.estimatedPostRate}</Typography>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button variant="contained" size="small" fullWidth startIcon={<PersonAddIcon />}>Book</Button>
                  <Button variant="outlined" size="small" sx={{ minWidth: 0, px: 1 }}><MessageIcon /></Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Detail Dialog */}
      <Dialog open={!!selected} onClose={() => setSelected(null)} maxWidth="sm" fullWidth>
        {selected && (
          <>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar src={selected.avatar} sx={{ width: 54, height: 54 }} />
              <Box>
                <Typography variant="h6" fontWeight={800}>{selected.name}</Typography>
                <Typography variant="body2" color="text.secondary">{selected.handle}</Typography>
              </Box>
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Platform</Typography>
                  <Typography fontWeight={700}>{selected.platform}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Tier</Typography>
                  <Typography fontWeight={700}>{selected.tier}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Avg Views</Typography>
                  <Typography fontWeight={700}>{selected.avgViews}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Avg Likes</Typography>
                  <Typography fontWeight={700}>{selected.avgLikes}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>Audience Demographics</Typography>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                    <Typography variant="body2">Age Range: <strong>{selected.audienceDemo.age}</strong></Typography>
                    <Typography variant="body2">Gender Split: <strong>{selected.audienceDemo.gender}</strong></Typography>
                    <Typography variant="body2">Top Countries: <strong>{selected.audienceDemo.country}</strong></Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>Content Formats</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {selected.contentFormats.map((f) => <Chip key={f} label={f} size="small" variant="outlined" />)}
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>Past Brand Collaborations</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {selected.pastBrands.map((b) => <Chip key={b} label={b} size="small" color="secondary" variant="outlined" />)}
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Est. Post Rate</Typography>
                  <Typography fontWeight={800} color="primary.main">{selected.estimatedPostRate}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Est. CPM</Typography>
                  <Typography fontWeight={700}>{selected.estimatedCPM}</Typography>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelected(null)}>Close</Button>
              <Button variant="contained" startIcon={<PersonAddIcon />}>Book This Creator</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Influencers;
