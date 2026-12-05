-- Food lures. Data-driven: add a food here and it appears in the shop and hotbar.
--
-- tags:          what diets the food satisfies (see Animals.diet). "any" satisfies every
--                ordinary diet; "magic" is required by mythical and secret animals.
-- throwForce:    multiplier on the player's launch speed (heavier food flies less far).
-- radius:        detection radius multiplier on the player's base lure radius.
-- attraction:    multiplier on how quickly animals commit to the lure.
-- rarityBoost:   multiplies the spawn weight of each rarity when this lure calls a visitor.
-- bites:         how many animals can eat from one throw.
-- price:         coins per unit (0 = free and unlimited).
-- unlockBiome:   the biome that must be unlocked before the food can be bought.

local Foods = {}

Foods.Order = {
	"Carrot", "Apple", "Seeds", "Berries", "Banana", "Fish", "Honey", "Meat",
	"GoldenFood", "RainbowFood", "MagicalFood",
}

Foods.Data = {
	Carrot = {
		displayName = "Carrot",
		rarity = "Common",
		tags = { "veg" },
		throwForce = 1.0,
		radius = 1.0,
		attraction = 1.0,
		bites = 1,
		price = 0,
		infinite = true,
		unlockBiome = "Meadow",
		model = { shape = "carrot", color = Color3.fromRGB(255, 140, 26), accent = Color3.fromRGB(76, 175, 80) },
		rarityBoost = {},
		description = "Free and endless. Rabbits and hares love it.",
	},
	Apple = {
		displayName = "Apple",
		rarity = "Common",
		tags = { "fruit" },
		throwForce = 1.0,
		radius = 1.05,
		attraction = 1.1,
		bites = 1,
		price = 3,
		unlockBiome = "Meadow",
		model = { shape = "round", color = Color3.fromRGB(229, 57, 53), accent = Color3.fromRGB(76, 175, 80) },
		rarityBoost = {},
		description = "Crunchy and sweet. Deer can't resist.",
	},
	Seeds = {
		displayName = "Seed Pouch",
		rarity = "Common",
		tags = { "seed" },
		throwForce = 1.1,
		radius = 1.15,
		attraction = 1.0,
		bites = 2,
		price = 4,
		unlockBiome = "Meadow",
		model = { shape = "pouch", color = Color3.fromRGB(194, 150, 96), accent = Color3.fromRGB(255, 224, 130) },
		rarityBoost = {},
		description = "Scatters on landing. Birds and squirrels flock to it.",
	},
	Berries = {
		displayName = "Berries",
		rarity = "Uncommon",
		tags = { "berry", "fruit" },
		throwForce = 1.05,
		radius = 1.1,
		attraction = 1.2,
		bites = 1,
		price = 12,
		unlockBiome = "Meadow",
		model = { shape = "cluster", color = Color3.fromRGB(123, 31, 162), accent = Color3.fromRGB(76, 175, 80) },
		rarityBoost = { Uncommon = 1.3 },
		description = "Foxes and raccoons follow the scent.",
	},
	Banana = {
		displayName = "Banana",
		rarity = "Uncommon",
		tags = { "fruit", "banana" },
		throwForce = 1.0,
		radius = 1.1,
		attraction = 1.2,
		bites = 1,
		price = 30,
		unlockBiome = "Jungle",
		model = { shape = "banana", color = Color3.fromRGB(255, 225, 53), accent = Color3.fromRGB(121, 85, 72) },
		rarityBoost = { Uncommon = 1.3 },
		description = "A jungle favourite.",
	},
	Fish = {
		displayName = "Fish",
		rarity = "Uncommon",
		tags = { "fish" },
		throwForce = 0.95,
		radius = 1.15,
		attraction = 1.25,
		bites = 1,
		price = 40,
		unlockBiome = "Forest",
		model = { shape = "fish", color = Color3.fromRGB(100, 181, 246), accent = Color3.fromRGB(227, 242, 253) },
		rarityBoost = { Rare = 1.3 },
		description = "Bears, otters and penguins come running.",
	},
	Honey = {
		displayName = "Honey Jar",
		rarity = "Rare",
		tags = { "honey", "fruit" },
		throwForce = 0.9,
		radius = 1.25,
		attraction = 1.4,
		bites = 2,
		price = 120,
		unlockBiome = "Forest",
		model = { shape = "jar", color = Color3.fromRGB(255, 179, 0), accent = Color3.fromRGB(141, 110, 99) },
		rarityBoost = { Rare = 1.5, Epic = 1.2 },
		description = "Sticky and irresistible to special forest animals.",
	},
	Meat = {
		displayName = "Meat Lure",
		rarity = "Rare",
		tags = { "meat" },
		throwForce = 0.9,
		radius = 1.3,
		attraction = 1.35,
		bites = 1,
		price = 180,
		unlockBiome = "Forest",
		model = { shape = "meat", color = Color3.fromRGB(216, 67, 21), accent = Color3.fromRGB(255, 241, 224) },
		rarityBoost = { Rare = 1.4, Epic = 1.4 },
		description = "Predators pick up this scent from far away.",
	},
	GoldenFood = {
		displayName = "Golden Feast",
		rarity = "Legendary",
		tags = { "any" },
		throwForce = 1.0,
		radius = 1.5,
		attraction = 1.8,
		bites = 1,
		price = 2500,
		unlockBiome = "Snow",
		model = { shape = "round", color = Color3.fromRGB(255, 202, 40), accent = Color3.fromRGB(255, 248, 225), material = Enum.Material.Neon },
		rarityBoost = { Common = 0.2, Uncommon = 0.4, Rare = 2, Epic = 3, Legendary = 6 },
		description = "Attracts every animal and greatly boosts rare and legendary visitors.",
	},
	RainbowFood = {
		displayName = "Rainbow Treat",
		rarity = "Mythical",
		tags = { "any" },
		throwForce = 1.0,
		radius = 1.7,
		attraction = 2.0,
		bites = 2,
		price = 15000,
		unlockBiome = "Jungle",
		model = { shape = "rainbow", color = Color3.fromRGB(255, 82, 82), accent = Color3.fromRGB(68, 138, 255), material = Enum.Material.Neon },
		rarityBoost = { Common = 0.05, Uncommon = 0.2, Rare = 1.5, Epic = 5, Legendary = 10 },
		description = "Shimmers with every colour. Epic and legendary animals adore it.",
	},
	MagicalFood = {
		displayName = "Starlight Morsel",
		rarity = "Secret",
		tags = { "any", "magic" },
		throwForce = 1.1,
		radius = 2.0,
		attraction = 2.2,
		bites = 1,
		price = 60000,
		unlockBiome = "Mystic",
		model = { shape = "star", color = Color3.fromRGB(179, 136, 255), accent = Color3.fromRGB(255, 255, 255), material = Enum.Material.Neon },
		rarityBoost = { Common = 0, Uncommon = 0, Rare = 0.5, Epic = 2, Legendary = 6, Mythical = 25, Secret = 25 },
		description = "The only lure that calls mythical and secret creatures.",
	},
}

function Foods.get(id)
	return Foods.Data[id]
end

-- Does this food satisfy an animal's diet list?
function Foods.matches(food, diet)
	local hasMagic = false
	for _, t in ipairs(food.tags) do
		if t == "magic" then
			hasMagic = true
		end
	end
	for _, need in ipairs(diet) do
		if need == "magic" then
			if hasMagic then
				return true
			end
		else
			for _, t in ipairs(food.tags) do
				if t == need or t == "any" then
					return true
				end
			end
		end
	end
	return false
end

return Foods
