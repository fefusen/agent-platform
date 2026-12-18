import * as Phaser from "phaser";

import { gridToScreen, depthOf } from "./isometric";
import { generateOfficeTextures } from "./textures";

type MapObject = {
  name: string;
  type: string;
  properties?: { name: string; type: string; value: number | string }[];
};

type OfficeMap = {
  width: number;
  height: number;
  layers: {
    name: string;
    type: string;
    data?: number[];
    objects?: MapObject[];
  }[];
};

const AGENT_TEXTURES = ["agent-blue", "agent-pink", "agent-mint", "agent-lavender"];

function prop(object: MapObject, name: string): number {
  const p = object.properties?.find((it) => it.name === name);
  return typeof p?.value === "number" ? p.value : 0;
}

export class OfficeScene extends Phaser.Scene {
  private selected: Phaser.GameObjects.Image | null = null;

  constructor() {
    super("office");
  }

  preload() {
    this.load.json("office-map", "/office/office-map.json");
  }

  create() {
    this.cameras.main.setBackgroundColor("#dce7f0");
    generateOfficeTextures(this);

    const map = this.cache.json.get("office-map") as OfficeMap;
    this.buildFloor(map);
    this.buildObjects(map);

    this.centerCamera(map);

    this.scale.on("resize", () => this.centerCamera(map));

    this.input.on(
      "pointerdown",
      (_pointer: Phaser.Input.Pointer, objects: Phaser.GameObjects.GameObject[]) => {
        if (objects.length > 0) {
          this.select(objects[0] as Phaser.GameObjects.Image);
        } else {
          this.select(null);
        }
      },
    );
  }

  private centerCamera(map: OfficeMap) {
    const cam = this.cameras.main;
    // World content spans roughly x∈[-256,256], y∈[-60,256].
    const center = gridToScreen((map.width - 1) / 2, (map.height - 1) / 2);
    const zoom = Math.min(cam.width / 560, cam.height / 360, 1.4);
    cam.setZoom(zoom);
    // screen = world - scroll * zoom  =>  scroll = (world - screen) / zoom
    cam.setScroll(
      (center.x - cam.width / 2) / zoom,
      (center.y + 12 - cam.height / 2) / zoom,
    );
  }

  private buildFloor(map: OfficeMap) {
    const layer = map.layers.find((l) => l.name === "floor");
    if (!layer?.data) return;
    layer.data.forEach((tile, index) => {
      const gx = index % map.width;
      const gy = Math.floor(index / map.width);
      const { x, y } = gridToScreen(gx, gy);
      const key = tile === 2 ? "floor-2" : "floor-1";
      const tileSprite = this.add.image(x, y, key).setOrigin(0.5, 0).setDepth(depthOf(gx, gy) - 100);
      tileSprite.setData("grid", { gx, gy });
    });
  }

  private buildObjects(map: OfficeMap) {
    const layer = map.layers.find((l) => l.name === "objects");
    const agents = layer?.objects?.filter((o) => o.type === "agent") ?? [];
    const desks = layer?.objects?.filter((o) => o.type === "desk") ?? [];

    // Draw desks first (publishers sit at their desk).
    desks.forEach((desk) => {
      const gx = prop(desk, "gridX");
      const gy = prop(desk, "gridY");
      const { x, y } = gridToScreen(gx, gy);
      const sprite = this.add
        .image(x, y - 16, "desk")
        .setOrigin(0.5, 0.5)
        .setDepth(depthOf(gx, gy));
      sprite.setInteractive({ useHandCursor: true });
      sprite.setData("kind", "desk");
      sprite.setData("label", desk.name);
      this.addLabel(sprite, desk.name);
    });

    // One agent = one little person sprite.
    agents.forEach((agent, i) => {
      const gx = prop(agent, "gridX");
      const gy = prop(agent, "gridY");
      const { x, y } = gridToScreen(gx, gy);
      const texture = AGENT_TEXTURES[i % AGENT_TEXTURES.length];
      const sprite = this.add
        .image(x, y, texture)
        .setOrigin(0.5, 1)
        .setDepth(depthOf(gx, gy));
      sprite.setInteractive({ useHandCursor: true });
      sprite.setData("kind", "agent");
      sprite.setData("label", agent.name);
      this.addLabel(sprite, agent.name);
    });
  }

  private addLabel(sprite: Phaser.GameObjects.Image, text: string) {
    const label = this.add
      .text(0, 0, text, {
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        fontSize: "12px",
        color: "#4b5563",
        backgroundColor: "rgba(255,255,255,0.85)",
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(sprite.depth + 1);
    label.setPosition(sprite.x, sprite.y - sprite.displayHeight / 2 - 10);
  }

  private select(target: Phaser.GameObjects.Image | null) {
    this.selected?.clearTint();
    this.selected = target;
    if (target) {
      target.setTint(0x8b5cf6);
      const kind = target.getData("kind");
      const label = target.getData("label") as string;
      console.log(`[office] selected ${kind}: ${label}`);
    }
  }
}
