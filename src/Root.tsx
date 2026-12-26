import React from "react";
import { Composition, Folder } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./layout";
import { PlaceholderSheet } from "./dev/PlaceholderSheet";
import { REELS } from "./reels/registry";
import { timelineDuration } from "./documentary/Documentary";
import { UntoldStoryDemo, UNTOLD_STORY_DEMO } from "./documentary/compositions/UntoldStoryDemo";
import { LeadMasksDocumentary, LEAD_MASKS_DOCUMENTARY } from "./documentary/compositions/LeadMasksDocumentary";
import { LeadMasksDocumentaryVertical, LEAD_MASKS_DOCUMENTARY_VERTICAL } from "./documentary/compositions/LeadMasksDocumentaryVertical";
import { CiaJfkOswaldVertical, getCiaJfkDuration } from "./documentary/compositions/CiaJfkOswaldVertical";
import { U2PowersVertical, U2_POWERS_DURATION } from "./documentary/compositions/U2PowersVertical";
import { CyberHookDemo, CYBER_HOOK_DURATION } from "./documentary/compositions/CyberHookDemo";
import { Rbi2000Vertical, RBI_2000_DURATION } from "./documentary/compositions/Rbi2000Vertical";
import { RoopkundVertical, ROOPKUND_DURATION } from "./documentary/compositions/RoopkundVertical";

export const Root: React.FC = () => (
  <>
    {REELS.map((r) => (
      <React.Fragment key={r.id}>
        <Composition id={r.id} component={r.Component} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={r.durationInFrames} defaultProps={{}} />
        {r.variants?.length ? (
          <Folder name={`${r.id}-variants`}>
            {r.variants.map((v) => (
              <Composition
                key={v.suffix}
                id={`${r.id}-${v.suffix}`}
                component={r.Component}
                width={WIDTH}
                height={HEIGHT}
                fps={FPS}
                durationInFrames={r.durationInFrames}
                defaultProps={v.props}
              />
            ))}
          </Folder>
        ) : null}
      </React.Fragment>
    ))}
    <Folder name="Documentary">
      <Composition
        id="UntoldStoryDemo"
        component={UntoldStoryDemo}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={timelineDuration(UNTOLD_STORY_DEMO)}
        defaultProps={{}}
      />
      <Composition
        id="LeadMasksDocumentary"
        component={LeadMasksDocumentary}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={timelineDuration(LEAD_MASKS_DOCUMENTARY)}
        defaultProps={{}}
      />
      <Composition
        id="LeadMasksDocumentaryVertical"
        component={LeadMasksDocumentaryVertical}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={timelineDuration(LEAD_MASKS_DOCUMENTARY_VERTICAL)}
        defaultProps={{}}
      />
      <Composition
        id="CiaJfkOswaldVertical"
        component={CiaJfkOswaldVertical}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={getCiaJfkDuration("hinglish")}
        defaultProps={{ lang: "hinglish" }}
      />
      <Composition
        id="CiaJfkOswaldVerticalEn"
        component={CiaJfkOswaldVertical}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={getCiaJfkDuration("en")}
        defaultProps={{ lang: "en" }}
      />
      <Composition
        id="U2PowersVertical"
        component={U2PowersVertical}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={U2_POWERS_DURATION}
        defaultProps={{ probe: false, debugSafeZones: false }}
      />
      <Composition
        id="CyberHookDemo"
        component={CyberHookDemo}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={CYBER_HOOK_DURATION}
        defaultProps={{}}
      />
      <Composition
        id="Rbi2000Vertical"
        component={Rbi2000Vertical}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={RBI_2000_DURATION}
        defaultProps={{}}
      />
      <Composition
        id="RoopkundVertical"
        component={RoopkundVertical}
        width={WIDTH}
        height={HEIGHT}
        fps={FPS}
        durationInFrames={ROOPKUND_DURATION}
        defaultProps={{}}
      />
    </Folder>
    <Folder name="Dev">
      <Composition id="PlaceholderSheet-Illustrated" component={PlaceholderSheet} width={2000} height={1600} fps={1} durationInFrames={1} defaultProps={{ look: "illustrated" as const }} />
      <Composition id="PlaceholderSheet-Pixel" component={PlaceholderSheet} width={2000} height={1600} fps={1} durationInFrames={1} defaultProps={{ look: "pixel" as const }} />
    </Folder>
  </>
);
