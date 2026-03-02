import React from "react";
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Link as MuiLink,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link, useNavigate, useParams } from "react-router-dom";
import { campaigns, competitorAds } from "../data/mockData";
import TuneIcon from "@mui/icons-material/Tune";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SmartToyIcon from "@mui/icons-material/SmartToy";

const trendData = [
  { day: "Mon", impressions: 9200, clicks: 430, conversions: 38 },
  { day: "Tue", impressions: 10100, clicks: 490, conversions: 43 },
  { day: "Wed", impressions: 9800, clicks: 470, conversions: 41 },
  { day: "Thu", impressions: 11400, clicks: 560, conversions: 49 },
  { day: "Fri", impressions: 12100, clicks: 615, conversions: 55 },
  { day: "Sat", impressions: 11000, clicks: 540, conversions: 50 },
  { day: "Sun", impressions: 12800, clicks: 670, conversions: 61 },
];

const channelData = [
  { channel: "Instagram", spend: 5200, roas: 4.6, ctr: 5.4 },
  { channel: "TikTok", spend: 3800, roas: 4.1, ctr: 4.9 },
  { channel: "YouTube", spend: 2100, roas: 3.5, ctr: 3.8 },
];

const creativeAssets = [
  {
    title: "Hook Reel - Product Reveal",
    image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&auto=format&fit=crop&q=60",
    ctr: "5.8%",
    cpa: "$14.90",
  },
  {
    title: "UGC Testimonial Clip",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=60",
    ctr: "4.9%",
    cpa: "$17.20",
  },
  {
    title: "Carousel - Benefits",
    image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&auto=format&fit=crop&q=60",
    ctr: "4.3%",
    cpa: "$19.10",
  },
];

const competitorComparison = [
  { metric: "Average CTR", ours: "5.4%", competitor: "4.1%", delta: "+1.3 pts" },
  { metric: "Hook Retention (3s)", ours: "72%", competitor: "64%", delta: "+8 pts" },
  { metric: "Estimated CPC", ours: "$0.88", competitor: "$1.06", delta: "-$0.18" },
  { metric: "Engagement Rate", ours: "6.2%", competitor: "5.0%", delta: "+1.2 pts" },
];

const aiAdvice = [
  "Shift 15-20% budget from underperforming YouTube placements into top-performing Instagram Reels windows.",
  "Duplicate top creative and run 3 hook variations to reduce fatigue in week 3.",
  "Use a stronger CTA in carousel variant two to improve lower-funnel conversion quality.",
];

const CampaignDetails = () => {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const campaign = campaigns.find((c) => c.id === parseInt(id, 10)) || campaigns[0];

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 1.5 }}>
        <MuiLink component={Link} underline="hover" color="inherit" to="/">
          Dashboard
        </MuiLink>
        <MuiLink component={Link} underline="hover" color="inherit" to="/campaigns">
          Campaigns
        </MuiLink>
        <Typography color="text.primary">{campaign.name}</Typography>
      </Breadcrumbs>

      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>
        Back
      </Button>

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            {campaign.name}
          </Typography>
          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
            <Chip label={campaign.status} color={campaign.status === "Active" ? "success" : "default"} />
            <Typography variant="body2" color="text.secondary">
              ID: #{campaign.id}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Budget: {campaign.budget}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Spent: {campaign.spent}
            </Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<TuneIcon />}>
          Optimize with AI
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Performance Overview
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={trendData}>
                    <defs>
                      <linearGradient id="impFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="day" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Area yAxisId="left" type="monotone" dataKey="impressions" stroke={theme.palette.primary.main} fill="url(#impFill)" />
                    <Line yAxisId="right" type="monotone" dataKey="clicks" stroke={theme.palette.secondary.main} strokeWidth={2.5} />
                    <Bar yAxisId="right" dataKey="conversions" fill="#42c98e" radius={[6, 6, 0, 0]} />
                  </ComposedChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Channel Efficiency
              </Typography>
              <Box sx={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={channelData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="channel" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="spend" fill={theme.palette.primary.main} radius={[8, 8, 0, 0]} />
                    <Bar dataKey="roas" fill={theme.palette.secondary.main} radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Creative Assets
              </Typography>
              <Grid container spacing={2}>
                {creativeAssets.map((asset) => (
                  <Grid item xs={12} sm={6} md={4} key={asset.title}>
                    <Card variant="outlined" sx={{ overflow: "hidden" }}>
                      <img src={asset.image} alt={asset.title} style={{ width: "100%", height: 160, objectFit: "cover" }} />
                      <Box sx={{ p: 1.25 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {asset.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          CTR {asset.ctr} | CPA {asset.cpa}
                        </Typography>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Competitor Post Comparison
              </Typography>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                {competitorAds.slice(0, 2).map((item) => (
                  <Grid item xs={12} md={6} key={item.id}>
                    <Card variant="outlined">
                      <img src={item.image} alt={item.brand} style={{ width: "100%", height: 140, objectFit: "cover" }} />
                      <Box sx={{ p: 1.25 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {item.brand}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.platform} | {item.type}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.75 }}>
                          {item.ai_analysis}
                        </Typography>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Metric</TableCell>
                      <TableCell>Our Campaign</TableCell>
                      <TableCell>Competitor Avg</TableCell>
                      <TableCell>Delta</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {competitorComparison.map((row) => (
                      <TableRow key={row.metric}>
                        <TableCell>{row.metric}</TableCell>
                        <TableCell>{row.ours}</TableCell>
                        <TableCell>{row.competitor}</TableCell>
                        <TableCell>
                          <Chip
                            label={row.delta}
                            size="small"
                            color={row.delta.startsWith("+") ? "success" : "warning"}
                            variant="outlined"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                <SmartToyIcon sx={{ mr: 1 }} color="primary" />
                AI Analysis
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Predicted next 7-day reach: <strong>84K</strong>
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Estimated conversion uplift with optimization: <strong>+14%</strong>
              </Typography>
              <Typography variant="body2">Current fatigue risk: <strong>Medium</strong></Typography>
            </CardContent>
          </Card>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>
                AI Advice
              </Typography>
              {aiAdvice.map((item) => (
                <Typography key={item} variant="body2" sx={{ mb: 1 }}>
                  - {item}
                </Typography>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>
                Platform Breakdown
              </Typography>
              {channelData.map((item) => (
                <Box key={item.channel} sx={{ display: "flex", justifyContent: "space-between", py: 0.8 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Avatar sx={{ width: 28, height: 28 }}>{item.channel[0]}</Avatar>
                    <Typography variant="body2">{item.channel}</Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={700}>
                    ROAS {item.roas}
                  </Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CampaignDetails;
