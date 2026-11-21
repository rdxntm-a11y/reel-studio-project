import { AbsoluteFill } from "remotion";
import { Documentary } from "../Documentary";
import { LEAD_MASKS_DOCUMENTARY } from "./LeadMasksDocumentary";
import type { DocScene, DocTimeline } from "../types";
import {
  VBoard,
  VCharacter,
  VConclusion,
  VEvidence,
  VExplanation,
  VHook,
  VIntro,
  VMap,
  VOutro,
  VRevelation,
  VTimeline,
  VTransition,
} from "./lead-masks-vertical/scenes";
import { VerticalDocProbe } from "./lead-masks-vertical/VerticalDocProbe";
import { VERTICAL_FPS } from "./lead-masks-vertical/geometry";

const NOTEBOOK_LABELS: Record<string, string> = {
  n1: "16:30 par pahuncho",
  n2: "18:30 par capsules lo",
  n3: "mask ka signal ka intezaar karo",
  n4: "dhaatu bachao",
};

const withVerticalNotebookText = (scene: DocScene): DocScene => {
  if (scene.id === "board" && scene.kind === "board") {
    return {
      ...scene,
      nodes: scene.nodes.map((node) => ({ ...node, label: NOTEBOOK_LABELS[node.id] ?? node.label })),
    };
  }
  if (scene.id === "explanation" && scene.kind === "explanation") {
    return {
      ...scene,
      headline: "Usme likha tha — 16:30 par pahuncho",
      steps: scene.steps.map((step, index) => {
        if (index === 0) return { ...step, title: "16:30", body: "par pahuncho" };
        if (index === 1) return { ...step, title: "18:30", body: "par capsules lo" };
        if (index === 2) return { ...step, title: "Dhaatu", body: "bachao, mask ka signal ka intezaar karo" };
        return step;
      }),
    };
  }
  return { ...scene };
};

export const LEAD_MASKS_DOCUMENTARY_VERTICAL: DocTimeline = {
  ...LEAD_MASKS_DOCUMENTARY,
  id: "LeadMasksDocumentaryVertical",
  title: "The Lead Masks Mystery (Vertical)",
  fps: VERTICAL_FPS,
  scenes: LEAD_MASKS_DOCUMENTARY.scenes.map(withVerticalNotebookText),
};

const verticalSceneComponents = {
  hook: VHook,
  intro: VIntro,
  timeline: VTimeline,
  map: VMap,
  character: VCharacter,
  evidence: VEvidence,
  board: VBoard,
  explanation: VExplanation,
  revelation: VRevelation,
  transition: VTransition,
  conclusion: VConclusion,
  outro: VOutro,
} as const;

export const LeadMasksDocumentaryVertical: React.FC<{ probe?: boolean; debugSafeZones?: boolean }> = ({ probe, debugSafeZones }) => (
  <AbsoluteFill>
    <Documentary timeline={LEAD_MASKS_DOCUMENTARY_VERTICAL} sceneComponents={verticalSceneComponents} probe={false} debugSafeZones={false} />
    <VerticalDocProbe probe={probe ?? false} debug={debugSafeZones ?? false} />
  </AbsoluteFill>
);
