import React, { useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Chip, Avatar, Select,
  FormControl, InputLabel, MenuItem, Paper, LinearProgress, Divider, useTheme
} from '@mui/material';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { customers, socialMediaData } from '../data/mockData';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import TagIcon from '@mui/icons-material/Tag';
import VisibilityIcon from '@mui/icons-material/Visibility';

const platformColors = {
  Instagram: '#e1306c',
  TikTok: '#010101',
  YouTube: '#ff0000',
  LinkedIn: '#0a66c2',
  X: '#14171a',
  Facebook: '#1877f2',
  Snapchat: '#fffc00',
};

const platformBg = {
  Instagram: 'linear-gradient(135deg,#f58529,#dd2a7b,#8134af)',
  TikTok: 'linear-gradient(135deg,#010101,#69c9d0)',
  YouTube: 'linear-gradient(135deg,#ff0000,#ff6b6b)',
  LinkedIn: 'linear-gradient(135deg,#0a66c2,#0e8ac8)',
  X: 'linear-gradient(135deg,#14171a,#536471)',
  Facebook: 'linear-gradient(135deg,#1877f2,#42a5f5)',
  Snapchat: 'linear-gradient(135deg,#fffc00,#f7971e)',
};

const SocialIntelligence = () => {
  const theme = useTheme();
  const [selectedBusiness, setSelectedBusiness] = useState(customers[0].id);
  const business = customers.find((c) => c.id === selectedBusiness);
  const data = socialMediaData[selectedBusiness];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Social Media Intelligence</Typography>
          <Typography variant="body1" color="text.secondary">
            Real-time social data, audience growth, sentiment analysis and platform performance
          </Typography>
        </Box>
        <FormControl sx={{ minWidth: 220 }} size="small">
          <InputLabel>Select Business</InputLabel>
          <Select
            value={selectedBusiness}
            label="Select Business"
            onChange={(e) => setSelectedBusiness(e.target.value)}
          >
            {customers.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Avatar src={c.logo} sx={{ width: 24, height: 24 }} />
                  {c.name}
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Business Header Card */}
      <Card sx={{ mb: 3, background: theme.palette.mode === 'dark'
        ? 'linear-gradient(135deg, rgba(92,200,255,0.12), rgba(246,177,61,0.08))'
        : 'linear-gradient(135deg, rgba(15,108,189,0.08), rgba(183,106,0,0.06))',
        border: `1px solid ${theme.palette.divider}` }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Avatar src={business?.logo} sx={{ width: 70, height: 70, borderRadius: 3, boxShadow: 4 }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" fontWeight={800}>{business?.name}</Typography>
            <Typography color="text.secondary">{business?.industry} · {business?.primaryMarkets?.join(', ')}</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {business?.socialHandles && Object.entries(business.socialHandles).map(([platform, handle]) => (
              <Chip
                key={platform}
                label={handle}
                size="small"
                sx={{ background: platformColors[platform.charAt(0).toUpperCase() + platform.slice(1)] || '#888', color: '#fff', fontWeight: 700 }}
              />
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* Platform Cards */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Platform Performance</Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {data?.platforms.map((platform) => (
          <Grid item xs={12} sm={6} md={4} key={platform.name}>
            <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
              <Box
                sx={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 6,
                  background: platformBg[platform.name] || '#888',
                }}
              />
              <CardContent sx={{ pt: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Box>
                    <Typography variant="h6" fontWeight={700}>{platform.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{platform.followers} followers</Typography>
                  </Box>
                  <Chip
                    label={platform.growth}
                    size="small"
                    icon={<TrendingUpIcon fontSize="inherit" />}
                    color="success"
                    variant="outlined"
                    sx={{ fontWeight: 700 }}
                  />
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">Avg Engagement</Typography>
                    <Typography variant="caption" fontWeight={700} color="primary.main">{platform.avgEngagement}</Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={parseFloat(platform.avgEngagement)}
                    sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover' }}
                  />
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <VisibilityIcon fontSize="small" sx={{ color: 'text.secondary', mt: 0.2 }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Top Post</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.8rem' }}>{platform.topPost}</Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <AccessTimeIcon fontSize="small" sx={{ color: 'text.secondary', mt: 0.2 }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">Best Time to Post</Typography>
                    <Typography variant="body2" fontWeight={700} color="warning.main">{platform.bestTime}</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ height: 380 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Audience Growth (6 Months)</Typography>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.audienceGrowthData}>
                  <defs>
                    <linearGradient id="followerGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                  <XAxis dataKey="month" stroke={theme.palette.text.secondary} />
                  <YAxis stroke={theme.palette.text.secondary} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                  <Tooltip
                    contentStyle={{ background: theme.palette.background.paper, border: 'none', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                    formatter={(v) => [`${(v / 1000).toFixed(1)}K followers`]}
                  />
                  <Area type="monotone" dataKey="followers" name="Total Followers" stroke={theme.palette.primary.main} strokeWidth={3} fill="url(#followerGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: 380 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <SentimentSatisfiedAltIcon color="success" />
                <Typography variant="h6" fontWeight={700}>Sentiment & Hashtags</Typography>
              </Box>

              <Paper elevation={0} sx={{
                p: 2, mb: 3, borderRadius: 3,
                background: theme.palette.mode === 'dark' ? 'rgba(59,207,142,0.12)' : 'rgba(18,138,83,0.06)',
                border: `1px solid ${theme.palette.success.main}40`
              }}>
                <Typography variant="caption" color="text.secondary">Overall Sentiment</Typography>
                <Typography variant="h6" fontWeight={800} color="success.main">{data?.overallSentiment}</Typography>
              </Paper>

              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                <TagIcon fontSize="inherit" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                Top Performing Hashtags
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {data?.topHashtags.map((tag, i) => (
                  <Chip
                    key={i}
                    label={tag}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      bgcolor: i === 0
                        ? 'primary.main' : i === 1
                        ? 'secondary.main' : 'default',
                      color: i < 2 ? '#fff' : 'text.primary',
                    }}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SocialIntelligence;
