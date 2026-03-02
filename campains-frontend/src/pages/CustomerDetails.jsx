import React from "react";
import {
  Avatar, Box, Breadcrumbs, Button, Card, CardContent, Chip, Grid,
  Link as MuiLink, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Typography, Paper, LinearProgress, useTheme
} from "@mui/material";
import { Link, useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LanguageIcon from "@mui/icons-material/Language";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import {
  competitorAccounts, customerCampaignHistory, customerCrmContacts, customers, socialMediaData
} from "../data/mockData";

const statusColor = (status) => {
  if (status === "Active") return "success";
  if (status === "Completed") return "info";
  if (status === "Draft") return "warning";
  return "default";
};

const CustomerDetails = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { id } = useParams();
  const customer = customers.find((item) => item.id === Number(id));

  if (!customer) {
    return (
      <Box>
        <Typography variant="h5" sx={{ mb: 2 }}>Customer not found</Typography>
        <Button variant="contained" onClick={() => navigate("/customers")}>Back to Customers</Button>
      </Box>
    );
  }

  const campaigns = customerCampaignHistory.filter((item) => item.customerId === customer.id);
  const crmContacts = customerCrmContacts.filter((row) => row.customerId === customer.id);
  const socialData = socialMediaData[customer.id];

  const matchedCompetitors = competitorAccounts.filter((item) => {
    if (customer.industry === "Beauty") return ["LuxeSkin", "DermaPure"].includes(item.brand);
    if (customer.industry === "SaaS") return ["DevFlow", "StackPilot"].includes(item.brand);
    if (customer.industry === "Food & Beverage") return ["StreetEats", "BiteClub"].includes(item.brand);
    if (customer.industry === "Sports & Fitness") return ["IronPeak", "ZenMove"].includes(item.brand);
    return true;
  });

  const completedCampaigns = campaigns.filter(c => c.status === "Completed");
  const avgRoas = completedCampaigns.length
    ? (completedCampaigns.reduce((s, c) => s + parseFloat(c.roas || 0), 0) / completedCampaigns.length).toFixed(1)
    : "-";
  const totalSpent = campaigns.reduce((s, c) => s + parseFloat(c.spent.replace(/[$,]/g, "") || 0), 0);
  const totalLeads = campaigns.reduce((s, c) => s + (c.leads || 0), 0);

  const roasChartData = completedCampaigns.map(c => ({ name: c.name.split(" ").slice(0, 2).join(" "), roas: parseFloat(c.roas) }));

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 1.5 }}>
        <MuiLink component={Link} underline="hover" color="inherit" to="/">Dashboard</MuiLink>
        <MuiLink component={Link} underline="hover" color="inherit" to="/customers">Customers</MuiLink>
        <Typography color="text.primary">{customer.name}</Typography>
      </Breadcrumbs>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>Back</Button>

      {/* Hero Card */}
      <Card sx={{ mb: 3, position: 'relative', overflow: 'hidden' }}>
        <Box sx={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.04,
          background: 'radial-gradient(circle at top right, #6366f1 0%, transparent 60%)',
          pointerEvents: 'none',
        }} />
        <CardContent>
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap", mb: 3 }}>
            <Box sx={{ display: "flex", gap: 2.5, alignItems: 'center' }}>
              <Avatar src={customer.logo} sx={{ width: 80, height: 80, borderRadius: 3, boxShadow: 6 }} />
              <Box>
                <Typography variant="h4" fontWeight={800}>{customer.name}</Typography>
                <Typography color="text.secondary">{customer.industry}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <LanguageIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">{customer.website}</Typography>
                </Box>
              </Box>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<AutoAwesomeIcon />}
              onClick={() => navigate(`/create-campaign?customer=${customer.id}`)}
            >
              New Campaign for {customer.name}
            </Button>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={3}>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>Target Audience</Typography>
              <Typography variant="body1" fontWeight={700} sx={{ mt: 0.5 }}>{customer.audience}</Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>Brand Voice</Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.5 }}>
                {customer.voice.split(", ").map((v) => <Chip key={v} label={v} size="small" variant="outlined" />)}
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>Active Goals</Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.5 }}>
                {customer.goals.map((goal) => <Chip key={goal} label={goal} size="small" color="primary" variant="outlined" />)}
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>Primary Markets</Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.5 }}>
                {customer.primaryMarkets.map((m) => <Chip key={m} label={m} size="small" />)}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* KPI Row */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {[
          { label: "Avg. ROAS", value: `${avgRoas}x`, sub: "Across completed campaigns", color: "#10b981" },
          { label: "Total Spent", value: `$${totalSpent.toLocaleString()}`, sub: "All time", color: "#6366f1" },
          { label: "Total Leads", value: totalLeads.toLocaleString(), sub: "Generated across campaigns", color: "#ec4899" },
          { label: "Monthly Budget", value: `$${customer.monthlyBudget.toLocaleString()}`, sub: `${customer.budget_tier} tier`, color: "#f59e0b" },
        ].map((kpi) => (
          <Grid item xs={12} sm={6} md={3} key={kpi.label}>
            <Card sx={{ position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, bgcolor: kpi.color }} />
              <CardContent sx={{ pt: 2.5 }}>
                <Typography variant="body2" color="text.secondary" fontWeight={600}>{kpi.label}</Typography>
                <Typography variant="h4" fontWeight={800} sx={{ my: 0.5 }}>{kpi.value}</Typography>
                <Typography variant="caption" color="text.secondary">{kpi.sub}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts + Social */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {roasChartData.length > 0 && (
          <Grid item xs={12} md={8}>
            <Card sx={{ height: 300 }}>
              <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>ROAS by Campaign</Typography>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={roasChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="name" stroke={theme.palette.text.secondary} />
                    <YAxis stroke={theme.palette.text.secondary} domain={[0, 7]} />
                    <Tooltip contentStyle={{ background: theme.palette.background.paper, borderRadius: 12, border: 'none' }} />
                    <Bar dataKey="roas" name="ROAS" fill={theme.palette.primary.main} radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        )}
        {socialData && (
          <Grid item xs={12} md={4}>
            <Card sx={{ height: 300 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Social Snapshot</Typography>
                {socialData.platforms.map((p) => (
                  <Box key={p.name} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" fontWeight={700}>{p.name}</Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Typography variant="caption" fontWeight={700} color="primary.main">{p.followers}</Typography>
                        <Chip label={p.growth} size="small" color="success" icon={<TrendingUpIcon fontSize="inherit" />} sx={{ height: 18, fontSize: '0.65rem' }} />
                      </Box>
                    </Box>
                    <LinearProgress variant="determinate" value={parseFloat(p.avgEngagement) * 8} sx={{ height: 5, borderRadius: 3 }} />
                    <Typography variant="caption" color="text.secondary">{p.avgEngagement} avg engagement</Typography>
                  </Box>
                ))}
                <Typography variant="caption" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'success.main' }}>
                  Sentiment: {socialData.overallSentiment}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Campaign History */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight={700}>Campaign History</Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={<AutoAwesomeIcon />}
              onClick={() => navigate(`/create-campaign?customer=${customer.id}`)}
            >
              Launch New Campaign
            </Button>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Campaign</TableCell>
                  <TableCell>Period</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Budget</TableCell>
                  <TableCell>Spent</TableCell>
                  <TableCell>Reach</TableCell>
                  <TableCell>Leads</TableCell>
                  <TableCell>ROAS</TableCell>
                  <TableCell>Best Platform</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {campaigns.map((campaign) => (
                  <TableRow key={campaign.id} hover>
                    <TableCell fontWeight={700}><Typography fontWeight={700} variant="body2">{campaign.name}</Typography></TableCell>
                    <TableCell>{campaign.period}</TableCell>
                    <TableCell><Chip size="small" label={campaign.status} color={statusColor(campaign.status)} /></TableCell>
                    <TableCell>{campaign.budget}</TableCell>
                    <TableCell>{campaign.spent}</TableCell>
                    <TableCell>{campaign.reach}</TableCell>
                    <TableCell>{campaign.leads > 0 ? campaign.leads.toLocaleString() : "-"}</TableCell>
                    <TableCell>
                      <Typography fontWeight={700} color={parseFloat(campaign.roas) >= 4 ? 'success.main' : 'text.primary'}>
                        {campaign.roas !== "-" ? `${campaign.roas}x` : "-"}
                      </Typography>
                    </TableCell>
                    <TableCell>{campaign.bestPlatform}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            CRM Contacts for Personalization
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Tier</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Preferred Channel</TableCell>
                  <TableCell>Next Best Offer</TableCell>
                  <TableCell>Code</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {crmContacts.map((contact) => (
                  <TableRow key={contact.id} hover>
                    <TableCell>{contact.firstName} {contact.lastName}</TableCell>
                    <TableCell><Chip size="small" label={contact.loyaltyTier} color="primary" variant="outlined" /></TableCell>
                    <TableCell>{contact.city}, {contact.country}</TableCell>
                    <TableCell>{contact.preferredChannel}</TableCell>
                    <TableCell>{contact.nextBestOffer}</TableCell>
                    <TableCell>{contact.personalizedCode}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Competitors */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Relevant Competitors</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Brand</TableCell>
                  <TableCell>Handle</TableCell>
                  <TableCell>Platform</TableCell>
                  <TableCell>Followers</TableCell>
                  <TableCell>Est. Engagement</TableCell>
                  <TableCell>Content Focus</TableCell>
                  <TableCell>Ad Saturation</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {matchedCompetitors.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell fontWeight={700}><Typography fontWeight={700} variant="body2">{c.brand}</Typography></TableCell>
                    <TableCell>{c.handle}</TableCell>
                    <TableCell><Chip label={c.platform} size="small" color="info" /></TableCell>
                    <TableCell>{c.followers}</TableCell>
                    <TableCell><Typography color="success.main" fontWeight={700}>{c.estEngagement}</Typography></TableCell>
                    <TableCell>{c.focus}</TableCell>
                    <TableCell>
                      <Chip label={c.adSaturation} size="small"
                        color={c.adSaturation === 'Very High' ? 'error' : c.adSaturation === 'High' ? 'warning' : 'default'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Button
            variant="text"
            sx={{ mt: 2 }}
            onClick={() => navigate("/competitors")}
          >
            View Full Competitor Intelligence →
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CustomerDetails;
