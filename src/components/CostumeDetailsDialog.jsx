import { useState } from "react"
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, Tooltip, Typography } from "@mui/material"
import HistoryIcon from "@mui/icons-material/History"
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined"
import StarIcon from "@mui/icons-material/Star"
import StarBorderIcon from "@mui/icons-material/StarBorder"

import imgRankA from "../assets/icon/rank_a.png"
import imgRankB from "../assets/icon/rank_b.png"
import imgRankC from "../assets/icon/rank_c.png"
import imgRankS from "../assets/icon/rank_s.png"
import imgUpgrade1 from "../assets/icon/upgrade_1.png"
import imgUpgrade2 from "../assets/icon/upgrade_2.png"
import imgUpgrade3 from "../assets/icon/upgrade_3.png"
import imgUpgrade4 from "../assets/icon/upgrade_4.png"
import imgUpgrade5 from "../assets/icon/upgrade_5.png"
import imgElementDark from "../assets/icon/element_dark.png"
import imgElementFire from "../assets/icon/element_fire.png"
import imgElementLight from "../assets/icon/element_light.png"
import imgElementWater from "../assets/icon/element_water.png"
import imgElementWind from "../assets/icon/element_wind.png"
import imgTypeMagical from "../assets/icon/type_magical.png"
import imgTypePhysical from "../assets/icon/type_physical.png"
import imgCharacterPass from "../assets/icon/scroll.png"
import imgGoldenThread from "../assets/icon/goldenthread.png"
import imgPowderOfHope from "../assets/icon/powder.png"
import imgBanner from "../assets/icon/drawticket.png"
import imgMirrorWars from "../assets/icon/medal.png"
import imgCustom from "../assets/icon/slime.png"
import history from "../data/history.json"
import { formatCostumeRating, getAverageCostumeRating, getRatingDescription, getRatingTier, ratingCategories } from "../utils/costumeRatings"
import { tags } from "../utils/tags"

const fullCostumeImages = import.meta.glob("../assets/full/Costume_*.png", {
  eager: true,
  query: "?url",
  import: "default",
})

const ratingImages = {
  1: { image: imgRankC, alt: "C-Rank: Bad" },
  2: { image: imgRankB, alt: "B-Rank: Niche" },
  3: { image: imgRankA, alt: "A-Rank: Good" },
  4: { image: imgRankS, alt: "S-Rank: Excellent" },
}

const AverageRatingSymbol = ({ rating }) => {
  const tier = getRatingTier(rating)
  return tier
    ? <Typography component="span" sx={{ color: tier.color, display: "inline", fontWeight: 700 }}><big>→ {tier.label} / {tier.description}</big></Typography>
    : null
}

const StarRating = ({ rating }) => (
  <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
    <Stack
      direction="row"
      role="img"
      aria-label={`${formatCostumeRating(rating)} Stars`}
      sx={{ color: "#facc15" }}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.min(1, Math.max(0, rating - index))
        return (
          <Box key={index} sx={{ position: "relative", width: 20, height: 20 }}>
            <StarBorderIcon sx={{ position: "absolute", inset: 0, fontSize: 20, color: "rgba(250, 204, 21, 0.55)" }} />
            {fill > 0 && (
              <Box sx={{ position: "absolute", inset: "0 auto 0 0", width: `${fill * 100}%`, overflow: "hidden" }}>
                <StarIcon sx={{ display: "block", width: 20, height: 20, maxWidth: "none" }} />
              </Box>
            )}
          </Box>
        )
      })}
    </Stack>
    <Typography component="span" variant="body2">
      <b>{formatCostumeRating(rating)} / 5</b>
    </Typography>
  </Stack>
)

const elementImages = {
  Darkness: imgElementDark,
  Fire: imgElementFire,
  Light: imgElementLight,
  Water: imgElementWater,
  Wind: imgElementWind,
}

const damageTypeImages = {
  Magical: imgTypeMagical,
  Physical: imgTypePhysical,
}

const upgradeImages = {
  1: imgUpgrade1,
  2: imgUpgrade2,
  3: imgUpgrade3,
  4: imgUpgrade4,
  5: imgUpgrade5,
}

const availabilityTypes = {
  characterPass: { label: "Character Pass", icon: imgCharacterPass, color: "#ffffff" },
  goldenThread: { label: "Golden Thread Shop", icon: imgGoldenThread, color: "#facc15" },
  powderOfHope: { label: "Powder of Hope Shop", icon: imgPowderOfHope, color: "#38bdf8" },
  banner: { label: "Pick-Up Banner", icon: imgBanner, color: "#fb7185" },
  mirrorWars: { label: "Mirror Wars Shop", icon: imgMirrorWars, color: "#fb923c" },
  custom: { label: "Special", icon: imgCustom, color: "#ffffff" },
}

const formatHistoryDate = (date) => {
  if (!date) {
    return "Always"
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`))
}

export const CostumeDetailsDialog = ({ costume, onClose, actionLabel = "pull" }) => {
  const [selectedRating, setSelectedRating] = useState(null)
  const [availabilityOpen, setAvailabilityOpen] = useState(false)

  if (!costume) {
    return null
  }

  const imagePath = `../assets/full/Costume_${String(costume.id).padStart(6, "0")}.png`
  const fullImage = fullCostumeImages[imagePath]
  const averageRatingPve = getAverageCostumeRating(costume, "pve")
  const averageRatingPvp = getAverageCostumeRating(costume, "pvp")
  const wikiLink = `https://browndust2.miraheze.org/wiki/${costume.charName}/${costume.name.replaceAll(" ", "_")}`
  const availabilityHistory = history
    .filter(({ costumeId }) => costumeId === costume.id)
    .sort((a, b) => {
      if (!a.startDate && !b.startDate) return 0
      if (!a.startDate) return 1
      if (!b.startDate) return -1
      return b.startDate.localeCompare(a.startDate)
    })
  const handleClose = () => {
    setAvailabilityOpen(false)
    onClose()
  }

  return (
    <Dialog
      open
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="costume-details-title"
    >
      <DialogTitle
        id="costume-details-title"
        sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5 }}
      >
        <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: "center", flexWrap: "wrap", minWidth: 0 }}>
          <Typography component="span" variant="h6" sx={{ fontWeight: 700 }}>
            {costume.name} {costume.charName}
          </Typography>
          {costume.roles?.map((role) => {
            const tag = tags.find(({ field }) => field === role)
            if (!tag) {
              return null
            }

            const color = tag.mode === "pvp" ? "#c4b5fd" : "#7dd3fc"

            return (
              <Tooltip key={tag.field} title={tag.description} arrow>
                <Chip
                  label={
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", cursor: "default" }}>
                      <span>{tag.label}</span>
                      <InfoOutlinedIcon sx={{ fontSize: 15 }} />
                    </Stack>
                  }
                  size="small"
                    tabIndex={0}
                  sx={{
                    color,
                    border: `1px solid ${color}55`,
                    backgroundColor: `${color}14`,
                    "& .MuiChip-label": { px: 1 },
                  }}
                />
              </Tooltip>
            )
          })}
        </Stack>
        <Button
          startIcon={<HistoryIcon />}
          onClick={() => setAvailabilityOpen(true)}
          aria-haspopup="dialog"
          sx={{ flexShrink: 0 }}
        >
          Availability
        </Button>
      </DialogTitle>
      <DialogContent>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={3} sx={{ alignItems: "center" }}>
          {fullImage ? (
            <img
              src={fullImage}
              alt={`${costume.name} ${costume.charName}`}
              style={{ display: "block", width: 360, maxWidth: "100%", maxHeight: "60vh", objectFit: "contain" }}
            />
          ) : (
            <Typography>Full image unavailable.</Typography>
          )}
          <Stack spacing={2} sx={{ width: { xs: "100%", sm: "auto" } }}>
            <Stack spacing={1}>
              {[
                { label: "Ranked PvE", rating: averageRatingPve },
                { label: "Ranked PvP", rating: averageRatingPvp },
              ].map(({ label, rating }) => (
                <Box key={label}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{label}</Typography>
                  {rating === null ? (
                    <Typography color="text.secondary">Not rated</Typography>
                  ) : (
                    <Stack direction="column" spacing={1} useFlexGap sx={{ alignItems: "start", flexWrap: "wrap" }}>
                      <StarRating rating={rating} />
                      <dd><AverageRatingSymbol rating={rating} /></dd>
                    </Stack>
                  )}
                </Box>
              ))}
            </Stack>
            <Stack spacing={1}>
              {ratingCategories.map(({ field, label }) => {
                const rating = costume[field]
                const ratingImage = ratingImages[rating]

                return (
                  <Stack key={field} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    {ratingImage ? (
                      <IconButton
                        aria-label={`Show ${label} ${ratingImage.alt} meaning`}
                        onClick={() => setSelectedRating({ field, label, rating })}
                        sx={{ p: 0 }}
                      >
                        <img src={ratingImage.image} alt={ratingImage.alt} style={{ width: 48, height: "auto" }} />
                      </IconButton>
                    ) : (
                      <Typography sx={{ width: 48 }} aria-label="Not rated">—</Typography>
                    )}
                    <Typography>{label}</Typography>
                  </Stack>
                )
              })}
            </Stack>
            <Stack spacing={1}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                {damageTypeImages[costume.damageType] && (
                  <img src={damageTypeImages[costume.damageType]} alt="" style={{ width: 32, height: 32 }} />
                )}
                <Typography>Damage type: {costume.damageType}</Typography>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                {elementImages[costume.element] && (
                  <img src={elementImages[costume.element]} alt="" style={{ width: 32, height: 32 }} />
                )}
                <Typography>Element: {costume.element}</Typography>
              </Stack>
            </Stack>
          </Stack>
        </Stack>
        {!costume?.free &&
          <Box component="section" aria-labelledby="costume-breakpoints-title" sx={{ mt: 3 }}>
            <Typography id="costume-breakpoints-title" component="h2" variant="h6" sx={{ mb: 1.25 }}>
              Notable thresholds
            </Typography>
            {costume.breakpoints?.length ? (
              <Stack spacing={1}>
                {[...costume.breakpoints]
                  .sort((a, b) => a.upgrade - b.upgrade)
                  .map(({ upgrade, desc }) => (
                    <Stack
                      key={`${upgrade}-${desc}`}
                      direction="row"
                      spacing={1.5}
                      sx={{
                        alignItems: "center",
                        p: 1.25,
                        border: "1px solid rgba(192, 198, 220, 0.1)",
                        borderRadius: 2,
                        backgroundColor: "rgba(255, 255, 255, 0.018)",
                      }}
                    >
                      {upgradeImages[upgrade] && (
                        <img
                          src={upgradeImages[upgrade]}
                          alt={`Upgrade +${upgrade}`}
                          style={{ display: "block", width: 36, height: 36, objectFit: "contain", flexShrink: 0 }}
                        />
                      )}
                      <Typography>{desc}</Typography>
                    </Stack>
                  ))}
              </Stack>
            ) : (
              <Typography color="text.secondary"><b>None</b> (progress is fairly linear through upgrades).</Typography>
            )}
          </Box>
        }
        <Typography variant="h6">
          {costume?.free ? `More info` : `Should you ${actionLabel}?`}
        </Typography>
        <Stack direction="column" spacing={1} sx={{ alignItems: "center" }}>
          <Typography>
            <b>Click the rating icons for the modes above to see more details about this costume's performance for that mode.</b>
          </Typography>
          {!costume?.free &&
            <Typography>
              Also check out: <a href="https://zormolo.github.io/BD2-Banner-Recommendation/">BD2 Banner Recommendations</a> by Zormolo & Botan
            </Typography>
          }
          <Typography>
            See <a href={wikiLink}>{costume.name} {costume.charName}</a> in the Miraheze Wiki for more information about this costume
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Close</Button>
      </DialogActions>
      <Dialog
        open={Boolean(selectedRating)}
        onClose={() => setSelectedRating(null)}
        maxWidth="xs"
        aria-labelledby="rating-meaning-title"
      >
        <DialogTitle id="rating-meaning-title">
          {selectedRating && `${ratingImages[selectedRating.rating].alt} — ${selectedRating.label}`}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {selectedRating && getRatingDescription(selectedRating.rating, selectedRating.field, selectedRating.label)}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedRating(null)}>Close</Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={availabilityOpen}
        onClose={() => setAvailabilityOpen(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="availability-history-title"
      >
        <DialogTitle id="availability-history-title">Availability history</DialogTitle>
        <DialogContent>
          {availabilityHistory.length ? (
            <Stack spacing={1.25}>
              {availabilityHistory.map((entry, index) => {
                const type = availabilityTypes[entry.type] ?? {
                  label: entry.type,
                  icon: imgCustom,
                  color: "#ffffff",
                }

                return (
                  <Stack
                    key={`${entry.type}-${entry.startDate ?? "no-date"}-${entry.endDate ?? "no-date"}-${index}`}
                    direction="row"
                    spacing={1.5}
                    sx={{
                      alignItems: "flex-start",
                      p: 1.5,
                      border: `1px solid ${type.color}38`,
                      borderLeft: `3px solid ${type.color}`,
                      borderRadius: 2,
                      backgroundColor: "rgba(255, 255, 255, 0.018)",
                    }}
                  >
                    <Box
                      component="img"
                      src={type.icon}
                      alt=""
                      sx={{ width: 34, height: 34, flexShrink: 0, objectFit: "contain" }}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ color: type.color, fontWeight: 750 }}>
                        {type.label}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatHistoryDate(entry.startDate)} {!entry.startDate && !entry.endDate ? "" : `— ${formatHistoryDate(entry.endDate)}`}
                      </Typography>
                      {entry.description && (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {entry.description}
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                )
              })}
            </Stack>
          ) : (
            <Typography color="text.secondary">Hasn't yet been available.</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAvailabilityOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  )
}

export default CostumeDetailsDialog
