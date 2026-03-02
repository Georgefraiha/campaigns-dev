import React from "react";
import {
  Box, Typography, Avatar, Chip, Button, Paper,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from "@mui/material";
import { customers, customerCampaignHistory, customerCrmContacts } from "../data/mockData";
import AddIcon from "@mui/icons-material/Add";
import BoltIcon from "@mui/icons-material/Bolt";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";

const budgeTierColors = { High: "success", Medium: "primary", Low: "warning" };

const Customers = () => {
  const navigate = useNavigate();

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 4, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Business Accounts</Typography>
          <Typography variant="body1" color="text.secondary">
            Manage brands, their historical campaigns, social data, and AI-generated campaign strategies
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />}>Add Business</Button>
      </Box>

      <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid", borderColor: "divider", overflow: "hidden" }}>
        <TableContainer>
          <Table sx={{ minWidth: 1100 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell sx={{ fontWeight: 700 }}>Business</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Industry</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Budget Tier</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Monthly Budget</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Campaigns</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Avg ROAS</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Markets</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>CRM Contacts</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customers.map((customer) => {
                const campaigns = customerCampaignHistory.filter((c) => c.customerId === customer.id);
                const crmContacts = customerCrmContacts.filter((row) => row.customerId === customer.id);
                const completed = campaigns.filter((c) => c.status === "Completed");
                const avgRoas = completed.length
                  ? (completed.reduce((sum, c) => sum + parseFloat(c.roas || 0), 0) / completed.length).toFixed(1)
                  : "-";

                return (
                  <TableRow
                    key={customer.id}
                    hover
                    sx={{
                      "& td": { py: 1.6, verticalAlign: "top" },
                      "&:last-child td": { borderBottom: 0 },
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar src={customer.logo} sx={{ width: 44, height: 44, borderRadius: 2 }} />
                        <Box>
                          <Typography fontWeight={700} lineHeight={1.2}>{customer.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{customer.website}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{customer.industry}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${customer.budget_tier} Budget`}
                        size="small"
                        color={budgeTierColors[customer.budget_tier] || "default"}
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        ${customer.monthlyBudget.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700}>{campaigns.length}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700}>
                        {avgRoas !== "-" ? `${avgRoas}x` : "-"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", maxWidth: 230 }}>
                        {customer.primaryMarkets.slice(0, 2).map((market) => (
                          <Chip key={market} label={market} size="small" />
                        ))}
                        {customer.primaryMarkets.length > 2 && (
                          <Chip label={`+${customer.primaryMarkets.length - 2}`} size="small" variant="outlined" />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700}>{crmContacts.length}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "inline-flex", gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          endIcon={<ArrowForwardIcon />}
                          onClick={() => navigate(`/customers/${customer.id}`)}
                        >
                          View
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<BoltIcon />}
                          onClick={() => navigate(`/create-campaign?customer=${customer.id}`)}
                        >
                          New Campaign
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default Customers;
