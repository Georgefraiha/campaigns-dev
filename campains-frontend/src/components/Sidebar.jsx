import React from "react";
import {
  Box, Divider, Drawer, IconButton, List, ListItemButton,
  ListItemIcon, ListItemText, Typography, useTheme, Chip,
} from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import DashboardIcon from "@mui/icons-material/Dashboard";
import CampaignIcon from "@mui/icons-material/Campaign";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import SettingsIcon from "@mui/icons-material/Settings";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import CompareIcon from "@mui/icons-material/Compare";
import CloseIcon from "@mui/icons-material/Close";
import HandshakeIcon from "@mui/icons-material/Handshake";
import SignalCellularAltIcon from "@mui/icons-material/SignalCellularAlt";
import { SIDEBAR_OPEN_WIDTH } from "./Layout";

const menuSections = [
  {
    label: "Main",
    items: [
      { text: "Dashboard", icon: <DashboardIcon />, path: "/" },
      { text: "Campaigns", icon: <CampaignIcon />, path: "/campaigns", badge: "14" },
      { text: "Businesses", icon: <BusinessCenterIcon />, path: "/customers" },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { text: "Competitor Intel", icon: <CompareIcon />, path: "/competitors" },
      { text: "Social Media", icon: <SignalCellularAltIcon />, path: "/social-intelligence" },
      { text: "Analytics", icon: <AutoGraphIcon />, path: "/analytics" },
    ],
  },
  {
    label: "Creators",
    items: [
      { text: "Influencer Discovery", icon: <PeopleAltIcon />, path: "/influencers" },
      { text: "Influencer Campaigns", icon: <HandshakeIcon />, path: "/influencer-campaigns", badge: "4" },
    ],
  },
  {
    label: "Workflow",
    items: [
      { text: "Content Calendar", icon: <CalendarMonthIcon />, path: "/calendar" },
      { text: "Approvals", icon: <CheckCircleIcon />, path: "/approvals", badge: "5" },
      { text: "Settings", icon: <SettingsIcon />, path: "/settings" },
    ],
  },
];

const Sidebar = ({ open, setOpen, isMobile }) => {
  const theme = useTheme();
  const location = useLocation();

  const isActive = (item) =>
    location.pathname === item.path ||
    (item.path !== "/" && location.pathname.startsWith(item.path));

  return (
    <Drawer
      variant={isMobile ? "temporary" : "persistent"}
      anchor="left"
      open={open}
      onClose={() => setOpen(false)}
      sx={{
        width: SIDEBAR_OPEN_WIDTH,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: SIDEBAR_OPEN_WIDTH,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      {/* Logo */}
      <Box sx={{ px: 2.5, py: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{
              width: 32, height: 32, borderRadius: 2,
              background: 'linear-gradient(135deg, #5cc8ff, #6366f1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <CampaignIcon sx={{ color: '#fff', fontSize: 18 }} />
            </Box>
            <Typography variant="h6" fontWeight={800} sx={{ fontFamily: '"Sora", "Manrope", sans-serif', letterSpacing: '-0.02em' }}>
              CampaignIQ
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: "text.secondary", pl: 0.5 }}>
            Multi-Business Platform
          </Typography>
        </Box>
        {isMobile && (
          <IconButton onClick={() => setOpen(false)} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      <Divider />

      {/* Nav Sections */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, pt: 1 }}>
        {menuSections.map((section) => (
          <Box key={section.label} sx={{ mb: 1.5 }}>
            <Typography
              variant="overline"
              sx={{
                px: 1.5, py: 0.5, display: 'block',
                color: 'text.disabled', fontSize: '0.67rem',
                letterSpacing: '0.1em', fontWeight: 700,
              }}
            >
              {section.label}
            </Typography>
            <List disablePadding>
              {section.items.map((item) => {
                const active = isActive(item);
                return (
                  <ListItemButton
                    key={item.text}
                    component={Link}
                    to={item.path}
                    onClick={() => isMobile && setOpen(false)}
                    sx={{
                      borderRadius: 2.5, mb: 0.4, px: 1.5, py: 0.9,
                      color: active ? "primary.main" : "text.secondary",
                      backgroundColor: active
                        ? theme.palette.mode === "dark"
                          ? "rgba(92, 200, 255, 0.16)"
                          : "rgba(15, 108, 189, 0.1)"
                        : "transparent",
                      "&:hover": {
                        backgroundColor:
                          theme.palette.mode === "dark"
                            ? "rgba(160, 201, 233, 0.1)"
                            : "rgba(20, 78, 124, 0.07)",
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 34, color: active ? "primary.main" : "text.secondary" }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{ fontWeight: active ? 700 : 600, fontSize: "0.88rem" }}
                    />
                    {item.badge && (
                      <Chip
                        label={item.badge}
                        size="small"
                        color={active ? "primary" : "default"}
                        sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, minWidth: 28 }}
                      />
                    )}
                  </ListItemButton>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      {/* Footer */}
      <Divider />
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main', flexShrink: 0 }} />
        <Typography variant="caption" color="text.secondary">AI Engine: Active</Typography>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
