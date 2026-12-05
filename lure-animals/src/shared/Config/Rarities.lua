-- Rarity tiers: order, colours, spawn weights and economy values.
-- Everything that depends on rarity reads it from here.

local Rarities = {}

Rarities.Order = { "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret" }

Rarities.Data = {
	Common = {
		rank = 1,
		color = Color3.fromRGB(176, 190, 197),
		weight = 600,
		reward = 15, -- coins when collected
		income = 1, -- coins every income tick while displayed
		sellValue = 8,
		holdTime = 0.6, -- seconds to hold the collect prompt
		skittish = 0.05, -- chance to reject the lure after inspecting
		announce = false,
	},
	Uncommon = {
		rank = 2,
		color = Color3.fromRGB(102, 214, 108),
		weight = 250,
		reward = 45,
		income = 3,
		sellValue = 25,
		holdTime = 0.9,
		skittish = 0.1,
		announce = false,
	},
	Rare = {
		rank = 3,
		color = Color3.fromRGB(66, 165, 255),
		weight = 100,
		reward = 150,
		income = 9,
		sellValue = 80,
		holdTime = 1.2,
		skittish = 0.15,
		announce = true,
	},
	Epic = {
		rank = 4,
		color = Color3.fromRGB(186, 104, 255),
		weight = 40,
		reward = 600,
		income = 30,
		sellValue = 320,
		holdTime = 1.6,
		skittish = 0.2,
		announce = true,
	},
	Legendary = {
		rank = 5,
		color = Color3.fromRGB(255, 196, 37),
		weight = 9,
		reward = 2500,
		income = 110,
		sellValue = 1300,
		holdTime = 2.0,
		skittish = 0.25,
		announce = true,
	},
	Mythical = {
		rank = 6,
		color = Color3.fromRGB(255, 77, 148),
		weight = 1.5,
		reward = 12000,
		income = 450,
		sellValue = 6000,
		holdTime = 2.5,
		skittish = 0.3,
		announce = true,
	},
	Secret = {
		rank = 7,
		color = Color3.fromRGB(30, 30, 40),
		accent = Color3.fromRGB(0, 255, 213),
		weight = 0.15,
		reward = 75000,
		income = 2200,
		sellValue = 40000,
		holdTime = 3.0,
		skittish = 0.35,
		announce = true,
	},
}

Rarities.ShinyChance = 1 / 60
Rarities.ShinyMultiplier = 3

function Rarities.get(name)
	return Rarities.Data[name]
end

function Rarities.rank(name)
	local d = Rarities.Data[name]
	return d and d.rank or 0
end

return Rarities
