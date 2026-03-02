import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, FormControl, Grid,
  InputLabel, LinearProgress, MenuItem, Select, Step, StepLabel,
  Stepper, TextField, Typography, Paper, Divider, Avatar, useTheme,
  Stack, Slider, FormControlLabel, Switch
} from "@mui/material";
import { useNavigate, useSearchParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import GroupsIcon from "@mui/icons-material/Groups";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import VideoCameraBackIcon from "@mui/icons-material/VideoCameraBack";
import DownloadIcon from "@mui/icons-material/Download";
import RecordVoiceOverIcon from "@mui/icons-material/RecordVoiceOver";
import { Player } from "@remotion/player";
import {
  aiAssistanceIdeas, campaignTemplates, customers, customerCrmContacts,
  socialPlatformAdIdeas, influencers, influencerStrategyIdeas
} from "../data/mockData";
import CrmPersonalizedVideo from "../remotion/CrmPersonalizedVideo";

const steps = ["Campaign Brief", "AI Strategy Analysis", "Influencer Plan", "Launch"];
const REMOTION_FPS = 30;
const MIN_VIDEO_SECONDS = 65;
const TTS_API_BASE = import.meta.env.VITE_TTS_API_BASE || "";

const scoreColor = (score) => {
  if (score >= 80) return "success";
  if (score >= 60) return "warning";
  return "error";
};

const buildMockAnalysis = (selectedCustomer, formData) => {
  if (!selectedCustomer || !formData.goal || !formData.budget) return null;
  const budget = Number(formData.budget);
  const confidenceBase = selectedCustomer.budget_tier === "High" ? 84 : selectedCustomer.budget_tier === "Medium" ? 76 : 68;
  const confidence = Math.min(97, confidenceBase + (budget > 20000 ? 9 : budget > 10000 ? 5 : 2));
  const riskScore = budget < 5000 ? 70 : budget < 12000 ? 52 : 34;
  const expectedReach = Math.round((budget / 1.6) * (selectedCustomer.budget_tier === "High" ? 3.4 : 2.6));
  const expectedLeads = Math.max(42, Math.round(expectedReach * 0.01));
  const roas = (3.2 + (confidence - 70) * 0.04).toFixed(1);

  const advice = [
    `Prioritize ${selectedCustomer.goals[0]} with high-frequency creatives during the first 10 days.`,
    `Split budget 60/25/15 across paid social, creator fees, and creative production.`,
    `Use ${selectedCustomer.voice.split(",")[0].toLowerCase()} messaging in first-touch ads for stronger brand recall.`,
    `Retarget engaged audiences at day 7 with testimonial or UGC content to close conversions.`,
  ];

  const risks = [
    "Audience fatigue risk after day 12 if the same visual hook is reused across all placements.",
    "Conversion quality can drop if CTA is optimized for clicks only — track downstream actions.",
    budget < 7000
      ? "Budget may be too narrow for stable A/B testing across multiple channels."
      : "Cross-channel attribution may become noisy without weekly calibration.",
  ];

  return {
    confidence, riskScore, expectedReach: expectedReach.toLocaleString(),
    expectedLeads: expectedLeads.toLocaleString(), roas,
    budgetPlan: {
      paidSocial: `${Math.round(budget * 0.6).toLocaleString()} USD`,
      creators: `${Math.round(budget * 0.25).toLocaleString()} USD`,
      creativeOps: `${Math.round(budget * 0.15).toLocaleString()} USD`,
    },
    advice, risks,
    suggestedTemplate: campaignTemplates[
      selectedCustomer.industry === "SaaS" ? 1
        : formData.goal.toLowerCase().includes("seasonal") ? 2
        : 0
    ],
  };
};

const CreateCampaign = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const customerId = searchParams.get("customer");
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    customer: customerId || "",
    goal: "",
    budget: "",
    timeline: "30",
    template: null,
    notes: "",
    selectedInfluencers: [],
  });
  const [campaignOutputType, setCampaignOutputType] = useState("standard");
  const [selectedCrmContactId, setSelectedCrmContactId] = useState("");
  const [baseVideoFile, setBaseVideoFile] = useState(null);
  const [baseVideoUrl, setBaseVideoUrl] = useState("");
  const [sourceVideoDurationSec, setSourceVideoDurationSec] = useState(0);
  const [backgroundAudioFile, setBackgroundAudioFile] = useState(null);
  const [backgroundAudioUrl, setBackgroundAudioUrl] = useState("");
  const [audioVolume, setAudioVolume] = useState(75);
  const [audioMode, setAudioMode] = useState("apiTts");
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState("");
  const [generatedAudioName, setGeneratedAudioName] = useState("");
  const [generatedWordTimings, setGeneratedWordTimings] = useState([]);
  const [generatedTimingMode, setGeneratedTimingMode] = useState("");
  const [ttsError, setTtsError] = useState("");
  const [isGeneratingTts, setIsGeneratingTts] = useState(false);
  const [ttsConfig, setTtsConfig] = useState({
    provider: "kokoro",
    voice: "af_heart",
    speed: 1,
    model: "onnx-community/Kokoro-82M-v1.0-ONNX",
    piperVoice: "",
    openvoiceSpeaker: "",
  });
  const [overlayPosition, setOverlayPosition] = useState("bottom-center");
  const [videoTextDraft, setVideoTextDraft] = useState({
    headlineText: "",
    greetingText: "",
    offerText: "",
    contextText: "",
    goalLabelText: "Campaign Goal",
    goalText: "",
    codePrefixText: "Use code",
  });
  const [videoVisualConfig, setVideoVisualConfig] = useState({
    overlayDarkness: 72,
    useTextPanels: true,
    panelOpacity: 76,
    showWordSync: true,
  });
  const [videoRenderPayload, setVideoRenderPayload] = useState(null);

  useEffect(() => {
    if (!baseVideoFile) {
      setBaseVideoUrl("");
      setSourceVideoDurationSec(0);
      return;
    }
    const objectUrl = URL.createObjectURL(baseVideoFile);
    setBaseVideoUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [baseVideoFile]);

  useEffect(() => {
    if (!baseVideoFile) {
      setSourceVideoDurationSec(0);
      return;
    }
    const metadataUrl = URL.createObjectURL(baseVideoFile);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.src = metadataUrl;
    probe.onloadedmetadata = () => {
      setSourceVideoDurationSec(Number.isFinite(probe.duration) ? probe.duration : 0);
      URL.revokeObjectURL(metadataUrl);
    };
    probe.onerror = () => {
      setSourceVideoDurationSec(0);
      URL.revokeObjectURL(metadataUrl);
    };
  }, [baseVideoFile]);

  useEffect(() => {
    if (!backgroundAudioFile) {
      setBackgroundAudioUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(backgroundAudioFile);
    setBackgroundAudioUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [backgroundAudioFile]);

  useEffect(() => {
    if (!generatedAudioUrl) return undefined;
    return () => URL.revokeObjectURL(generatedAudioUrl);
  }, [generatedAudioUrl]);

  useEffect(() => {
    setSelectedCrmContactId("");
    setBaseVideoFile(null);
    setBackgroundAudioFile(null);
    setAudioVolume(75);
    setAudioMode("apiTts");
    setGeneratedAudioUrl("");
    setGeneratedAudioName("");
    setGeneratedWordTimings([]);
    setGeneratedTimingMode("");
    setTtsError("");
    setOverlayPosition("bottom-center");
    setVideoTextDraft({
      headlineText: "",
      greetingText: "",
      offerText: "",
      contextText: "",
      goalLabelText: "Campaign Goal",
      goalText: "",
      codePrefixText: "Use code",
    });
    setVideoVisualConfig({
      overlayDarkness: 72,
      useTextPanels: true,
      panelOpacity: 76,
      showWordSync: true,
    });
    setTtsConfig((prev) => ({ ...prev, provider: "kokoro", voice: "af_heart", speed: 1 }));
    setVideoRenderPayload(null);
  }, [formData.customer]);

  const selectedCustomer = customers.find((c) => String(c.id) === String(formData.customer));
  const customerCrmRows = customerCrmContacts.filter((row) => String(row.customerId) === String(formData.customer));
  const selectedCrmContact = customerCrmRows.find((row) => row.id === selectedCrmContactId) || null;
  const resolvedVideoText = useMemo(() => {
    const defaultHeadline = `${selectedCustomer?.name || "Business"} CRM Personalized Campaign`;
    const defaultGreeting = selectedCrmContact ? `Hi ${selectedCrmContact.firstName},` : "Hi there,";
    const defaultContext = selectedCrmContact
      ? `${selectedCrmContact.city} • ${selectedCrmContact.loyaltyTier} member`
      : "Premium member";
    return {
      headlineText: videoTextDraft.headlineText || defaultHeadline,
      greetingText: videoTextDraft.greetingText || defaultGreeting,
      offerText: videoTextDraft.offerText || selectedCrmContact?.nextBestOffer || "Exclusive offer available now",
      contextText: videoTextDraft.contextText || defaultContext,
      goalLabelText: videoTextDraft.goalLabelText || "Campaign Goal",
      goalText: videoTextDraft.goalText || formData.goal || "Customer activation",
      codePrefixText: videoTextDraft.codePrefixText || "Use code",
    };
  }, [formData.goal, selectedCrmContact, selectedCustomer, videoTextDraft]);
  const aiAnalysis = useMemo(() => buildMockAnalysis(selectedCustomer, formData), [selectedCustomer, formData]);
  const previewDurationInFrames = useMemo(() => {
    const seconds = Math.max(MIN_VIDEO_SECONDS, Math.ceil(sourceVideoDurationSec || 0));
    return seconds * REMOTION_FPS;
  }, [sourceVideoDurationSec]);
  const synthesizedScript = useMemo(
    () =>
      [
        resolvedVideoText.greetingText,
        resolvedVideoText.offerText,
        resolvedVideoText.goalText,
        `${resolvedVideoText.codePrefixText} ${selectedCrmContact?.personalizedCode || ""}`,
      ]
        .filter(Boolean)
        .join(". "),
    [resolvedVideoText, selectedCrmContact]
  );
  const activeAudioUrl = audioMode === "upload" ? backgroundAudioUrl : generatedAudioUrl;

  const canContinueFromBrief = Boolean(formData.customer && formData.goal && formData.budget);
  const isCrmVideoReady = Boolean(campaignOutputType === "crmVideo" && selectedCrmContact && baseVideoUrl && videoRenderPayload);
  const canLaunch = Boolean(
    formData.template && aiAnalysis && (campaignOutputType === "standard" || isCrmVideoReady)
  );

  const handleNext = () => setActiveStep((p) => p + 1);
  const handleBack = () => setActiveStep((p) => p - 1);

  const toggleInfluencer = (id) => {
    setFormData((prev) => ({
      ...prev,
      selectedInfluencers: prev.selectedInfluencers.includes(id)
        ? prev.selectedInfluencers.filter((i) => i !== id)
        : [...prev.selectedInfluencers, id],
    }));
  };

  const handleBaseVideoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBaseVideoFile(file);
    setVideoRenderPayload(null);
  };

  const handleGenerateCrmVideo = () => {
    if (!selectedCustomer || !selectedCrmContact || !baseVideoUrl) return;
    setVideoRenderPayload({
      generatedAt: new Date().toISOString(),
      type: "CRM-Personalized Video",
      business: selectedCustomer.name,
      contact: `${selectedCrmContact.firstName} ${selectedCrmContact.lastName}`,
      personalizedCode: selectedCrmContact.personalizedCode,
      nextBestOffer: selectedCrmContact.nextBestOffer,
      campaignGoal: formData.goal,
      sourceVideo: baseVideoFile?.name || "uploaded-video.mp4",
      sourceVideoDurationSec: Math.round(sourceVideoDurationSec || 0),
      renderDurationSec: Math.round(previewDurationInFrames / REMOTION_FPS),
      frameRate: REMOTION_FPS,
      aspectRatio: "16:9",
      overlayPosition,
      textConfig: resolvedVideoText,
      visualConfig: videoVisualConfig,
      subtitleScript: synthesizedScript,
      wordTimings: generatedWordTimings,
      timingMode: generatedTimingMode || (generatedWordTimings.length > 0 ? "engine" : "estimated"),
      audioMode,
      backgroundAudio:
        audioMode === "upload"
          ? backgroundAudioFile?.name || null
          : generatedAudioName || `${ttsConfig.provider}-generated.wav`,
      audioVolumePercent: activeAudioUrl ? audioVolume : null,
      ttsConfig: audioMode === "apiTts" ? ttsConfig : null,
    });
  };

  const handleAudioUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBackgroundAudioFile(file);
    setAudioMode("upload");
    setGeneratedWordTimings([]);
    setGeneratedTimingMode("");
    setTtsError("");
    setVideoRenderPayload(null);
  };

  const generateTtsAudio = async () => {
    if (!synthesizedScript.trim()) {
      setTtsError("Script is empty. Add text before generating TTS audio.");
      return;
    }
    setIsGeneratingTts(true);
    setTtsError("");
    try {
      const response = await fetch(`${TTS_API_BASE}/api/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: ttsConfig.provider,
          text: synthesizedScript,
          voice: ttsConfig.voice,
          speed: ttsConfig.speed,
          model: ttsConfig.model,
          piperVoice: ttsConfig.piperVoice,
          openvoiceSpeaker: ttsConfig.openvoiceSpeaker,
        }),
      });
      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || `TTS request failed with status ${response.status}`);
      }

      const payload = await response.json();
      if (!payload?.audioBase64) {
        throw new Error("TTS response did not include audio data.");
      }
      const binary = atob(payload.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const audioBlob = new Blob([bytes], { type: payload.mimeType || "audio/wav" });
      const generatedFileName =
        payload.fileName || `${ttsConfig.provider}-${Date.now()}.${payload.ext || "wav"}`;
      const nextUrl = URL.createObjectURL(audioBlob);
      setGeneratedAudioUrl(nextUrl);
      setGeneratedAudioName(generatedFileName);
      setGeneratedWordTimings(Array.isArray(payload.wordTimings) ? payload.wordTimings : []);
      setGeneratedTimingMode(payload.timingMode || "");
      setAudioMode("apiTts");
      setVideoRenderPayload(null);
    } catch (error) {
      const message = error?.message || "Failed to generate TTS audio.";
      if (message.toLowerCase().includes("failed to fetch")) {
        setTtsError(
          "TTS API is unreachable. Run `npm run dev:full` or start `npm run tts:api` and retry."
        );
      } else {
        setTtsError(message);
      }
    } finally {
      setIsGeneratingTts(false);
    }
  };

  // Filter relevant influencers for this industry
  const relevantInfluencers = influencers.filter((inf) => {
    if (!selectedCustomer) return true;
    if (selectedCustomer.industry === "Beauty") return ["Beauty", "Lifestyle"].includes(inf.niche);
    if (selectedCustomer.industry === "SaaS") return ["Technology"].includes(inf.niche);
    if (selectedCustomer.industry === "Food & Beverage") return ["Food"].includes(inf.niche);
    if (selectedCustomer.industry === "Sports & Fitness") return ["Fitness", "Lifestyle"].includes(inf.niche);
    return true;
  });

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", py: 2 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>Back</Button>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">AI Campaign Builder</Typography>
        <Typography color="text.secondary">
          Build a data-driven campaign brief, get AI strategy analysis, plan your influencer roster, and launch.
        </Typography>
      </Box>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}><StepLabel>{label}</StepLabel></Step>
        ))}
      </Stepper>

      {/* ── STEP 0: Brief ── */}
      {activeStep === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight={700}>Campaign Brief</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Fill in the basics — the AI will do the heavy analysis in the next step.
            </Typography>
            <Grid container spacing={2.5}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Business / Client</InputLabel>
                  <Select
                    value={formData.customer}
                    label="Business / Client"
                    onChange={(e) => setFormData((p) => ({ ...p, customer: e.target.value }))}
                  >
                    {customers.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Avatar src={c.logo} sx={{ width: 28, height: 28 }} />
                          <Box>
                            <Typography variant="body2" fontWeight={700}>{c.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{c.industry} · {c.budget_tier} budget</Typography>
                          </Box>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {selectedCustomer && (
                  <Paper elevation={0} sx={{ p: 1.5, mt: 1, bgcolor: 'action.hover', borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" display="block">Target Audience</Typography>
                    <Typography variant="body2" fontWeight={600}>{selectedCustomer.audience}</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, mt: 0.8, flexWrap: 'wrap' }}>
                      {selectedCustomer.goals.map(g => <Chip key={g} label={g} size="small" color="primary" variant="outlined" />)}
                    </Box>
                  </Paper>
                )}
                {selectedCustomer && (
                  <Paper elevation={0} sx={{ p: 1.5, mt: 1, bgcolor: "action.hover", borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      CRM Contact Data Ready
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {customerCrmRows.length} contacts available for AI personalization
                    </Typography>
                    <Stack direction="row" spacing={0.7} sx={{ mt: 0.8, flexWrap: "wrap" }}>
                      {customerCrmRows.slice(0, 3).map((contact) => (
                        <Chip
                          key={contact.id}
                          size="small"
                          label={`${contact.firstName} (${contact.loyaltyTier})`}
                          variant="outlined"
                        />
                      ))}
                    </Stack>
                  </Paper>
                )}
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Campaign Goal"
                  placeholder="e.g. Launch new product, drive 500 qualified leads in Q2"
                  value={formData.goal}
                  onChange={(e) => setFormData((p) => ({ ...p, goal: e.target.value }))}
                  multiline rows={3}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth type="number"
                  label="Total Budget (USD)"
                  value={formData.budget}
                  onChange={(e) => setFormData((p) => ({ ...p, budget: e.target.value }))}
                  helperText={selectedCustomer ? `Typical for ${selectedCustomer.name}: $${(selectedCustomer.monthlyBudget).toLocaleString()}/mo` : ''}
                />
              </Grid>

              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Campaign Duration</InputLabel>
                  <Select
                    value={formData.timeline}
                    label="Campaign Duration"
                    onChange={(e) => setFormData((p) => ({ ...p, timeline: e.target.value }))}
                  >
                    <MenuItem value="7">7 days – Sprint</MenuItem>
                    <MenuItem value="14">14 days – Blitz</MenuItem>
                    <MenuItem value="30">30 days – Standard</MenuItem>
                    <MenuItem value="60">60 days – Extended</MenuItem>
                    <MenuItem value="90">90 days – Long-term</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Internal Notes (Optional)"
                  placeholder="Key constraints, deadlines, special requirements..."
                  value={formData.notes}
                  onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
                  multiline rows={2}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
              <Button
                variant="contained"
                size="large"
                endIcon={<SmartToyIcon />}
                onClick={handleNext}
                disabled={!canContinueFromBrief}
              >
                Run AI Analysis
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* ── STEP 1: AI Analysis ── */}
      {activeStep === 1 && (
        <Box>
          {!aiAnalysis ? (
            <Alert severity="warning">Please complete customer, goal, and budget in the previous step.</Alert>
          ) : (
            <Grid container spacing={2.5}>
              {/* Main Analysis Card */}
              <Grid item xs={12} md={8}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                      <SmartToyIcon color="primary" /> AI Strategy Summary
                    </Typography>
                    <Typography color="text.secondary" sx={{ mb: 3 }}>
                      Generated for <strong>{selectedCustomer?.name}</strong> · {formData.timeline} day campaign · ${Number(formData.budget).toLocaleString()} budget
                    </Typography>

                    {/* Score Cards */}
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      {[
                        { label: "Strategy Confidence", value: `${aiAnalysis.confidence}%`, progress: aiAnalysis.confidence, color: scoreColor(aiAnalysis.confidence) },
                        { label: "Execution Risk", value: `${aiAnalysis.riskScore}/100`, progress: aiAnalysis.riskScore, color: scoreColor(100 - aiAnalysis.riskScore) },
                        { label: "Forecast ROAS", value: `${aiAnalysis.roas}x`, progress: Math.min(100, parseFloat(aiAnalysis.roas) * 15), color: "success" },
                      ].map((s) => (
                        <Grid item xs={12} sm={4} key={s.label}>
                          <Card variant="outlined">
                            <CardContent>
                              <Typography variant="caption" color="text.secondary">{s.label}</Typography>
                              <Typography variant="h5" fontWeight={800}>{s.value}</Typography>
                              <LinearProgress variant="determinate" value={s.progress} color={s.color} sx={{ mt: 1 }} />
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>

                    {/* Expected Outcomes */}
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={6}><Alert severity="success" variant="outlined">Expected Reach: <strong>{aiAnalysis.expectedReach}</strong></Alert></Grid>
                      <Grid item xs={6}><Alert severity="info" variant="outlined">Expected Leads: <strong>{aiAnalysis.expectedLeads}</strong></Alert></Grid>
                    </Grid>

                    {/* AI Advice */}
                    <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>AI Strategic Advice</Typography>
                    <Grid container spacing={1.5} sx={{ mb: 3 }}>
                      {aiAnalysis.advice.map((tip, idx) => (
                        <Grid item xs={12} md={6} key={idx}>
                          <Paper elevation={0} sx={{
                            p: 1.5, borderRadius: 2, height: '100%',
                            borderLeft: `3px solid ${idx === 0 ? theme.palette.success.main : idx === 1 ? theme.palette.primary.main : idx === 2 ? theme.palette.warning.main : theme.palette.secondary.main}`,
                            bgcolor: 'action.hover',
                          }}>
                            <CheckCircleIcon fontSize="small" sx={{ color: 'success.main', mb: 0.5 }} />
                            <Typography variant="body2">{tip}</Typography>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>

                    {/* Risks */}
                    <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <WarningAmberIcon color="warning" fontSize="small" /> Key Risks to Monitor
                    </Typography>
                    <Grid container spacing={1}>
                      {aiAnalysis.risks.map((risk, idx) => (
                        <Grid item xs={12} key={idx}>
                          <Alert severity="warning" variant="outlined" sx={{ fontSize: '0.85rem' }}>{risk}</Alert>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Side Cards */}
              <Grid item xs={12} md={4}>
                <Grid container spacing={2}>
                  {/* Budget Breakdown */}
                  <Grid item xs={12}>
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>Budget Breakdown</Typography>
                        {[
                          { label: "Paid Social Ads", value: aiAnalysis.budgetPlan.paidSocial, pct: 60, color: "primary" },
                          { label: "Creator / Influencer Fees", value: aiAnalysis.budgetPlan.creators, pct: 25, color: "secondary" },
                          { label: "Creative Production", value: aiAnalysis.budgetPlan.creativeOps, pct: 15, color: "warning" },
                        ].map((b) => (
                          <Box key={b.label} sx={{ mb: 1.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
                              <Typography variant="body2">{b.label}</Typography>
                              <Typography variant="body2" fontWeight={700}>{b.value}</Typography>
                            </Box>
                            <LinearProgress variant="determinate" value={b.pct} color={b.color} sx={{ height: 6, borderRadius: 3 }} />
                          </Box>
                        ))}
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Suggested Template */}
                  <Grid item xs={12}>
                    <Card sx={{ border: `2px solid ${theme.palette.primary.main}50` }}>
                      <CardContent>
                        <Chip label="AI Recommended" size="small" color="primary" sx={{ mb: 1, fontWeight: 700 }} />
                        <Typography variant="subtitle1" fontWeight={800}>{aiAnalysis.suggestedTemplate?.name}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{aiAnalysis.suggestedTemplate?.description}</Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {aiAnalysis.suggestedTemplate?.channels.map((ch) => <Chip key={ch} label={ch} size="small" variant="outlined" />)}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Grid>

              {/* Platform Ideas */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>Platform-Specific Ad Ideas</Typography>
                    <Grid container spacing={1.5}>
                      {socialPlatformAdIdeas.map((item) => (
                        <Grid item xs={12} md={6} lg={3} key={item.platform}>
                          <Paper elevation={0} sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2, height: '100%' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="subtitle2" fontWeight={700}>{item.platform}</Typography>
                              <Chip label={`CPM ${item.estCPM}`} size="small" variant="outlined" />
                            </Box>
                            <Chip label={item.format} size="small" sx={{ mb: 1 }} />
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{item.idea}</Typography>
                            <Typography variant="caption" color="primary.main" fontWeight={700}>{item.bestFor}</Typography>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* AI Capabilities */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
                      <LightbulbIcon color="warning" fontSize="small" /> What AI Can Do For This Campaign
                    </Typography>
                    <Grid container spacing={1.5}>
                      {aiAssistanceIdeas.map((idea) => (
                        <Grid item xs={12} md={6} lg={4} key={idea.text}>
                          <Paper elevation={0} sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 2, display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                            <Chip label={idea.category} size="small" color="secondary" sx={{ flexShrink: 0, fontWeight: 700, fontSize: '0.68rem' }} />
                            <Typography variant="body2" color="text.secondary">{idea.text}</Typography>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          <Box sx={{ mt: 3, display: "flex", justifyContent: "space-between" }}>
            <Button onClick={handleBack}>Back</Button>
            <Button variant="contained" endIcon={<GroupsIcon />} onClick={handleNext} disabled={!aiAnalysis}>
              Plan Influencer Roster
            </Button>
          </Box>
        </Box>
      )}

      {/* ── STEP 2: Influencer Plan ── */}
      {activeStep === 2 && (
        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>Build Your Influencer Roster</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Select creators from your network. AI pre-filters by niche match and audience demographics.
          </Typography>

          {/* Strategy Tips */}
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>Recommended Strategies for {selectedCustomer?.name}</Typography>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {influencerStrategyIdeas.slice(0, 3).map((strat) => (
              <Grid item xs={12} md={4} key={strat.title}>
                <Paper elevation={0} sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2, height: '100%' }}>
                  <Chip label={`ROI: ${strat.estimatedROI}`} size="small" color="success" sx={{ mb: 1, fontWeight: 700 }} />
                  <Typography variant="subtitle2" fontWeight={800}>{strat.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.5 }}>{strat.description}</Typography>
                  <Typography variant="caption" fontWeight={700} color="primary.main">{strat.tier}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

          {/* Influencer Selection */}
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
            Suggested Creators ({relevantInfluencers.length} matches)
          </Typography>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {relevantInfluencers.map((inf) => {
              const isSelected = formData.selectedInfluencers.includes(inf.id);
              return (
                <Grid item xs={12} sm={6} md={4} key={inf.id}>
                  <Card
                    onClick={() => toggleInfluencer(inf.id)}
                    sx={{
                      cursor: 'pointer',
                      border: isSelected ? `2px solid ${theme.palette.primary.main}` : '1px solid transparent',
                      bgcolor: isSelected
                        ? theme.palette.mode === 'dark' ? 'rgba(92,200,255,0.1)' : 'rgba(15,108,189,0.06)'
                        : undefined,
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                          <Avatar src={inf.avatar} sx={{ width: 44, height: 44 }} />
                          <Box>
                            <Typography fontWeight={700}>{inf.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{inf.handle}</Typography>
                          </Box>
                        </Box>
                        {isSelected && <CheckCircleIcon color="primary" />}
                      </Box>
                      <Grid container spacing={1}>
                        <Grid item xs={4}>
                          <Typography variant="caption" color="text.secondary" display="block">Followers</Typography>
                          <Typography variant="body2" fontWeight={700}>{inf.followers}</Typography>
                        </Grid>
                        <Grid item xs={4}>
                          <Typography variant="caption" color="text.secondary" display="block">Eng.</Typography>
                          <Typography variant="body2" fontWeight={700} color="success.main">{inf.engagement}</Typography>
                        </Grid>
                        <Grid item xs={4}>
                          <Typography variant="caption" color="text.secondary" display="block">Rate</Typography>
                          <Typography variant="body2" fontWeight={700} color="primary.main">{inf.estimatedPostRate}</Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {formData.selectedInfluencers.length > 0 && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {formData.selectedInfluencers.length} creator{formData.selectedInfluencers.length > 1 ? 's' : ''} selected. Total est. cost: $
              {influencers.filter(i => formData.selectedInfluencers.includes(i.id))
                .reduce((s, i) => s + parseFloat(i.estimatedPostRate.replace(/[$,]/g, '')), 0).toLocaleString()}
            </Alert>
          )}

          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Button onClick={handleBack}>Back</Button>
            <Button variant="contained" endIcon={<AutoGraphIcon />} onClick={handleNext}>
              Choose Strategy & Launch
            </Button>
          </Box>
        </Box>
      )}

      {/* ── STEP 3: Strategy & Launch ── */}
      {activeStep === 3 && (
        <Box>
          <Typography variant="h6" gutterBottom fontWeight={700}>Select Campaign Strategy</Typography>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {campaignTemplates.map((template) => {
              const selected = formData.template?.id === template.id;
              return (
                <Grid item xs={12} md={4} key={template.id}>
                  <Card
                    onClick={() => setFormData((p) => ({ ...p, template }))}
                    sx={{
                      cursor: "pointer",
                      border: selected ? `2px solid ${theme.palette.primary.main}` : `1px solid ${theme.palette.divider}`,
                      bgcolor: selected
                        ? theme.palette.mode === 'dark' ? 'rgba(92,200,255,0.1)' : 'rgba(15,108,189,0.05)'
                        : undefined,
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="subtitle1" fontWeight={800}>{template.name}</Typography>
                        {selected && <CheckCircleIcon color="primary" />}
                      </Box>
                      <Chip label={`${template.ai_confidence} Match`} size="small" color="success" sx={{ mb: 1, fontWeight: 700 }} />
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{template.description}</Typography>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>Duration: {template.duration}</Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mb: 1.5 }}>
                        {template.channels.map((ch) => <Chip key={ch} label={ch} size="small" variant="outlined" />)}
                      </Box>
                      <Divider sx={{ mb: 1.5 }} />
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>Phases:</Typography>
                      {template.phases.map((ph, i) => (
                        <Typography key={i} variant="caption" display="block" color="text.secondary">• {ph}</Typography>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Campaign Output Type
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Card
                    onClick={() => setCampaignOutputType("standard")}
                    variant="outlined"
                    sx={{
                      cursor: "pointer",
                      borderColor: campaignOutputType === "standard" ? "primary.main" : "divider",
                    }}
                  >
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={700}>
                        Standard Campaign
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Launch campaign strategy with AI analysis and influencer plan.
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card
                    onClick={() => setCampaignOutputType("crmVideo")}
                    variant="outlined"
                    sx={{
                      cursor: "pointer",
                      borderColor: campaignOutputType === "crmVideo" ? "primary.main" : "divider",
                    }}
                  >
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={700} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                        <VideoCameraBackIcon fontSize="small" /> CRM-Personalized Video (Remotion)
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Upload a base video, merge CRM contact fields, and generate personalized video payload.
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {campaignOutputType === "crmVideo" && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                  CRM-Personalized Video Generator
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>CRM Contact</InputLabel>
                      <Select
                        value={selectedCrmContactId}
                        label="CRM Contact"
                        onChange={(event) => {
                          setSelectedCrmContactId(event.target.value);
                          setVideoRenderPayload(null);
                        }}
                      >
                        {customerCrmRows.map((contact) => (
                          <MenuItem key={contact.id} value={contact.id}>
                            {contact.firstName} {contact.lastName} • {contact.loyaltyTier}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadFileIcon />}
                      fullWidth
                      sx={{ height: "56px" }}
                    >
                      Upload Base Video
                      <input type="file" hidden accept="video/*" onChange={handleBaseVideoUpload} />
                    </Button>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Audio Source</InputLabel>
                      <Select
                        value={audioMode}
                        label="Audio Source"
                        onChange={(event) => {
                          setAudioMode(event.target.value);
                          if (event.target.value === "upload") {
                            setGeneratedWordTimings([]);
                            setGeneratedTimingMode("");
                          }
                          setTtsError("");
                          setVideoRenderPayload(null);
                        }}
                      >
                        <MenuItem value="apiTts">TTS Provider API</MenuItem>
                        <MenuItem value="upload">Upload Audio File</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Button
                      variant="contained"
                      fullWidth
                      sx={{ height: "56px" }}
                      startIcon={<PlayCircleOutlineIcon />}
                      onClick={handleGenerateCrmVideo}
                      disabled={!selectedCrmContact || !baseVideoUrl}
                    >
                      Generate CRM Video
                    </Button>
                  </Grid>
                </Grid>

                {audioMode === "upload" && (
                  <Grid container spacing={2} sx={{ mt: 0.1 }}>
                    <Grid item xs={12} md={4}>
                      <Button
                        variant="outlined"
                        component="label"
                        startIcon={<UploadFileIcon />}
                        fullWidth
                        sx={{ height: "56px" }}
                      >
                        Upload Audio (Optional)
                        <input type="file" hidden accept="audio/*" onChange={handleAudioUpload} />
                      </Button>
                    </Grid>
                  </Grid>
                )}

                {audioMode === "apiTts" && (
                  <Grid container spacing={1.5} sx={{ mt: 0.1 }}>
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>TTS Provider</InputLabel>
                        <Select
                          value={ttsConfig.provider}
                          label="TTS Provider"
                          onChange={(event) => {
                            setTtsConfig((prev) => ({ ...prev, provider: event.target.value }));
                            setTtsError("");
                            setVideoRenderPayload(null);
                          }}
                        >
                          <MenuItem value="kokoro">Kokoro</MenuItem>
                          <MenuItem value="piper">Piper</MenuItem>
                          <MenuItem value="openvoice">OpenVoice</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Voice"
                        value={ttsConfig.voice}
                        onChange={(event) => {
                          setTtsConfig((prev) => ({ ...prev, voice: event.target.value }));
                          setTtsError("");
                          setVideoRenderPayload(null);
                        }}
                        helperText="Example: af_heart for Kokoro"
                      />
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <TextField
                        fullWidth
                        type="number"
                        inputProps={{ min: 0.5, max: 1.5, step: 0.05 }}
                        label="Speed"
                        value={ttsConfig.speed}
                        onChange={(event) => {
                          setTtsConfig((prev) => ({ ...prev, speed: Number(event.target.value) || 1 }));
                          setTtsError("");
                          setVideoRenderPayload(null);
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Model"
                        value={ttsConfig.model}
                        onChange={(event) => {
                          setTtsConfig((prev) => ({ ...prev, model: event.target.value }));
                          setTtsError("");
                          setVideoRenderPayload(null);
                        }}
                        helperText="Kokoro ONNX model id"
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <Button
                        variant="contained"
                        color="secondary"
                        fullWidth
                        sx={{ height: "56px" }}
                        startIcon={<RecordVoiceOverIcon />}
                        onClick={generateTtsAudio}
                        disabled={isGeneratingTts}
                      >
                        {isGeneratingTts ? "Generating..." : "Generate TTS Audio"}
                      </Button>
                    </Grid>
                    <Grid item xs={12} md={9}>
                      <Paper elevation={0} sx={{ p: 1.2, bgcolor: "action.hover", borderRadius: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                          TTS Script
                        </Typography>
                        <Typography variant="body2">{synthesizedScript || "No text yet."}</Typography>
                      </Paper>
                    </Grid>
                  </Grid>
                )}
                <Grid container spacing={2} sx={{ mt: 0.2 }}>
                  <Grid item xs={12} md={4}>
                    <FormControl fullWidth>
                      <InputLabel>Text Position</InputLabel>
                      <Select
                        value={overlayPosition}
                        label="Text Position"
                        onChange={(event) => {
                          setOverlayPosition(event.target.value);
                          setVideoRenderPayload(null);
                        }}
                      >
                        {[
                          "top-left", "top-center", "top-right",
                          "center-left", "center", "center-right",
                          "bottom-left", "bottom-center", "bottom-right",
                        ].map((pos) => (
                          <MenuItem key={pos} value={pos}>{pos}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>

                <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 2, mb: 1 }}>
                  Edit Video Text Before Generate
                </Typography>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Headline"
                      value={videoTextDraft.headlineText}
                      placeholder={`${selectedCustomer?.name || "Business"} CRM Personalized Campaign`}
                      onChange={(event) => {
                        setVideoTextDraft((prev) => ({ ...prev, headlineText: event.target.value }));
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Greeting"
                      value={videoTextDraft.greetingText}
                      placeholder={selectedCrmContact ? `Hi ${selectedCrmContact.firstName},` : "Hi there,"}
                      onChange={(event) => {
                        setVideoTextDraft((prev) => ({ ...prev, greetingText: event.target.value }));
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Offer Text"
                      value={videoTextDraft.offerText}
                      placeholder={selectedCrmContact?.nextBestOffer || "Exclusive offer available now"}
                      onChange={(event) => {
                        setVideoTextDraft((prev) => ({ ...prev, offerText: event.target.value }));
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Context Line"
                      value={videoTextDraft.contextText}
                      placeholder={selectedCrmContact ? `${selectedCrmContact.city} • ${selectedCrmContact.loyaltyTier} member` : "Premium member"}
                      onChange={(event) => {
                        setVideoTextDraft((prev) => ({ ...prev, contextText: event.target.value }));
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Goal Label"
                      value={videoTextDraft.goalLabelText}
                      onChange={(event) => {
                        setVideoTextDraft((prev) => ({ ...prev, goalLabelText: event.target.value }));
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Goal Text"
                      value={videoTextDraft.goalText}
                      placeholder={formData.goal || "Customer activation"}
                      onChange={(event) => {
                        setVideoTextDraft((prev) => ({ ...prev, goalText: event.target.value }));
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Code Prefix"
                      value={videoTextDraft.codePrefixText}
                      onChange={(event) => {
                        setVideoTextDraft((prev) => ({ ...prev, codePrefixText: event.target.value }));
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Grid>
                </Grid>

                <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 2, mb: 1 }}>
                  Video Look and Readability
                </Typography>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                      Dark Overlay ({videoVisualConfig.overlayDarkness}%)
                    </Typography>
                    <Slider
                      value={videoVisualConfig.overlayDarkness}
                      min={0}
                      max={90}
                      step={1}
                      onChange={(_, value) => {
                        setVideoVisualConfig((prev) => ({
                          ...prev,
                          overlayDarkness: Array.isArray(value) ? value[0] : value,
                        }));
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <FormControlLabel
                      control={(
                        <Switch
                          checked={videoVisualConfig.useTextPanels}
                          onChange={(event) => {
                            setVideoVisualConfig((prev) => ({ ...prev, useTextPanels: event.target.checked }));
                            setVideoRenderPayload(null);
                          }}
                        />
                      )}
                      label="Text Background Panels"
                    />
                    <FormControlLabel
                      control={(
                        <Switch
                          checked={videoVisualConfig.showWordSync}
                          onChange={(event) => {
                            setVideoVisualConfig((prev) => ({ ...prev, showWordSync: event.target.checked }));
                            setVideoRenderPayload(null);
                          }}
                        />
                      )}
                      label="Word Sync Captions"
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                      Panel Opacity ({videoVisualConfig.panelOpacity}%)
                    </Typography>
                    <Slider
                      value={videoVisualConfig.panelOpacity}
                      min={15}
                      max={95}
                      step={1}
                      disabled={!videoVisualConfig.useTextPanels}
                      onChange={(_, value) => {
                        setVideoVisualConfig((prev) => ({
                          ...prev,
                          panelOpacity: Array.isArray(value) ? value[0] : value,
                        }));
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Grid>
                </Grid>

                {baseVideoFile && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.2 }}>
                    Base video: {baseVideoFile.name}
                  </Typography>
                )}
                {baseVideoFile && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                    Preview length: {Math.round(previewDurationInFrames / REMOTION_FPS)}s (min {MIN_VIDEO_SECONDS}s)
                  </Typography>
                )}
                {backgroundAudioFile && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                    Audio track: {backgroundAudioFile.name}
                  </Typography>
                )}
                {generatedAudioName && audioMode === "apiTts" && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                    Generated TTS: {generatedAudioName}
                  </Typography>
                )}
                {generatedWordTimings.length > 0 && audioMode === "apiTts" && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                    Caption timing: {generatedTimingMode || "estimated"} ({generatedWordTimings.length} words)
                  </Typography>
                )}
                {ttsError && (
                  <Alert severity="error" sx={{ mt: 1.5 }}>
                    {ttsError}
                  </Alert>
                )}
                {activeAudioUrl && (
                  <Box sx={{ mt: 1.5, maxWidth: 380 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                      Audio Volume ({audioVolume}%)
                    </Typography>
                    <Slider
                      value={audioVolume}
                      min={0}
                      max={100}
                      step={1}
                      onChange={(_, value) => {
                        setAudioVolume(Array.isArray(value) ? value[0] : value);
                        setVideoRenderPayload(null);
                      }}
                    />
                  </Box>
                )}

                {selectedCrmContact && baseVideoUrl && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                      Remotion Preview
                    </Typography>
                    <Box sx={{ borderRadius: 2, overflow: "hidden", border: `1px solid ${theme.palette.divider}` }}>
                      <Player
                        component={CrmPersonalizedVideo}
                        inputProps={{
                          videoUrl: baseVideoUrl,
                          headlineText: resolvedVideoText.headlineText,
                          greetingText: resolvedVideoText.greetingText,
                          offerText: resolvedVideoText.offerText,
                          contextText: resolvedVideoText.contextText,
                          goalLabelText: resolvedVideoText.goalLabelText,
                          goalText: resolvedVideoText.goalText,
                          codePrefixText: resolvedVideoText.codePrefixText,
                          personalizedCode: selectedCrmContact.personalizedCode,
                          overlayPosition,
                          overlayDarkness: videoVisualConfig.overlayDarkness,
                          useTextPanels: videoVisualConfig.useTextPanels,
                          panelOpacity: videoVisualConfig.panelOpacity,
                          subtitleScript: synthesizedScript,
                          showWordSync: videoVisualConfig.showWordSync,
                          subtitleTimings: generatedWordTimings,
                          audioUrl: activeAudioUrl,
                          audioVolume: audioVolume / 100,
                        }}
                        durationInFrames={previewDurationInFrames}
                        compositionWidth={1920}
                        compositionHeight={1080}
                        fps={REMOTION_FPS}
                        controls
                        style={{ width: "100%", maxHeight: 560 }}
                      />
                    </Box>
                  </Box>
                )}

                {videoRenderPayload && (
                  <Alert
                    severity="success"
                    sx={{ mt: 2 }}
                    action={(
                      <Button
                        color="inherit"
                        size="small"
                        startIcon={<DownloadIcon />}
                        onClick={() => {
                          const blob = new Blob([JSON.stringify(videoRenderPayload, null, 2)], { type: "application/json" });
                          const url = URL.createObjectURL(blob);
                          const link = document.createElement("a");
                          link.href = url;
                          link.download = `${selectedCustomer?.name || "campaign"}-${selectedCrmContact?.firstName || "contact"}-video-payload.json`;
                          link.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        Export Payload
                      </Button>
                    )}
                  >
                    CRM-Personalized video payload generated for {videoRenderPayload.contact}.
                  </Alert>
                )}
              </CardContent>
            </Card>
          )}

          {/* Launch Summary */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Campaign Launch Summary</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                    <Typography variant="body2"><strong>Business:</strong> {selectedCustomer?.name}</Typography>
                    <Typography variant="body2"><strong>Goal:</strong> {formData.goal}</Typography>
                    <Typography variant="body2"><strong>Budget:</strong> ${Number(formData.budget || 0).toLocaleString()}</Typography>
                    <Typography variant="body2"><strong>Duration:</strong> {formData.timeline} days</Typography>
                    <Typography variant="body2"><strong>Strategy:</strong> {formData.template?.name || "Not selected"}</Typography>
                    <Typography variant="body2"><strong>Output:</strong> {campaignOutputType === "crmVideo" ? "CRM-Personalized Video" : "Standard Campaign"}</Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                    <Typography variant="body2"><strong>Expected Reach:</strong> {aiAnalysis?.expectedReach}</Typography>
                    <Typography variant="body2"><strong>Expected Leads:</strong> {aiAnalysis?.expectedLeads}</Typography>
                    <Typography variant="body2"><strong>Forecast ROAS:</strong> {aiAnalysis?.roas}x</Typography>
                    <Typography variant="body2"><strong>Confidence:</strong> {aiAnalysis?.confidence}%</Typography>
                    <Typography variant="body2"><strong>Influencers:</strong> {formData.selectedInfluencers.length} selected</Typography>
                    {campaignOutputType === "crmVideo" && (
                      <Typography variant="body2"><strong>CRM Contact:</strong> {selectedCrmContact ? `${selectedCrmContact.firstName} ${selectedCrmContact.lastName}` : "Not selected"}</Typography>
                    )}
                    {campaignOutputType === "crmVideo" && (
                      <Typography variant="body2"><strong>Audio:</strong> {audioMode === "upload" ? (backgroundAudioFile ? `${backgroundAudioFile.name} (${audioVolume}%)` : "None") : (generatedAudioName ? `${generatedAudioName} (${audioVolume}%)` : "None")}</Typography>
                    )}
                    {campaignOutputType === "crmVideo" && (
                      <Typography variant="body2"><strong>Text Position:</strong> {overlayPosition}</Typography>
                    )}
                    {campaignOutputType === "crmVideo" && (
                      <Typography variant="body2"><strong>Look:</strong> Dark {videoVisualConfig.overlayDarkness}% • Panels {videoVisualConfig.useTextPanels ? `On (${videoVisualConfig.panelOpacity}%)` : "Off"} • Word Sync {videoVisualConfig.showWordSync ? "On" : "Off"}</Typography>
                    )}
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Button onClick={handleBack}>Back</Button>
            <Button
              variant="contained"
              color="success"
              size="large"
              endIcon={<RocketLaunchIcon />}
              disabled={!canLaunch}
              onClick={() => navigate("/campaigns")}
            >
              {campaignOutputType === "crmVideo" ? "Launch CRM Video Campaign" : "Launch Campaign"}
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default CreateCampaign;
