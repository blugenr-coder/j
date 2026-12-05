-- Animal species. Data-driven: ModelBuilder reads `look`, the client animator reads
-- `gait`, the server AI reads the rest. Add a species here and it spawns, animates,
-- appears in the Index and earns income without touching any other file.
--
-- plan:      "quad" (four legs) or "bird" (two legs + wings)
-- gait:      hop | walk | prowl | heavy | waddle | strut
-- scale:     overall size multiplier (1 = rabbit-sized x2)
-- active:    "day" | "night" | "any" (when it appears without a lure)
-- ambient:   true if it wanders the biome on its own; false = only a lure calls it
-- diet:      food tags it accepts (see Foods)

local C = Color3.fromRGB

local Animals = {}

Animals.Data = {
	-- ===================== SUNNY MEADOW =====================
	Rabbit = {
		displayName = "Rabbit", rarity = "Common", biome = "Meadow", diet = { "veg" },
		plan = "quad", gait = "hop", scale = 0.8, walkSpeed = 7, runSpeed = 16, active = "day", ambient = true,
		look = {
			body = Vector3.new(1.5, 1.4, 1.9), head = 1.15, legLen = 0.45, legThick = 0.4,
			ears = "long", tail = "puff", main = C(214, 196, 178), belly = C(250, 244, 236), accent = C(240, 170, 180),
			features = { "cheeks" },
		},
	},
	Squirrel = {
		displayName = "Squirrel", rarity = "Common", biome = "Meadow", diet = { "seed", "fruit" },
		plan = "quad", gait = "hop", scale = 0.6, walkSpeed = 8, runSpeed = 18, active = "day", ambient = true,
		look = {
			body = Vector3.new(1.2, 1.3, 1.8), head = 1.05, legLen = 0.4, legThick = 0.32,
			ears = "pointy", tail = "curl", main = C(196, 110, 52), belly = C(255, 230, 200), accent = C(150, 80, 40),
			features = { "cheeks" },
		},
	},
	Duck = {
		displayName = "Duck", rarity = "Common", biome = "Meadow", diet = { "seed", "veg" },
		plan = "bird", gait = "waddle", scale = 0.8, walkSpeed = 6, runSpeed = 13, active = "day", ambient = true,
		look = {
			body = Vector3.new(1.6, 1.4, 2.0), head = 1.0, legLen = 0.5, neck = 0.4,
			beak = "flat", tail = "short", main = C(255, 236, 120), belly = C(255, 248, 200), accent = C(255, 152, 0),
			features = {},
		},
	},
	Deer = {
		displayName = "Deer", rarity = "Common", biome = "Meadow", diet = { "fruit", "veg" },
		plan = "quad", gait = "walk", scale = 1.3, walkSpeed = 8, runSpeed = 22, active = "day", ambient = true,
		look = {
			body = Vector3.new(1.4, 1.5, 2.6), head = 1.0, legLen = 1.8, legThick = 0.32, neck = 0.8,
			ears = "pointy", tail = "short", main = C(186, 120, 72), belly = C(246, 226, 200), accent = C(110, 72, 44),
			features = { "antlers", "spots" },
		},
	},
	Fox = {
		displayName = "Meadow Fox", rarity = "Common", biome = "Meadow", diet = { "berry", "meat" },
		plan = "quad", gait = "prowl", scale = 0.9, walkSpeed = 9, runSpeed = 20, active = "any", ambient = true,
		look = {
			body = Vector3.new(1.2, 1.2, 2.3), head = 1.05, legLen = 0.8, legThick = 0.3,
			ears = "pointy", tail = "bushy", main = C(214, 170, 110), belly = C(255, 250, 240), accent = C(90, 70, 60),
			features = { "snoutTip" },
		},
	},
	Hedgehog = {
		displayName = "Hedgehog", rarity = "Uncommon", biome = "Meadow", diet = { "berry", "fruit" },
		plan = "quad", gait = "walk", scale = 0.55, walkSpeed = 4, runSpeed = 9, active = "night", ambient = true,
		look = {
			body = Vector3.new(1.6, 1.3, 1.9), head = 0.9, legLen = 0.25, legThick = 0.3,
			ears = "round", tail = "none", main = C(120, 96, 80), belly = C(240, 220, 200), accent = C(80, 60, 50),
			features = { "spikes", "cheeks" },
		},
	},
	Butterfox = {
		displayName = "Butterfox", rarity = "Rare", biome = "Meadow", diet = { "berry", "honey" },
		plan = "quad", gait = "hop", scale = 0.7, walkSpeed = 8, runSpeed = 17, active = "day", ambient = false,
		look = {
			body = Vector3.new(1.2, 1.2, 1.9), head = 1.1, legLen = 0.6, legThick = 0.28,
			ears = "pointy", tail = "bushy", main = C(255, 183, 77), belly = C(255, 243, 224), accent = C(236, 64, 122),
			features = { "wings", "cheeks" },
		},
	},

	-- ===================== WHISPER FOREST =====================
	Raccoon = {
		displayName = "Raccoon", rarity = "Uncommon", biome = "Forest", diet = { "berry", "fish", "fruit" },
		plan = "quad", gait = "walk", scale = 0.85, walkSpeed = 7, runSpeed = 16, active = "night", ambient = true,
		look = {
			body = Vector3.new(1.5, 1.3, 2.0), head = 1.1, legLen = 0.55, legThick = 0.32,
			ears = "round", tail = "ringed", main = C(140, 140, 150), belly = C(220, 220, 225), accent = C(50, 50, 58),
			features = { "mask" },
		},
	},
	RedFox = {
		displayName = "Red Fox", rarity = "Uncommon", biome = "Forest", diet = { "meat", "berry" },
		plan = "quad", gait = "prowl", scale = 0.95, walkSpeed = 9, runSpeed = 21, active = "any", ambient = true,
		look = {
			body = Vector3.new(1.2, 1.2, 2.3), head = 1.05, legLen = 0.8, legThick = 0.3,
			ears = "pointy", tail = "bushy", main = C(230, 100, 30), belly = C(255, 250, 240), accent = C(50, 40, 40),
			features = { "snoutTip" },
		},
	},
	Owl = {
		displayName = "Owl", rarity = "Uncommon", biome = "Forest", diet = { "meat", "seed" },
		plan = "bird", gait = "waddle", scale = 0.85, walkSpeed = 5, runSpeed = 12, active = "night", ambient = true,
		look = {
			body = Vector3.new(1.6, 1.9, 1.5), head = 1.25, legLen = 0.3, neck = 0, upright = true,
			beak = "hook", tail = "short", main = C(141, 110, 85), belly = C(230, 210, 180), accent = C(255, 193, 7),
			features = { "tufts", "bigEyes" },
		},
	},
	Beaver = {
		displayName = "Beaver", rarity = "Uncommon", biome = "Forest", diet = { "veg", "fruit" },
		plan = "quad", gait = "waddle", scale = 0.9, walkSpeed = 6, runSpeed = 12, active = "day", ambient = true,
		look = {
			body = Vector3.new(1.6, 1.4, 2.0), head = 1.05, legLen = 0.35, legThick = 0.36,
			ears = "round", tail = "paddle", main = C(121, 85, 61), belly = C(170, 130, 100), accent = C(60, 40, 30),
			features = { "teeth" },
		},
	},
	Boar = {
		displayName = "Wild Boar", rarity = "Uncommon", biome = "Forest", diet = { "fruit", "veg" },
		plan = "quad", gait = "heavy", scale = 1.15, walkSpeed = 7, runSpeed = 18, active = "any", ambient = true,
		look = {
			body = Vector3.new(1.6, 1.5, 2.4), head = 1.1, legLen = 0.6, legThick = 0.36,
			ears = "pointy", tail = "short", main = C(110, 80, 64), belly = C(140, 108, 90), accent = C(250, 245, 230),
			features = { "tusks", "snout" },
		},
	},
	RedPanda = {
		displayName = "Red Panda", rarity = "Rare", biome = "Forest", diet = { "fruit", "honey" },
		plan = "quad", gait = "walk", scale = 0.85, walkSpeed = 6, runSpeed = 14, active = "day", ambient = false,
		look = {
			body = Vector3.new(1.4, 1.3, 2.0), head = 1.15, legLen = 0.5, legThick = 0.34,
			ears = "round", tail = "ringed", main = C(204, 84, 36), belly = C(60, 40, 36), accent = C(255, 245, 235),
			features = { "cheeks", "faceWhite" },
		},
	},
	Wolf = {
		displayName = "Wolf", rarity = "Rare", biome = "Forest", diet = { "meat" },
		plan = "quad", gait = "prowl", scale = 1.25, walkSpeed = 10, runSpeed = 24, active = "night", ambient = false,
		look = {
			body = Vector3.new(1.3, 1.4, 2.5), head = 1.05, legLen = 1.0, legThick = 0.34,
			ears = "pointy", tail = "bushy", main = C(128, 128, 136), belly = C(220, 220, 225), accent = C(70, 70, 76),
			features = { "snoutTip" },
		},
	},
	BrownBear = {
		displayName = "Brown Bear", rarity = "Rare", biome = "Forest", diet = { "fish", "honey" },
		plan = "quad", gait = "heavy", scale = 1.7, walkSpeed = 7, runSpeed = 18, active = "day", ambient = false,
		look = {
			body = Vector3.new(1.8, 1.7, 2.4), head = 1.1, legLen = 0.7, legThick = 0.5,
			ears = "round", tail = "short", main = C(121, 85, 61), belly = C(161, 120, 90), accent = C(60, 40, 30),
			features = { "snout" },
		},
	},

	-- ===================== FROSTPEAK TUNDRA =====================
	SnowHare = {
		displayName = "Snow Hare", rarity = "Common", biome = "Snow", diet = { "veg" },
		plan = "quad", gait = "hop", scale = 0.85, walkSpeed = 8, runSpeed = 18, active = "any", ambient = true,
		look = {
			body = Vector3.new(1.5, 1.4, 1.9), head = 1.15, legLen = 0.45, legThick = 0.4,
			ears = "long", tail = "puff", main = C(245, 248, 255), belly = C(255, 255, 255), accent = C(200, 220, 255),
			features = { "cheeks" },
		},
	},
	Penguin = {
		displayName = "Penguin", rarity = "Uncommon", biome = "Snow", diet = { "fish" },
		plan = "bird", gait = "waddle", scale = 0.9, walkSpeed = 5, runSpeed = 10, active = "any", ambient = true,
		look = {
			body = Vector3.new(1.5, 2.0, 1.4), head = 1.05, legLen = 0.25, neck = 0, upright = true,
			beak = "pointy", tail = "short", main = C(40, 44, 56), belly = C(250, 250, 250), accent = C(255, 167, 38),
			features = { "cheeks" },
		},
	},
	SnowyOwl = {
		displayName = "Snowy Owl", rarity = "Rare", biome = "Snow", diet = { "meat", "seed" },
		plan = "bird", gait = "waddle", scale = 0.9, walkSpeed = 5, runSpeed = 12, active = "night", ambient = false,
		look = {
			body = Vector3.new(1.6, 1.9, 1.5), head = 1.25, legLen = 0.3, neck = 0, upright = true,
			beak = "hook", tail = "short", main = C(250, 250, 255), belly = C(255, 255, 255), accent = C(255, 213, 79),
			features = { "bigEyes", "flecks" },
		},
	},
	SnowLeopard = {
		displayName = "Snow Leopard", rarity = "Epic", biome = "Snow", diet = { "meat" },
		plan = "quad", gait = "prowl", scale = 1.3, walkSpeed = 9, runSpeed = 24, active = "any", ambient = false,
		look = {
			body = Vector3.new(1.3, 1.3, 2.6), head = 1.0, legLen = 0.8, legThick = 0.38,
			ears = "round", tail = "long", main = C(225, 225, 220), belly = C(250, 250, 248), accent = C(90, 90, 100),
			features = { "spots" },
		},
	},
	PolarBear = {
		displayName = "Polar Bear", rarity = "Epic", biome = "Snow", diet = { "fish" },
		plan = "quad", gait = "heavy", scale = 1.9, walkSpeed = 7, runSpeed = 18, active = "any", ambient = false,
		look = {
			body = Vector3.new(1.8, 1.7, 2.5), head = 1.05, legLen = 0.75, legThick = 0.52,
			ears = "round", tail = "short", main = C(250, 250, 245), belly = C(240, 240, 235), accent = C(40, 40, 46),
			features = { "snout" },
		},
	},
	ArcticWolf = {
		displayName = "Arctic Wolf", rarity = "Legendary", biome = "Snow", diet = { "meat" },
		plan = "quad", gait = "prowl", scale = 1.4, walkSpeed = 10, runSpeed = 26, active = "night", ambient = false,
		look = {
			body = Vector3.new(1.3, 1.4, 2.5), head = 1.05, legLen = 1.0, legThick = 0.34,
			ears = "pointy", tail = "bushy", main = C(245, 250, 255), belly = C(255, 255, 255), accent = C(144, 202, 249),
			features = { "snoutTip", "aura" },
		},
	},

	-- ===================== EMERALD JUNGLE =====================
	Monkey = {
		displayName = "Monkey", rarity = "Common", biome = "Jungle", diet = { "banana", "fruit" },
		plan = "quad", gait = "hop", scale = 0.8, walkSpeed = 8, runSpeed = 18, active = "day", ambient = true,
		look = {
			body = Vector3.new(1.3, 1.4, 1.7), head = 1.15, legLen = 0.7, legThick = 0.3,
			ears = "side", tail = "long", main = C(121, 85, 61), belly = C(230, 200, 170), accent = C(230, 200, 170),
			features = { "faceWhite" },
		},
	},
	Parrot = {
		displayName = "Parrot", rarity = "Common", biome = "Jungle", diet = { "seed", "fruit" },
		plan = "bird", gait = "waddle", scale = 0.7, walkSpeed = 6, runSpeed = 14, active = "day", ambient = true,
		look = {
			body = Vector3.new(1.3, 1.6, 1.4), head = 1.0, legLen = 0.3, neck = 0, upright = true,
			beak = "hook", tail = "long", main = C(229, 57, 53), belly = C(255, 235, 59), accent = C(33, 150, 243),
			features = {},
		},
	},
	Flamingo = {
		displayName = "Flamingo", rarity = "Rare", biome = "Jungle", diet = { "fish", "seed" },
		plan = "bird", gait = "strut", scale = 1.1, walkSpeed = 6, runSpeed = 15, active = "day", ambient = false,
		look = {
			body = Vector3.new(1.4, 1.2, 1.9), head = 0.85, legLen = 2.4, neck = 1.8,
			beak = "bent", tail = "short", main = C(248, 143, 180), belly = C(255, 190, 210), accent = C(40, 40, 40),
			features = {},
		},
	},
	Peacock = {
		displayName = "Peacock", rarity = "Rare", biome = "Jungle", diet = { "seed", "berry" },
		plan = "bird", gait = "strut", scale = 1.0, walkSpeed = 6, runSpeed = 14, active = "day", ambient = false,
		look = {
			body = Vector3.new(1.3, 1.3, 1.8), head = 0.85, legLen = 1.0, neck = 0.9,
			beak = "pointy", tail = "fan", main = C(21, 101, 192), belly = C(0, 150, 136), accent = C(255, 214, 0),
			features = { "crest" },
		},
	},
	BengalTiger = {
		displayName = "Bengal Tiger", rarity = "Epic", biome = "Jungle", diet = { "meat" },
		plan = "quad", gait = "prowl", scale = 1.6, walkSpeed = 9, runSpeed = 24, active = "any", ambient = false,
		look = {
			body = Vector3.new(1.4, 1.4, 2.6), head = 1.05, legLen = 0.85, legThick = 0.42,
			ears = "round", tail = "long", main = C(245, 124, 0), belly = C(255, 248, 235), accent = C(40, 30, 30),
			features = { "stripes" },
		},
	},
	GiantPanda = {
		displayName = "Giant Panda", rarity = "Epic", biome = "Jungle", diet = { "veg", "honey" },
		plan = "quad", gait = "heavy", scale = 1.6, walkSpeed = 6, runSpeed = 13, active = "day", ambient = false,
		look = {
			body = Vector3.new(1.8, 1.7, 2.2), head = 1.2, legLen = 0.65, legThick = 0.5,
			ears = "round", tail = "short", main = C(250, 250, 250), belly = C(250, 250, 250), accent = C(30, 30, 34),
			features = { "pandaPatches" },
		},
	},
	GoldenLion = {
		displayName = "Golden Lion", rarity = "Legendary", biome = "Jungle", diet = { "meat" },
		plan = "quad", gait = "prowl", scale = 1.7, walkSpeed = 9, runSpeed = 24, active = "day", ambient = false,
		look = {
			body = Vector3.new(1.4, 1.5, 2.6), head = 1.1, legLen = 0.9, legThick = 0.44,
			ears = "round", tail = "tuft", main = C(255, 202, 40), belly = C(255, 236, 179), accent = C(230, 140, 20),
			features = { "mane", "aura" }, material = Enum.Material.SmoothPlastic, shine = true,
		},
	},
	WhiteTiger = {
		displayName = "White Tiger", rarity = "Legendary", biome = "Jungle", diet = { "meat" },
		plan = "quad", gait = "prowl", scale = 1.6, walkSpeed = 9, runSpeed = 24, active = "night", ambient = false,
		look = {
			body = Vector3.new(1.4, 1.4, 2.6), head = 1.05, legLen = 0.85, legThick = 0.42,
			ears = "round", tail = "long", main = C(248, 248, 252), belly = C(255, 255, 255), accent = C(50, 50, 70),
			features = { "stripes", "aura", "blueEyes" },
		},
	},

	-- ===================== STARFALL GROVE =====================
	GlowBunny = {
		displayName = "Glow Bunny", rarity = "Rare", biome = "Mystic", diet = { "veg", "magic" },
		plan = "quad", gait = "hop", scale = 0.85, walkSpeed = 8, runSpeed = 18, active = "any", ambient = true,
		look = {
			body = Vector3.new(1.5, 1.4, 1.9), head = 1.15, legLen = 0.45, legThick = 0.4,
			ears = "long", tail = "puff", main = C(200, 180, 255), belly = C(240, 235, 255), accent = C(128, 255, 234),
			features = { "cheeks", "glow" },
		},
	},
	CrystalDeer = {
		displayName = "Crystal Deer", rarity = "Mythical", biome = "Mystic", diet = { "magic" },
		plan = "quad", gait = "walk", scale = 1.4, walkSpeed = 8, runSpeed = 22, active = "any", ambient = false,
		look = {
			body = Vector3.new(1.4, 1.5, 2.6), head = 1.0, legLen = 1.8, legThick = 0.32, neck = 0.8,
			ears = "pointy", tail = "short", main = C(178, 235, 242), belly = C(224, 247, 250), accent = C(128, 222, 234),
			features = { "crystalAntlers", "glow", "aura" }, material = Enum.Material.Glass,
		},
	},
	Phoenix = {
		displayName = "Phoenix", rarity = "Mythical", biome = "Mystic", diet = { "magic" },
		plan = "bird", gait = "strut", scale = 1.2, walkSpeed = 7, runSpeed = 18, active = "day", ambient = false,
		look = {
			body = Vector3.new(1.4, 1.4, 1.9), head = 0.95, legLen = 0.9, neck = 0.7,
			beak = "hook", tail = "flame", main = C(255, 87, 34), belly = C(255, 193, 7), accent = C(255, 235, 59),
			features = { "crest", "fire", "aura" },
		},
	},
	CelestialFox = {
		displayName = "Celestial Fox", rarity = "Mythical", biome = "Mystic", diet = { "magic" },
		plan = "quad", gait = "prowl", scale = 1.1, walkSpeed = 10, runSpeed = 24, active = "night", ambient = false,
		look = {
			body = Vector3.new(1.2, 1.2, 2.3), head = 1.05, legLen = 0.8, legThick = 0.3,
			ears = "pointy", tail = "multi", main = C(63, 81, 181), belly = C(197, 202, 233), accent = C(255, 255, 255),
			features = { "stars", "glow", "aura" },
		},
	},
	AncientDragon = {
		displayName = "Ancient Dragon", rarity = "Secret", biome = "Mystic", diet = { "magic" },
		plan = "quad", gait = "heavy", scale = 2.2, walkSpeed = 8, runSpeed = 20, active = "night", ambient = false,
		look = {
			body = Vector3.new(1.6, 1.5, 2.8), head = 1.1, legLen = 0.9, legThick = 0.48, neck = 0.9,
			ears = "none", tail = "long", main = C(46, 125, 50), belly = C(255, 213, 79), accent = C(27, 94, 32),
			features = { "horns", "dragonWings", "spikes", "aura", "fire" },
		},
	},
	CosmicPhoenix = {
		displayName = "Cosmic Phoenix", rarity = "Secret", biome = "Mystic", diet = { "magic" },
		plan = "bird", gait = "strut", scale = 1.4, walkSpeed = 8, runSpeed = 20, active = "night", ambient = false,
		look = {
			body = Vector3.new(1.4, 1.4, 1.9), head = 0.95, legLen = 0.9, neck = 0.7,
			beak = "hook", tail = "flame", main = C(49, 27, 146), belly = C(124, 77, 255), accent = C(0, 229, 255),
			features = { "crest", "stars", "aura", "glow" },
		},
	},
	CelestialStag = {
		displayName = "Golden Celestial Stag", rarity = "Secret", biome = "Mystic", diet = { "magic" },
		plan = "quad", gait = "walk", scale = 1.8, walkSpeed = 9, runSpeed = 24, active = "day", ambient = false,
		look = {
			body = Vector3.new(1.4, 1.5, 2.6), head = 1.0, legLen = 1.9, legThick = 0.34, neck = 0.9,
			ears = "pointy", tail = "short", main = C(255, 213, 79), belly = C(255, 248, 225), accent = C(255, 255, 255),
			features = { "crystalAntlers", "stars", "aura", "glow" }, shine = true,
		},
	},
}

-- Stable display order for the Index: by biome, then rarity.
Animals.Order = {}
do
	local Biomes = require(script.Parent.Biomes)
	local Rarities = require(script.Parent.Rarities)
	for id in pairs(Animals.Data) do
		table.insert(Animals.Order, id)
	end
	table.sort(Animals.Order, function(a, b)
		local A, B = Animals.Data[a], Animals.Data[b]
		local ba, bb = Biomes.index(A.biome), Biomes.index(B.biome)
		if ba ~= bb then
			return ba < bb
		end
		local ra, rb = Rarities.rank(A.rarity), Rarities.rank(B.rarity)
		if ra ~= rb then
			return ra < rb
		end
		return a < b
	end)
end

function Animals.get(id)
	return Animals.Data[id]
end

function Animals.hasFeature(def, feature)
	for _, f in ipairs(def.look.features) do
		if f == feature then
			return true
		end
	end
	return false
end

return Animals
