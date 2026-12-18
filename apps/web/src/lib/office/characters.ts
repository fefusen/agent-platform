import * as Phaser from "phaser";

const CHARACTER_SHEET = "office-characters";
const FRAME_WIDTH = 24;
const FRAME_HEIGHT = 32;
const FOOT_Y = 30;
const CHARACTER_SCALE = 2;
const FRAMES_PER_ROW = 4;

// Rows from Pixel Studio's procedural art: frontend, designer, backend, architect.
export const AGENT_COLORS = [
	"#28798d",
	"#a34968",
	"#47745b",
	"#69577e",
] as const;

export const loadCharacters = (scene: Phaser.Scene) => {
	scene.load.spritesheet(CHARACTER_SHEET, "/office/agent-characters.png", {
		frameWidth: FRAME_WIDTH,
		frameHeight: FRAME_HEIGHT,
	});
};

export const prepareCharacters = (scene: Phaser.Scene) => {
	if (!scene.textures.exists(CHARACTER_SHEET)) {
		return false;
	}
	scene.textures
		.get(CHARACTER_SHEET)
		.setFilter(Phaser.Textures.FilterMode.NEAREST);
	return true;
};

export const createAgentSprite = (
	scene: Phaser.Scene,
	x: number,
	y: number,
	row: number
) => {
	const start = row * FRAMES_PER_ROW;
	const sprite = scene.add
		.sprite(x, y, CHARACTER_SHEET, start)
		.setOrigin(0.5, FOOT_Y / FRAME_HEIGHT)
		.setScale(CHARACTER_SCALE);
	const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
	if (motion.matches) {
		return sprite;
	}

	const idle = `office-agent-idle-${row}`;
	const greet = `office-agent-greet-${row}`;
	if (!scene.anims.exists(idle)) {
		scene.anims.create({
			key: idle,
			frames: scene.anims.generateFrameNumbers(CHARACTER_SHEET, {
				start,
				end: start + 1,
			}),
			frameRate: 2,
			repeat: -1,
		});
		scene.anims.create({
			key: greet,
			frames: scene.anims.generateFrameNumbers(CHARACTER_SHEET, {
				start: start + 2,
				end: start + 3,
			}),
			frameRate: 4,
		});
	}

	sprite.play({ key: idle, delay: row * 140 });
	sprite.on(Phaser.Animations.Events.ANIMATION_COMPLETE, () =>
		sprite.play(idle)
	);
	sprite.on("office-select", () => sprite.play(greet, true));
	return sprite;
};
