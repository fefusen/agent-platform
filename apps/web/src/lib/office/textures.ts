import * as Phaser from "phaser";

const TILE_W = 64;
const TILE_H = 32;

/** Draw an isometric diamond (flat floor tile) and register it as a texture. */
function makeFloorTexture(scene: Phaser.Scene, key: string, fill: number, stroke: number) {
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  g.fillStyle(fill, 1);
  g.beginPath();
  g.moveTo(TILE_W / 2, 0);
  g.lineTo(TILE_W, TILE_H / 2);
  g.lineTo(TILE_W / 2, TILE_H);
  g.lineTo(0, TILE_H / 2);
  g.closePath();
  g.fillPath();
  if (stroke !== undefined) {
    g.lineStyle(1.5, stroke, 0.55);
    g.strokePath();
  }
  g.generateTexture(key, TILE_W, TILE_H);
  g.destroy();
}

/** Draw a small desk (raised isometric box) for a task publisher. */
function makeDeskTexture(scene: Phaser.Scene, key: string) {
  if (scene.textures.exists(key)) return;
  const W = 64;
  const H = 48;
  const g = scene.add.graphics();
  const cx = W / 2;
  const topY = 6;
  const midY = 22;
  const bottomY = 38;

  // Top face (diamond)
  g.fillStyle(0xffffff, 1);
  g.beginPath();
  g.moveTo(cx, topY);
  g.lineTo(W, topY + TILE_H / 2 - 8);
  g.lineTo(cx, topY + TILE_H - 16);
  g.lineTo(0, topY + TILE_H / 2 - 8);
  g.closePath();
  g.fillPath();
  g.lineStyle(1, 0xd7dbe0, 1);
  g.strokePath();

  // Left face
  g.fillStyle(0xdfe6ee, 1);
  g.beginPath();
  g.moveTo(0, topY + TILE_H / 2 - 8);
  g.lineTo(cx, topY + TILE_H - 16);
  g.lineTo(cx, midY);
  g.lineTo(0, midY - 8);
  g.closePath();
  g.fillPath();

  // Right face
  g.fillStyle(0xcbd6e2, 1);
  g.beginPath();
  g.moveTo(cx, topY + TILE_H - 16);
  g.lineTo(W, topY + TILE_H / 2 - 8);
  g.lineTo(W, midY - 8);
  g.lineTo(cx, midY);
  g.closePath();
  g.fillPath();

  g.generateTexture(key, W, H);
  g.destroy();
}

/** Draw a tiny "person" (little agent): head + body. */
function makeAgentTexture(scene: Phaser.Scene, key: string, bodyColor: number) {
  if (scene.textures.exists(key)) return;
  const W = 24;
  const H = 32;
  const g = scene.add.graphics();

  // Body
  g.fillStyle(bodyColor, 1);
  g.fillRoundedRect(5, 16, 14, 14, 5);
  // Legs
  g.fillStyle(0x2f3640, 1);
  g.fillRect(7, 28, 3, 4);
  g.fillRect(14, 28, 3, 4);
  // Head
  g.fillStyle(0xf5d7b0, 1);
  g.fillCircle(12, 8, 7);
  // Hair
  g.fillStyle(0x5b3a1e, 1);
  g.slice(12, 8, 7, Math.PI, 0, false);
  g.fillPath();
  // Eyes
  g.fillStyle(0x222831, 1);
  g.fillCircle(10, 8, 1);
  g.fillCircle(14, 8, 1);

  g.generateTexture(key, W, H);
  g.destroy();
}

export function generateOfficeTextures(scene: Phaser.Scene) {
  makeFloorTexture(scene, "floor-1", 0xbcd9c8, 0x7fb598);
  makeFloorTexture(scene, "floor-2", 0x97bfa6, 0x6b9a80);
  makeDeskTexture(scene, "desk");
  makeAgentTexture(scene, "agent-blue", 0x5b8def);
  makeAgentTexture(scene, "agent-pink", 0xe56ba4);
  makeAgentTexture(scene, "agent-mint", 0x2fbf9b);
  makeAgentTexture(scene, "agent-lavender", 0x8b6fe0);
}
