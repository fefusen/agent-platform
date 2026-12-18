import * as Phaser from "phaser";

import {
	AGENT_COLORS,
	createAgentSprite,
	loadCharacters,
	prepareCharacters,
} from "./characters";
import { depthOf, gridToScreen, TILE_H, TILE_W } from "./isometric";
import {
	block,
	FLOOR_COLORS,
	generateOfficeTextures,
	polygon,
	windowFrame,
} from "./textures";

interface MapObject {
	id: number;
	name: string;
	properties?: { name: string; value: number | string }[];
	type: string;
}

interface OfficeMap {
	height: number;
	layers: {
		name: string;
		data?: number[];
		objects?: MapObject[];
	}[];
	width: number;
}

export interface OfficeMember {
	color: string;
	id: number;
	kind: "agent" | "desk";
	name: string;
}

interface OfficeOptions {
	onError: () => void;
	onReady: (members: OfficeMember[]) => void;
	onSelect: (id: number | null) => void;
	preview: boolean;
}

const coordinate = (object: MapObject, name: string) => {
	const value = object.properties?.find((item) => item.name === name)?.value;
	return typeof value === "number" ? value : 0;
};

const FLOOR_DEPTH = -100;
const WINDOW_HEIGHT = 62;
const TEXTURE_ORIGIN_X = 64;
const TEXTURE_ORIGIN_Y = 68;
const AGENT_PREFIX = /^Agent /u;

type OfficeObject = Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;

export class OfficeScene extends Phaser.Scene {
	private readonly options: OfficeOptions;
	private selection?: Phaser.GameObjects.Graphics;
	private readonly targets = new Map<number, OfficeObject>();

	constructor(options: OfficeOptions) {
		super("office");
		this.options = options;
	}

	preload() {
		this.load.json("office-map", "/office/office-map.json");
		loadCharacters(this);
	}

	create() {
		const map: OfficeMap | undefined = this.cache.json.get("office-map");
		if (!(map && prepareCharacters(this))) {
			this.options.onError();
			return;
		}

		generateOfficeTextures(this);
		this.buildRoom(map);
		this.selection = this.add.graphics().setDepth(FLOOR_DEPTH + 2);
		this.options.onReady(this.buildObjects(map));

		const resize = () => this.centerCamera(map);
		resize();
		this.scale.on("resize", resize);
		this.events.once("shutdown", () => {
			this.scale.off("resize", resize);
			this.targets.clear();
		});

		this.input.on(
			"pointerdown",
			(
				_pointer: Phaser.Input.Pointer,
				objects: Phaser.GameObjects.GameObject[]
			) => {
				if (objects.length === 0) {
					this.select(null);
				}
			}
		);
	}

	select(id: number | null) {
		this.selection?.clear();
		const target = id === null ? undefined : this.targets.get(id);
		if (target) {
			target.emit("office-select");
			this.selection
				?.fillStyle(0x9e_83_e5, 0.25)
				.fillEllipse(target.x, target.y + 1, 52, 24)
				.lineStyle(2, 0x8a_69_d0, 0.95)
				.strokeEllipse(target.x, target.y + 1, 52, 24);
		}
		this.options.onSelect(id);
	}

	private centerCamera(map: OfficeMap) {
		const camera = this.cameras.main;
		const center = gridToScreen(map.width / 2, map.height / 2);
		const width = ((map.width + map.height) * TILE_W) / 2;
		const height = ((map.width + map.height) * TILE_H) / 2 + WINDOW_HEIGHT + 22;
		const padding = this.options.preview ? 28 : 34;
		const zoom = Math.min(
			(camera.width - padding) / width,
			(camera.height - padding) / height,
			1.38
		);
		camera.setZoom(Math.max(0.1, zoom));
		camera.centerOn(center.x, center.y - 22);
	}

	private buildRoom(map: OfficeMap) {
		const floor = this.add.graphics().setDepth(FLOOR_DEPTH);
		const shadow = this.add.graphics().setDepth(FLOOR_DEPTH - 1);
		const outline = [
			gridToScreen(0, 0),
			gridToScreen(map.width, 0),
			gridToScreen(map.width, map.height),
			gridToScreen(0, map.height),
		];
		for (const offset of [5, 10, 16]) {
			polygon(
				shadow,
				0x77_74_9d,
				outline.map(({ x, y }) => ({ x: x * 1.02, y: y + 14 + offset })),
				0.09
			);
		}
		block(
			floor,
			{
				x: 0,
				y: 0,
				width: map.width,
				length: map.height,
				height: 15,
				elevation: -15,
			},
			[0xf1_df_ca, 0xbf_ae_bd, 0xaa_a0_b8]
		);

		const tiles =
			map.layers.find((layer) => layer.name === "floor")?.data ?? [];
		for (const [index, tile] of tiles.entries()) {
			if (tile === 0) {
				continue;
			}
			const x = index % map.width;
			const y = Math.floor(index / map.width);
			const points = [
				gridToScreen(x, y),
				gridToScreen(x + 1, y),
				gridToScreen(x + 1, y + 1),
				gridToScreen(x, y + 1),
			];
			polygon(floor, FLOOR_COLORS[tile - 1] ?? FLOOR_COLORS[0], points);
			floor.lineStyle(1, 0xff_ff_ff, 0.36).strokePoints(points, true);
		}

		const walls = this.add.graphics().setDepth(FLOOR_DEPTH + 1);
		block(
			walls,
			{ x: 0, y: 0, width: map.width, length: 0.12, height: 12 },
			[0xf5_f0_fb, 0xae_b1_cb, 0xc4_c7_db]
		);
		block(
			walls,
			{ x: 0, y: 0, width: 0.12, length: map.height, height: 12 },
			[0xf5_f0_fb, 0xae_b1_cb, 0xc4_c7_db]
		);
		for (let x = 0; x < map.width; x += 1) {
			windowFrame(
				walls,
				gridToScreen(x, 0.08),
				gridToScreen(x + 1, 0.08),
				0xd7_de_f5
			);
		}
		for (let y = 0; y < map.height; y += 1) {
			windowFrame(
				walls,
				gridToScreen(0.08, y),
				gridToScreen(0.08, y + 1),
				0xe5_de_f4
			);
		}
	}

	private buildObjects(map: OfficeMap): OfficeMember[] {
		const objects =
			map.layers.find((layer) => layer.name === "objects")?.objects ?? [];
		const shadows = this.add.graphics().setDepth(FLOOR_DEPTH + 1);
		const members: OfficeMember[] = [];
		let agentIndex = 0;

		for (const object of objects) {
			const kind = object.type;
			const isAgent = kind === "agent";
			const index = agentIndex % AGENT_COLORS.length;
			if (!(isAgent || this.textures.exists(object.type))) {
				continue;
			}
			if (isAgent) {
				agentIndex += 1;
			}

			const gx = coordinate(object, "gridX");
			const gy = coordinate(object, "gridY");
			const { x, y } = gridToScreen(gx, gy);
			shadows
				.fillStyle(0x50_45_65, 0.14)
				.fillEllipse(x, y + 2, isAgent ? 26 : 48, isAgent ? 10 : 16);
			const sprite = isAgent
				? createAgentSprite(this, x, y, index)
				: this.add
						.image(x, y, object.type)
						.setOrigin(TEXTURE_ORIGIN_X / 128, TEXTURE_ORIGIN_Y / 92);
			sprite.setDepth(depthOf(gx, gy));

			if (this.options.preview || (kind !== "agent" && kind !== "desk")) {
				continue;
			}

			const color = isAgent ? AGENT_COLORS[index] : "#a36549";
			const member = {
				id: object.id,
				name: object.name,
				kind,
				color,
			} satisfies OfficeMember;
			this.registerTarget(sprite, member);
			members.push(member);
		}

		return members;
	}

	private registerTarget(sprite: OfficeObject, member: OfficeMember) {
		const isAgent = member.kind === "agent";
		const hitArea = isAgent
			? new Phaser.Geom.Rectangle(1, 1, 22, 30)
			: new Phaser.Geom.Rectangle(27, 26, 74, 50);
		sprite.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);
		if (sprite.input) {
			sprite.input.cursor = "pointer";
		}
		sprite.on("pointerdown", () => this.select(member.id));
		this.targets.set(member.id, sprite);

		if (isAgent) {
			const name = this.add
				.text(sprite.x, sprite.y - 65, member.name.replace(AGENT_PREFIX, ""), {
					fontFamily: "system-ui, sans-serif",
					fontSize: "11px",
					fontStyle: "bold",
					color: "#494160",
					resolution: 2,
					padding: { x: 6, y: 3 },
				})
				.setOrigin(0.5, 1)
				.setDepth(51);
			this.add
				.graphics()
				.setDepth(50)
				.fillStyle(0xff_fa_f7)
				.fillRoundedRect(
					name.x - name.width / 2,
					name.y - name.height,
					name.width,
					name.height,
					5
				);
		}
	}
}
