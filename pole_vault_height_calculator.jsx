import React, { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { Ruler, Zap, Target, Gauge } from "lucide-react";

function feetInchesToInches(feet, inches) {
  const f = Number(feet) || 0;
  const i = Number(inches) || 0;
  return f * 12 + i;
}

function inchesToFeetInches(totalInches) {
  if (!Number.isFinite(totalInches) || totalInches <= 0) return "0'0\"";
  const rounded = Math.round(totalInches);
  const feet = Math.floor(rounded / 12);
  const inches = rounded % 12;
  return `${feet}'${inches}\"`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export default function PoleVaultCalculator() {
  const [bodyWeight, setBodyWeight] = useState(180);
  const [prFeet, setPrFeet] = useState(12);
  const [prInches, setPrInches] = useState(6);
  const [gripFeet, setGripFeet] = useState(13);
  const [gripInches, setGripInches] = useState(0);
  const [poleLengthFeet, setPoleLengthFeet] = useState(14);
  const [poleRating, setPoleRating] = useState(180);
  const [approachSpeed, setApproachSpeed] = useState("medium");
  const [technique, setTechnique] = useState("developing");
  const [consistency, setConsistency] = useState("average");

  const results = useMemo(() => {
    const pr = feetInchesToInches(prFeet, prInches);
    const grip = feetInchesToInches(gripFeet, gripInches);
    const poleLength = Number(poleLengthFeet) * 12;
    const weight = Number(bodyWeight) || 0;
    const rating = Number(poleRating) || 0;

    const speedBonus = {
      slow: -4,
      medium: 0,
      fast: 4,
      elite: 8,
    }[approachSpeed];

    const techniqueBonus = {
      beginner: -6,
      developing: 0,
      solid: 5,
      advanced: 10,
    }[technique];

    const consistencyPenalty = {
      low: -5,
      average: 0,
      high: 3,
    }[consistency];

    const gripAdvantage = clamp((grip - pr) * 0.22, -8, 10);
    const poleLengthBonus = clamp((poleLength - grip) * 0.08, -2, 5);
    const poleWeightDifference = rating - weight;

    let poleFitAdjustment = 0;
    let poleNote = "Your pole rating looks fairly matched to body weight.";

    if (poleWeightDifference < -10) {
      poleFitAdjustment = -7;
      poleNote = "This pole may be too soft or unsafe because it is rated below body weight.";
    } else if (poleWeightDifference < 0) {
      poleFitAdjustment = -4;
      poleNote = "This pole is slightly under body weight, which can limit safe jumping.";
    } else if (poleWeightDifference <= 20) {
      poleFitAdjustment = 2;
      poleNote = "This pole rating is in a normal usable range for many vaulters.";
    } else if (poleWeightDifference <= 35) {
      poleFitAdjustment = 0;
      poleNote = "This pole may be a little stiff unless the athlete has good speed and takeoff power.";
    } else {
      poleFitAdjustment = -5;
      poleNote = "This pole is probably stiff for the athlete unless they are very fast and technically strong.";
    }

    const realistic = pr + speedBonus + techniqueBonus + consistencyPenalty + gripAdvantage + poleLengthBonus + poleFitAdjustment;

    const perfectScenario = realistic + 8 + Math.max(0, techniqueBonus * 0.25) + Math.max(0, speedBonus * 0.3) + clamp((grip - pr) * 0.08, 0, 5);

    const realisticLow = realistic - 3;
    const realisticHigh = realistic + 3;
    const perfectLow = perfectScenario - 2;
    const perfectHigh = perfectScenario + 4;

    let limiter = "Technique timing and pole fit are probably the biggest limiters.";
    if (approachSpeed === "slow") limiter = "Approach speed is likely the biggest limiter.";
    if (technique === "beginner") limiter = "Plant, takeoff, swing, and inversion are likely the biggest limiters.";
    if (poleWeightDifference > 35) limiter = "The pole may be too stiff to use all your speed effectively.";
    if (poleWeightDifference < 0) limiter = "Pole safety and softness are major concerns. Do not jump on poles rated below body weight.";

    return {
      realisticLow,
      realisticHigh,
      perfectLow,
      perfectHigh,
      poleNote,
      limiter,
      grip,
      pr,
    };
  }, [bodyWeight, prFeet, prInches, gripFeet, gripInches, poleLengthFeet, poleRating, approachSpeed, technique, consistency]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-slate-100 p-3">
              <Zap className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Pole Vault Height Estimator</h1>
              <p className="text-slate-600">Get two numbers: a realistic estimate and a perfect-jump estimate.</p>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="space-y-5 p-6">
              <h2 className="flex items-center gap-2 text-xl font-semibold"><Ruler className="h-5 w-5" /> Athlete Info</h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Body weight</Label>
                  <Input type="number" value={bodyWeight} onChange={(e) => setBodyWeight(e.target.value)} />
                  <p className="text-xs text-slate-500">pounds</p>
                </div>
                <div className="space-y-2">
                  <Label>Approach speed</Label>
                  <Select value={approachSpeed} onValueChange={setApproachSpeed}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="slow">Slow / still building</SelectItem>
                      <SelectItem value="medium">Average</SelectItem>
                      <SelectItem value="fast">Fast</SelectItem>
                      <SelectItem value="elite">Very fast</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Current PR feet</Label>
                  <Input type="number" value={prFeet} onChange={(e) => setPrFeet(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Current PR inches</Label>
                  <Input type="number" value={prInches} onChange={(e) => setPrInches(e.target.value)} />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Technique level</Label>
                  <Select value={technique} onValueChange={setTechnique}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="developing">Developing</SelectItem>
                      <SelectItem value="solid">Solid</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Consistency</Label>
                  <Select value={consistency} onValueChange={setConsistency}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="average">Average</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-sm">
            <CardContent className="space-y-5 p-6">
              <h2 className="flex items-center gap-2 text-xl font-semibold"><Gauge className="h-5 w-5" /> Pole Info</h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Pole length</Label>
                  <Input type="number" value={poleLengthFeet} onChange={(e) => setPoleLengthFeet(e.target.value)} />
                  <p className="text-xs text-slate-500">feet</p>
                </div>
                <div className="space-y-2">
                  <Label>Pole rating</Label>
                  <Input type="number" value={poleRating} onChange={(e) => setPoleRating(e.target.value)} />
                  <p className="text-xs text-slate-500">pounds</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Grip height feet</Label>
                  <Input type="number" value={gripFeet} onChange={(e) => setGripFeet(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Grip height inches</Label>
                  <Input type="number" value={gripInches} onChange={(e) => setGripInches(e.target.value)} />
                </div>
              </div>

              <div className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-700">
                <p><strong>Safety note:</strong> Never use a pole rated below your body weight without a qualified coach approving it. This tool is only an estimate.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="rounded-3xl shadow-sm">
              <CardContent className="space-y-3 p-6">
                <div className="flex items-center gap-2 text-lg font-semibold"><Target className="h-5 w-5" /> Realistic Estimate</div>
                <div className="text-5xl font-bold">{inchesToFeetInches(results.realisticLow)} – {inchesToFeetInches(results.realisticHigh)}</div>
                <p className="text-slate-600">This is the range for a normal good jump, including real-life mistakes like timing, step accuracy, and technique limits.</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="rounded-3xl shadow-sm">
              <CardContent className="space-y-3 p-6">
                <div className="flex items-center gap-2 text-lg font-semibold"><Zap className="h-5 w-5" /> Perfect Scenario</div>
                <div className="text-5xl font-bold">{inchesToFeetInches(results.perfectLow)} – {inchesToFeetInches(results.perfectHigh)}</div>
                <p className="text-slate-600">This is the best-case range if the plant, takeoff, swing, inversion, pole recoil, and clearance all line up.</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <Card className="rounded-3xl shadow-sm">
          <CardContent className="space-y-3 p-6">
            <h2 className="text-xl font-semibold">Coach Notes</h2>
            <p><strong>Pole fit:</strong> {results.poleNote}</p>
            <p><strong>Main limiter:</strong> {results.limiter}</p>
            <p className="text-sm text-slate-500">This calculator is not a true prediction model. It is a simple estimator based on PR, grip height, pole fit, speed, technique, and consistency.</p>
            <Button onClick={() => window.print()} className="rounded-2xl">Print Results</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
