-- Biomes are laid out in a row along +X, north of the hub (hub sits at Z = 0).
-- Each biome is a square of Size x Size studs centred on Center.

local Biomes = {}

Biomes.Order = { "Meadow", "Forest", "Snow", "Jungle", "Mystic" }

Biomes.Size = 240
Biomes.RowZ = 200 -- Z of every biome centre

Biomes.Data = {
	Meadow = {
		displayName = "Sunny Meadow",
		price = 0,
		center = Vector3.new(0, 0, 200),
		groundMaterial = Enum.Material.Grass,
		groundColor = Color3.fromRGB(120, 196, 88),
		ambientPopulation = 9,
		fog = { density = 0.25, color = Color3.fromRGB(199, 226, 255) },
	},
	Forest = {
		displayName = "Whisper Forest",
		price = 2500,
		center = Vector3.new(260, 0, 200),
		groundMaterial = Enum.Material.LeafyGrass,
		groundColor = Color3.fromRGB(74, 132, 64),
		ambientPopulation = 9,
		fog = { density = 0.38, color = Color3.fromRGB(170, 205, 180) },
	},
	Snow = {
		displayName = "Frostpeak Tundra",
		price = 25000,
		center = Vector3.new(520, 0, 200),
		groundMaterial = Enum.Material.Snow,
		groundColor = Color3.fromRGB(236, 244, 255),
		ambientPopulation = 8,
		fog = { density = 0.5, color = Color3.fromRGB(225, 236, 255) },
	},
	Jungle = {
		displayName = "Emerald Jungle",
		price = 150000,
		center = Vector3.new(780, 0, 200),
		groundMaterial = Enum.Material.Mud,
		groundColor = Color3.fromRGB(64, 112, 52),
		ambientPopulation = 8,
		fog = { density = 0.42, color = Color3.fromRGB(176, 214, 160) },
	},
	Mystic = {
		displayName = "Starfall Grove",
		price = 1000000,
		center = Vector3.new(1040, 0, 200),
		groundMaterial = Enum.Material.Salt,
		groundColor = Color3.fromRGB(150, 126, 214),
		ambientPopulation = 6,
		fog = { density = 0.45, color = Color3.fromRGB(196, 170, 255) },
	},
}

function Biomes.get(id)
	return Biomes.Data[id]
end

-- Returns the biome id that contains a world position, or nil.
function Biomes.at(position)
	local half = Biomes.Size / 2
	for _, id in ipairs(Biomes.Order) do
		local c = Biomes.Data[id].center
		if math.abs(position.X - c.X) <= half and math.abs(position.Z - c.Z) <= half then
			return id
		end
	end
	return nil
end

function Biomes.index(id)
	for i, v in ipairs(Biomes.Order) do
		if v == id then
			return i
		end
	end
	return 0
end

return Biomes
