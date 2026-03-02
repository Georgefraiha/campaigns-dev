import React, { useState } from "react";
import {
  Box, Breadcrumbs, Button, Card, CardContent, Chip, Grid, LinearProgress,
  Link as MuiLink, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Typography, Avatar, Paper, useTheme, TextField, InputAdornment
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SearchIcon from "@mui/icons-material/Search";
import { Link, useNavigate } from "react-router-dom";
import { campaigns, customers } from "../data/mockData";

const toCurrency = (value) => Number(String(value).replace(/[^0-9.-]+/g, "") || 0);

const statusColor = (status) => {
  if (status === "Active") return "success";
  if (status === "Completed") return "info";
  if (status === "Planning") return "primary";
  if (status === "Draft") return "warning";
  return "default";
};

const Campaigns = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const filtered = campaigns.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const activeCount = campaigns.filter((c) => c.status === "Active").length;
  const totalBudget = campaigns.reduce((s, c) => s + toCurrency(c.budget), 0);
  const totalSpent = campaigns.reduce((s, c) => s + toCurrency(c.spent), 0);
  const spentPct = Math.round(totalSpent / totalBudget * 100);

  const kpis = [
    { label: "Active Campaigns", value: activeCount, sub: `${campaigns.length} total`, color: "#6366f1" },
    { label: "Total Budget", value: `$${totalBudget.toLocaleString()}`, sub: "Across all businesses", color: "#ec4899" },
    { label: "Budget Spent", value: `$${totalSpent.toLocaleString()}`, sub: `${spentPct}% utilization`, color: "#10b981" },
    { label: "Avg. ROAS", value: "4.7x", sub: "Completed campaigns", color: "#f59e0b" },
  ];

  const statuses = ["All", "Active", "Planning", "Draft", "Completed"];

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <MuiLink component={Link} underline="hover" color="inherit" to="/">Dashboard</MuiLink>
        <Typography color="text.primary">Campaigns</Typography>
      </Breadcrumbs>

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">All Campaigns</Typography>
          <Typography color="text.secondary">Track active initiatives, budgets, performance, and multi-business campaigns.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate("/create-campaign")} size="large">
          New Campaign
        </Button>
      </Box>

      {/* KPIs */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {kpis.map((kpi) => (
          <Grid item xs={12} sm={6} lg={3} key={kpi.label}>
            <Card sx={{ position: "relative", overflow: "hidden" }}>
              <Box sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, bgcolor: kpi.color }} />
              <Box sx={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle at top right, ${kpi.color}25, transparent)` }} />
              <CardContent sx={{ pt: 2.5 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: "0.06em" }}>{kpi.label}</Typography>
                <Typography variant="h4" fontWeight={800} sx={{ my: 0.5 }}>{kpi.value}</Typography>
                <Typography variant="caption" color="text.secondary">{kpi.sub}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filters */}
      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap", alignItems: "center" }}>
        <TextField
          size="small"
          placeholder="Search campaigns..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          sx={{ width: 260 }}
        />
        <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
          {statuses.map((s) => (
            <Chip key={s} label={s} size="small" onClick={() => setFilterStatus(s)}
              color={filterStatus === s ? "primary" : "default"}
              variant={filterStatus === s ? "filled" : "outlined"}
              sx={{ cursor: "pointer", fontWeight: 700 }}
            />
          ))}
        </Box>
      </Box>

      {/* Campaign Table */}
      <TableContainer component={Card}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Campaign</TableCell>
              <TableCell>Business</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Platforms</TableCell>
              <TableCell>Reach</TableCell>
              <TableCell>Leads</TableCell>
              <TableCell>ROAS</TableCell>
              <TableCell>Budget / Spent</TableCell>
              <TableCell>Progress</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((campaign) => {
              const biz = customers.find((c) => c.id === campaign.customerId);
              return (
                <TableRow key={campaign.id} hover>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 40, height: 40, borderRadius: 2, flexShrink: 0,
                          backgroundImage: `url(${campaign.image})`,
                          backgroundSize: "cover", backgroundPosition: "center",
                        }}
                      />
                      <Box>
                        <Typography fontWeight={700} variant="body2">{campaign.name}</Typography>
                        <Typography variant="caption" color="text.secondary">#{campaign.id}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar src={biz?.logo} sx={{ width: 24, height: 24 }} />
                      <Typography variant="body2">{biz?.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell><Chip label={campaign.type} size="small" variant="outlined" /></TableCell>
                  <TableCell><Chip label={campaign.status} color={statusColor(campaign.status)} size="small" sx={{ fontWeight: 700 }} /></TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.4 }}>
                      {campaign.platform.slice(0, 2).map((p) => <Chip key={p} label={p} size="small" variant="outlined" sx={{ fontSize: "0.7rem" }} />)}
                      {campaign.platform.length > 2 && <Chip label={`+${campaign.platform.length - 2}`} size="small" />}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={700}>{campaign.reach || "-"}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={700}>{campaign.leads > 0 ? campaign.leads.toLocaleString() : "-"}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={700} color={parseFloat(campaign.roas) >= 4 ? "success.main" : "text.primary"}>
                      {campaign.roas !== "-" ? `${campaign.roas}x` : "-"}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ minWidth: 140 }}>
                    <Typography variant="caption" color="text.secondary">{campaign.spent} / {campaign.budget}</Typography>
                  </TableCell>
                  <TableCell sx={{ minWidth: 140 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box sx={{ flex: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={campaign.progress}
                          color={campaign.progress === 100 ? "success" : "primary"}
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                      </Box>
                      <Typography variant="caption" fontWeight={700} sx={{ minWidth: 32 }}>{campaign.progress}%</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="text" endIcon={<ArrowForwardIcon />} onClick={() => navigate(`/campaigns/${campaign.id}`)}>
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Campaigns;
