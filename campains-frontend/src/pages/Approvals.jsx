import React, { useState } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, Avatar, Grid, useTheme, Card, CardContent,
  TextField, Divider
} from '@mui/material';
import { approvals, influencers, campaigns } from '../data/mockData';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const statusColor = (s) => {
  if (s === 'Approved') return 'success';
  if (s === 'Pending Review') return 'warning';
  if (s === 'Changes Requested') return 'error';
  return 'default';
};

const Approvals = () => {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');
  const [feedback, setFeedback] = useState('');

  const filtered = filter === 'All'
    ? approvals
    : approvals.filter(a => a.status === filter);

  const pending = approvals.filter(a => a.status === 'Pending Review').length;
  const changes = approvals.filter(a => a.status === 'Changes Requested').length;
  const approved = approvals.filter(a => a.status === 'Approved').length;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold">Content Approvals</Typography>
        <Typography variant="body1" color="text.secondary">
          Review, approve, or request changes on influencer content before it goes live
        </Typography>
      </Box>

      {/* Summary Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Pending Review', value: pending, color: '#f59e0b', status: 'Pending Review' },
          { label: 'Changes Requested', value: changes, color: '#ef4444', status: 'Changes Requested' },
          { label: 'Approved', value: approved, color: '#10b981', status: 'Approved' },
          { label: 'Total', value: approvals.length, color: '#6366f1', status: 'All' },
        ].map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.label}>
            <Card
              sx={{
                cursor: 'pointer', position: 'relative', overflow: 'hidden',
                border: filter === stat.status ? `2px solid ${stat.color}` : undefined,
              }}
              onClick={() => setFilter(stat.status)}
            >
              <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, bgcolor: stat.color }} />
              <CardContent sx={{ pt: 2.5 }}>
                <Typography variant="body2" color="text.secondary" fontWeight={600}>{stat.label}</Typography>
                <Typography variant="h3" fontWeight={800} sx={{ my: 0.5 }}>{stat.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filter Chips */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        {['All', 'Pending Review', 'Changes Requested', 'Approved'].map((s) => (
          <Chip
            key={s}
            label={s}
            size="small"
            onClick={() => setFilter(s)}
            color={filter === s ? 'primary' : 'default'}
            variant={filter === s ? 'filled' : 'outlined'}
            sx={{ cursor: 'pointer', fontWeight: 700 }}
          />
        ))}
      </Box>

      <TableContainer component={Paper} elevation={0}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Content Title</TableCell>
              <TableCell>Creator</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Campaign</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Notes</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((row) => {
              const inf = influencers.find(i => i.name === row.influencer);
              const camp = campaigns.find(c => c.id === row.campaignId);
              return (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Typography fontWeight={700} variant="body2">{row.title}</Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar src={inf?.avatar} sx={{ width: 28, height: 28 }} />
                      <Typography variant="body2">{row.influencer}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell><Chip label={row.type} size="small" variant="outlined" /></TableCell>
                  <TableCell>
                    {camp ? (
                      <Typography variant="body2" color="text.secondary">{camp.name}</Typography>
                    ) : '-'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.status}
                      color={statusColor(row.status)}
                      size="small"
                      icon={row.status === 'Changes Requested' ? <WarningAmberIcon fontSize="inherit" /> : undefined}
                      sx={{ fontWeight: 700 }}
                    />
                  </TableCell>
                  <TableCell>{row.date}</TableCell>
                  <TableCell>
                    {row.notes ? (
                      <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 180, display: 'block' }}>{row.notes}</Typography>
                    ) : '-'}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => { setSelected(row); setFeedback(''); setOpen(true); }}
                      color="primary"
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Review Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        {selected && (
          <>
            <DialogTitle>
              <Typography variant="h6" fontWeight={700}>{selected.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                Submitted by {selected.influencer} · {selected.date}
              </Typography>
            </DialogTitle>
            <DialogContent>
              {/* Content Preview */}
              <Box sx={{
                width: '100%', height: 200, borderRadius: 3, mb: 2, display: 'flex',
                alignItems: 'center', justifyContent: 'center', bgcolor: 'action.hover',
                border: `2px dashed ${theme.palette.divider}`,
              }}>
                <Typography color="text.secondary" variant="body2">
                  [{selected.type} Preview — Content would load here]
                </Typography>
              </Box>

              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Content Type</Typography>
                  <Typography fontWeight={700}>{selected.type}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Current Status</Typography>
                  <Chip label={selected.status} size="small" color={statusColor(selected.status)} sx={{ mt: 0.3 }} />
                </Grid>
                {selected.notes && (
                  <Grid item xs={12}>
                    <Box sx={{ p: 1.5, bgcolor: 'warning.light', borderRadius: 2 }}>
                      <Typography variant="caption" fontWeight={700}>Existing Note:</Typography>
                      <Typography variant="body2">{selected.notes}</Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>

              <Divider sx={{ mb: 2 }} />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Feedback / Change Request Notes"
                placeholder="Add your review notes here..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </DialogContent>
            <DialogActions sx={{ gap: 1 }}>
              <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
              <Button
                variant="outlined"
                color="warning"
                startIcon={<EditIcon />}
                onClick={() => setOpen(false)}
              >
                Request Changes
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<CancelIcon />}
                onClick={() => setOpen(false)}
              >
                Reject
              </Button>
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleIcon />}
                onClick={() => setOpen(false)}
              >
                Approve
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Approvals;
