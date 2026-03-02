import React, { useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Chip, Avatar, Button,
  Paper, Tabs, Tab, TextField, InputAdornment, LinearProgress,
  Divider, Dialog, DialogTitle, DialogContent, DialogActions, Table,
  TableHead, TableRow, TableCell, TableBody, TableContainer, useTheme
} from '@mui/material';
import { competitorAds, competitorAccounts, inspirationAds, customers } from '../data/mockData';
import SearchIcon from '@mui/icons-material/Search';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CompareIcon from '@mui/icons-material/Compare';
import StarIcon from '@mui/icons-material/Star';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const performanceColor = { 'Very High': 'success', 'High': 'primary', 'Medium': 'warning', 'Low': 'default' };

const industryFilter = ['All', 'Beauty', 'SaaS', 'Food & Beverage', 'Sports & Fitness'];

const Competitors = () => {
  const theme = useTheme();
  const [tab, setTab] = useState(0);
  const [industry, setIndustry] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filteredAccounts = competitorAccounts.filter((a) => {
    const matchIndustry = industry === 'All' || a.industry === industry;
    const matchSearch = a.brand.toLowerCase().includes(search.toLowerCase()) ||
      a.handle.toLowerCase().includes(search.toLowerCase());
    return matchIndustry && matchSearch;
  });

  const filteredAds = competitorAds.filter((a) => {
    return industry === 'All' || a.industry === industry;
  });

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Competitive Intelligence</Typography>
          <Typography variant="body1" color="text.secondary">
            Track competitor strategies, scrape ad creatives, and discover content gaps with AI analysis
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />}>Add Competitor</Button>
      </Box>

      {/* Filter Bar */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          size="small"
          placeholder="Search competitors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          sx={{ width: 260 }}
        />
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {industryFilter.map((f) => (
            <Chip
              key={f}
              label={f}
              size="small"
              onClick={() => setIndustry(f)}
              color={industry === f ? 'primary' : 'default'}
              variant={industry === f ? 'filled' : 'outlined'}
              sx={{ cursor: 'pointer', fontWeight: 700 }}
            />
          ))}
        </Box>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Competitor Accounts" icon={<CompareIcon />} iconPosition="start" />
        <Tab label="Ad Creative Scraper" icon={<SmartToyIcon />} iconPosition="start" />
        <Tab label="Inspiration Gallery" icon={<StarIcon />} iconPosition="start" />
      </Tabs>

      {/* Tab 0: Accounts Table */}
      {tab === 0 && (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Brand</TableCell>
                  <TableCell>Platform</TableCell>
                  <TableCell>Industry</TableCell>
                  <TableCell>Followers</TableCell>
                  <TableCell>Est. Engagement</TableCell>
                  <TableCell>Content Focus</TableCell>
                  <TableCell>Post Freq.</TableCell>
                  <TableCell>Ad Saturation</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAccounts.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell>
                      <Box>
                        <Typography fontWeight={700}>{c.brand}</Typography>
                        <Typography variant="caption" color="text.secondary">{c.handle}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label={c.platform} size="small" color="info" />
                    </TableCell>
                    <TableCell><Chip label={c.industry} size="small" variant="outlined" /></TableCell>
                    <TableCell fontWeight={700}>{c.followers}</TableCell>
                    <TableCell>
                      <Typography fontWeight={700} color="success.main">{c.estEngagement}</Typography>
                    </TableCell>
                    <TableCell>{c.focus}</TableCell>
                    <TableCell>{c.postFreq}</TableCell>
                    <TableCell>
                      <Chip
                        label={c.adSaturation}
                        size="small"
                        color={c.adSaturation === 'Very High' ? 'error' : c.adSaturation === 'High' ? 'warning' : c.adSaturation === 'Medium' ? 'info' : 'success'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Tab 1: Ad Creative Scraper */}
      {tab === 1 && (
        <Grid container spacing={3}>
          {filteredAds.map((ad) => (
            <Grid item xs={12} md={6} key={ad.id}>
              <Card sx={{ height: '100%' }}>
                <Box
                  sx={{
                    height: 220,
                    backgroundImage: `url(${ad.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative',
                  }}
                >
                  <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)' }} />
                  <Box sx={{ position: 'absolute', top: 12, left: 12 }}>
                    <Chip label={ad.brand} size="small" sx={{ bgcolor: 'rgba(0,0,0,0.7)', color: '#fff', backdropFilter: 'blur(8px)', fontWeight: 700 }} />
                  </Box>
                  <Box sx={{ position: 'absolute', bottom: 12, left: 12, right: 12, display: 'flex', gap: 1 }}>
                    <Chip label={ad.platform} size="small" color="info" />
                    <Chip label={ad.type} size="small" variant="outlined" sx={{ bgcolor: 'rgba(0,0,0,0.5)', color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }} />
                    <Chip label={ad.performance} size="small" color={performanceColor[ad.performance] || 'default'} sx={{ ml: 'auto' }} />
                  </Box>
                </Box>

                <CardContent>
                  {/* AI Analysis */}
                  <Paper elevation={0} sx={{
                    p: 2, mb: 2, borderRadius: 2, borderLeft: `3px solid ${theme.palette.primary.main}`,
                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(92,200,255,0.08)' : 'rgba(15,108,189,0.05)',
                  }}>
                    <Typography variant="caption" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.8, color: 'primary.main' }}>
                      <SmartToyIcon fontSize="inherit" /> AI Analysis
                    </Typography>
                    <Typography variant="body2" sx={{ lineHeight: 1.7 }}>{ad.ai_analysis}</Typography>
                  </Paper>

                  {/* Weakness / Opportunity */}
                  <Paper elevation={0} sx={{
                    p: 2, mb: 2, borderRadius: 2, borderLeft: `3px solid ${theme.palette.warning.main}`,
                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(244,189,85,0.08)' : 'rgba(176,109,0,0.05)',
                  }}>
                    <Typography variant="caption" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.8, color: 'warning.main' }}>
                      <WarningAmberIcon fontSize="inherit" /> Competitor Weakness (Your Opportunity)
                    </Typography>
                    <Typography variant="body2">{ad.weaknesses}</Typography>
                  </Paper>

                  {/* Stats */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                    <Chip label={`Avg Engagement: ${ad.engagementRate}`} size="small" color="success" variant="outlined" icon={<TrendingUpIcon fontSize="inherit" />} />
                    <Chip label={`Est. Monthly Spend: ${ad.estSpend}`} size="small" variant="outlined" />
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>Top Keywords:</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {ad.keywords.map((k, i) => (
                        <Chip key={i} label={k} size="small" sx={{ bgcolor: 'action.selected', fontSize: '0.72rem' }} />
                      ))}
                    </Box>
                  </Box>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<AutoAwesomeIcon />}
                    sx={{ mt: 2 }}
                  >
                    Create Better Version for My Client
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Tab 2: Inspiration Gallery */}
      {tab === 2 && (
        <Grid container spacing={3}>
          {inspirationAds.map((ad) => (
            <Grid item xs={12} md={6} key={ad.id}>
              <Card sx={{ height: '100%' }}>
                <Box
                  sx={{
                    height: 260,
                    backgroundImage: `url(${ad.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative',
                  }}
                >
                  <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent 50%)' }} />
                  <Box sx={{ position: 'absolute', top: 12, left: 12 }}>
                    <Chip label={ad.platform} size="small" color="info" sx={{ fontWeight: 700 }} />
                  </Box>
                  <Box sx={{ position: 'absolute', bottom: 12, left: 12 }}>
                    <Typography variant="h6" fontWeight={800} color="#fff">{ad.title}</Typography>
                  </Box>
                </Box>

                <CardContent>
                  {/* Stats */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                    {Object.entries(ad.stats).map(([k, v]) => (
                      <Chip key={k} label={`${k}: ${v}`} size="small" color="secondary" variant="outlined" sx={{ fontWeight: 600 }} />
                    ))}
                  </Box>

                  {/* AI Insight */}
                  <Paper elevation={0} sx={{
                    p: 2, mb: 2, borderRadius: 2, borderLeft: `3px solid ${theme.palette.primary.main}`,
                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(92,200,255,0.08)' : 'rgba(15,108,189,0.05)',
                  }}>
                    <Typography variant="caption" fontWeight={700} color="primary.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.8 }}>
                      <SmartToyIcon fontSize="inherit" /> AI Analysis
                    </Typography>
                    <Typography variant="body2" sx={{ lineHeight: 1.7 }}>{ad.ai_insight}</Typography>
                  </Paper>

                  {/* Actionable Idea */}
                  <Paper elevation={0} sx={{
                    p: 2, borderRadius: 2, borderLeft: `3px solid ${theme.palette.success.main}`,
                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(59,207,142,0.08)' : 'rgba(18,138,83,0.05)',
                  }}>
                    <Typography variant="caption" fontWeight={700} color="success.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.8 }}>
                      <LightbulbIcon fontSize="inherit" /> Actionable Idea for Your Campaign
                    </Typography>
                    <Typography variant="body2" sx={{ lineHeight: 1.7 }}>{ad.actionableIdea}</Typography>
                  </Paper>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Competitors;
