import type * as Phaser from "phaser";

import { gridToScreen } from "./isometric";

interface Point {
	x: number;
	y: number;
}
type Palette = readonly [top: number, left: number, right: number];

export const FLOOR_COLORS = [
	0xf1_df_ca, 0xe7_ce_b3, 0xc7_db_ed, 0xd8_e5_d3,
] as const;
const WOOD = [0xf3_d2_ad, 0xc9_99_7b, 0xdd_ad_8a] as const;
const WHITE = [0xff_f7_ee, 0xd7_c8_d0, 0xe6_dc_e2] as const;
const LAVENDER = [0xb8_af_e3, 0x8b_80_ba, 0x9f_93_cd] as const;
const MINT = [0xc7_df_d2, 0x8e_b6_aa, 0xa6_c9_bb] as const;

const project = (gx: number, gy: number, elevation: number): Point => {
	const { x, y } = gridToScreen(gx, gy);
	return { x, y: y - elevation };
};

export const polygon = (
	graphics: Phaser.GameObjects.Graphics,
	color: number,
	points: Point[],
	alpha = 1
) => {
	graphics.fillStyle(color, alpha).fillPoints(points, true);
};

interface Box {
	elevation?: number;
	height: number;
	length: number;
	width: number;
	x: number;
	y: number;
}

export const block = (
	graphics: Phaser.GameObjects.Graphics,
	{ x, y, width, length, height, elevation = 0 }: Box,
	colors: Palette
) => {
	const top = elevation + height;
	const back = project(x, y, top);
	const right = project(x + width, y, top);
	const front = project(x + width, y + length, top);
	const left = project(x, y + length, top);
	const lower = (point: Point) => ({ x: point.x, y: point.y + height });

	polygon(graphics, colors[1], [left, front, lower(front), lower(left)]);
	polygon(graphics, colors[2], [front, right, lower(right), lower(front)]);
	polygon(graphics, colors[0], [back, right, front, left]);
};

export const windowFrame = (
	graphics: Phaser.GameObjects.Graphics,
	from: Point,
	to: Point,
	color: number
) => {
	const sill = 12;
	const top = 62;
	const corners = [
		{ x: from.x, y: from.y - sill },
		{ x: to.x, y: to.y - sill },
		{ x: to.x, y: to.y - top },
		{ x: from.x, y: from.y - top },
	];

	polygon(graphics, color, corners, 0.78);
	const reflection = corners.map(({ x, y }, index) => ({
		x: x + (index === 0 || index === 3 ? 3 : -3) * Math.sign(to.x - from.x),
		y: y + (index < 2 ? -30 : 5),
	}));
	polygon(graphics, 0xff_ff_ff, reflection, 0.33);
	graphics.lineStyle(2, 0xa8_ad_c9, 1).strokePoints(corners, true);
};

const drawDesk = (graphics: Phaser.GameObjects.Graphics) => {
	block(
		graphics,
		{ x: -0.51, y: -0.35, width: 0.17, length: 0.65, height: 18 },
		WHITE
	);
	block(
		graphics,
		{ x: 0.34, y: -0.35, width: 0.17, length: 0.65, height: 18 },
		WHITE
	);
	block(
		graphics,
		{ x: -0.62, y: -0.44, width: 1.24, length: 0.85, height: 5, elevation: 18 },
		WOOD
	);
	block(
		graphics,
		{
			x: -0.33,
			y: -0.14,
			width: 0.46,
			length: 0.07,
			height: 14,
			elevation: 25,
		},
		LAVENDER
	);
	block(
		graphics,
		{
			x: -0.29,
			y: -0.06,
			width: 0.39,
			length: 0.02,
			height: 10,
			elevation: 27,
		},
		[0x47_52_75, 0x54_62_88, 0x46_51_72]
	);
	block(
		graphics,
		{ x: -0.27, y: 0.12, width: 0.42, length: 0.15, height: 2, elevation: 23 },
		WHITE
	);
	block(
		graphics,
		{ x: 0.32, y: 0.14, width: 0.11, length: 0.11, height: 6, elevation: 23 },
		MINT
	);
};

const drawSofa = (graphics: Phaser.GameObjects.Graphics) => {
	block(
		graphics,
		{ x: -0.9, y: -0.43, width: 1.8, length: 0.88, height: 10 },
		LAVENDER
	);
	block(
		graphics,
		{ x: -0.9, y: -0.47, width: 1.8, length: 0.22, height: 20 },
		LAVENDER
	);
	block(
		graphics,
		{ x: -0.88, y: -0.24, width: 0.16, length: 0.68, height: 15 },
		LAVENDER
	);
	block(
		graphics,
		{ x: -0.69, y: -0.23, width: 0.74, length: 0.58, height: 3, elevation: 10 },
		[0xd3_ca_ef, 0xab_9e_d2, 0xba_ae_e0]
	);
	block(
		graphics,
		{ x: 0.08, y: -0.23, width: 0.63, length: 0.58, height: 3, elevation: 10 },
		[0xd3_ca_ef, 0xab_9e_d2, 0xba_ae_e0]
	);
	block(
		graphics,
		{ x: 0.72, y: -0.24, width: 0.18, length: 0.68, height: 15 },
		LAVENDER
	);
};

const drawMeetingTable = (graphics: Phaser.GameObjects.Graphics) => {
	block(
		graphics,
		{ x: -0.62, y: -0.25, width: 0.2, length: 0.45, height: 15 },
		WHITE
	);
	block(
		graphics,
		{ x: 0.42, y: -0.25, width: 0.2, length: 0.45, height: 15 },
		WHITE
	);
	block(
		graphics,
		{ x: -0.87, y: -0.51, width: 1.74, length: 1.02, height: 5, elevation: 15 },
		WOOD
	);
	block(
		graphics,
		{ x: -0.57, y: 0.04, width: 0.38, length: 0.25, height: 2, elevation: 20 },
		WHITE
	);
	block(
		graphics,
		{ x: 0.22, y: -0.26, width: 0.24, length: 0.25, height: 3, elevation: 20 },
		MINT
	);
};

const drawChair = (graphics: Phaser.GameObjects.Graphics) => {
	block(
		graphics,
		{ x: -0.16, y: -0.16, width: 0.32, length: 0.32, height: 6 },
		WHITE
	);
	block(
		graphics,
		{ x: -0.29, y: -0.29, width: 0.58, length: 0.58, height: 5, elevation: 6 },
		MINT
	);
	block(
		graphics,
		{
			x: -0.29,
			y: -0.29,
			width: 0.58,
			length: 0.13,
			height: 10,
			elevation: 11,
		},
		MINT
	);
};

const drawShelf = (graphics: Phaser.GameObjects.Graphics) => {
	block(
		graphics,
		{ x: -0.67, y: -0.28, width: 1.34, length: 0.56, height: 19 },
		WOOD
	);
	block(
		graphics,
		{ x: -0.69, y: -0.29, width: 1.38, length: 0.58, height: 3, elevation: 19 },
		WHITE
	);
	block(
		graphics,
		{ x: -0.5, y: -0.11, width: 0.15, length: 0.29, height: 11, elevation: 22 },
		MINT
	);
	block(
		graphics,
		{
			x: -0.34,
			y: -0.11,
			width: 0.13,
			length: 0.29,
			height: 14,
			elevation: 22,
		},
		LAVENDER
	);
	block(
		graphics,
		{ x: -0.2, y: -0.11, width: 0.12, length: 0.29, height: 9, elevation: 22 },
		WOOD
	);
	block(
		graphics,
		{ x: 0.26, y: -0.12, width: 0.25, length: 0.25, height: 7, elevation: 22 },
		MINT
	);
};

const drawPlant = (graphics: Phaser.GameObjects.Graphics) => {
	graphics.fillStyle(0x80_65_86).fillEllipse(0, 0, 18, 8);
	graphics.fillStyle(0xc5_a6_b8).fillRoundedRect(-9, -13, 18, 14, 4);
	graphics.fillStyle(0x79_5f_78).fillEllipse(0, -13, 18, 7);
	graphics.lineStyle(2, 0x56_88_75).lineBetween(0, -12, 0, -29);
	graphics.fillStyle(0x6b_9c_86).fillEllipse(-6, -23, 17, 12);
	graphics.fillStyle(0x83_b6_9c).fillEllipse(7, -27, 17, 12);
	graphics.fillStyle(0x9c_cc_aa).fillEllipse(0, -35, 11, 17);
};

export const FURNITURE = {
	chair: drawChair,
	desk: drawDesk,
	meeting: drawMeetingTable,
	plant: drawPlant,
	shelf: drawShelf,
	sofa: drawSofa,
};

export const generateOfficeTextures = (scene: Phaser.Scene) => {
	const graphics = scene.add.graphics();
	for (const [key, draw] of Object.entries(FURNITURE)) {
		graphics.translateCanvas(64, 68);
		draw(graphics);
		graphics.generateTexture(key, 128, 92);
		graphics.clear();
	}
	graphics.destroy();
};
